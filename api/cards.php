<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

$pdo = get_pdo();
$user = require_auth();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    if ($id > 0) {
        $stmt = $pdo->prepare('SELECT * FROM digital_cards WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $card = $stmt->fetch();
        if (!$card) {
            json_response(404, ['ok' => false, 'error' => 'Card not found.']);
        }
        if (!user_can_access_client($pdo, $user, (int)$card['client_id'])) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        $vStmt = $pdo->prepare('SELECT cv.id, cv.version_number, cv.created_at, cv.config_json, COALESCE(u.name, u.email, "Admin") AS published_by FROM card_versions cv LEFT JOIN users u ON u.id = cv.created_by WHERE cv.card_id = ? ORDER BY cv.version_number DESC LIMIT 20');
        $vStmt->execute([$id]);

        $draftArr = json_decode($card['draft_json'], true) ?: [];
        $masterCfg = $draftArr;
        if ($card['template_id']) {
            $mStmt = $pdo->prepare('SELECT config_json FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
            $mStmt->execute([(int)$card['template_id']]);
            $mJson = $mStmt->fetchColumn();
            if ($mJson) $masterCfg = json_decode($mJson, true) ?: $draftArr;
        }
        $tKey = get_template_key_from_config($masterCfg);

        json_response(200, [
            'ok' => true,
            'card' => [
                'id' => (int)$card['id'],
                'client_id' => (int)$card['client_id'],
                'template_id' => $card['template_id'] ? (int)$card['template_id'] : null,
                'template_key' => $tKey,
                'template_schema' => get_template_schema($tKey),
                'master_config' => $masterCfg,
                'name' => $card['name'],
                'slug' => $card['slug'],
                'status' => $card['status'],
                'published_version' => (int)$card['published_version'],
                'has_newer_draft' => ($card['published_json'] === null || $card['draft_json'] !== $card['published_json']),
                'created_at' => $card['created_at'],
                'updated_at' => $card['updated_at'],
                'draft' => $draftArr,
                'published' => $card['published_json'] ? json_decode($card['published_json'], true) : null,
                'settings' => json_decode($card['settings_json'], true),
            ],
            'versions' => $vStmt->fetchAll(),
            'permissions' => $user['role'] === 'admin' ? null : get_client_permissions($pdo, (int)$card['client_id']),
        ]);
    }

    $clientId = isset($_GET['client_id']) ? (int)$_GET['client_id'] : 0;
    if ($clientId > 0) {
        if (!user_can_access_client($pdo, $user, $clientId)) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        $stmt = $pdo->prepare('SELECT id, client_id, template_id, name, slug, status, published_version, created_at, updated_at FROM digital_cards WHERE client_id = ? ORDER BY updated_at DESC');
        $stmt->execute([$clientId]);
        json_response(200, ['ok' => true, 'cards' => $stmt->fetchAll()]);
    }

    json_response(400, ['ok' => false, 'error' => 'Specify card id or client_id.']);
}

require_csrf();

if ($method === 'POST') {
    $body = read_json_body();

    if ($action === 'publish' && $id > 0) {
        $stmt = $pdo->prepare('SELECT * FROM digital_cards WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $card = $stmt->fetch();
        if (!$card) {
            json_response(404, ['ok' => false, 'error' => 'Card not found.']);
        }
        if (!user_can_access_client($pdo, $user, (int)$card['client_id'])) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        if ($user['role'] !== 'admin') {
            $perms = get_client_permissions($pdo, (int)$card['client_id']);
            if (empty($perms['can_publish'])) {
                json_response(403, ['ok' => false, 'error' => 'Publishing is disabled for your account. Changes remain saved in draft.']);
            }
        }

        $nextVersion = ((int)$card['published_version']) + 1;
        $pdo->beginTransaction();
        try {
            $pdo->prepare("UPDATE digital_cards SET published_json = draft_json, status = 'published', published_version = ? WHERE id = ?")
                ->execute([$nextVersion, $id]);
            $pdo->prepare('INSERT INTO card_versions (card_id, version_number, config_json, settings_json, created_by) VALUES (?, ?, ?, ?, ?)')
                ->execute([$id, $nextVersion, $card['draft_json'], $card['settings_json'], (int)$user['id']]);
            $pdo->commit();
            log_activity($pdo, (int)$user['id'], (int)$card['client_id'], 'publish_card', ['card_id' => $id, 'version' => $nextVersion]);
            json_response(200, ['ok' => true, 'published_version' => $nextVersion, 'slug' => $card['slug']]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(500, ['ok' => false, 'error' => 'Failed to publish card.']);
        }
    }

    if ($action === 'restore' && $id > 0) {
        $verNum = (int)($body['version_number'] ?? 0);
        $stmt = $pdo->prepare('SELECT * FROM digital_cards WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $card = $stmt->fetch();
        if (!$card || !user_can_access_client($pdo, $user, (int)$card['client_id'])) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        $vStmt = $pdo->prepare('SELECT config_json, settings_json FROM card_versions WHERE card_id = ? AND version_number = ? LIMIT 1');
        $vStmt->execute([$id, $verNum]);
        $ver = $vStmt->fetch();
        if (!$ver) {
            json_response(404, ['ok' => false, 'error' => 'Version snapshot not found.']);
        }
        $pdo->prepare('UPDATE digital_cards SET draft_json = ?, settings_json = ? WHERE id = ?')
            ->execute([$ver['config_json'], $ver['settings_json'], $id]);
        log_activity($pdo, (int)$user['id'], (int)$card['client_id'], 'restore_card_version', ['card_id' => $id, 'version' => $verNum]);
        json_response(200, ['ok' => true]);
    }

    if ($action === 'switch_template' && $id > 0) {
        $stmt = $pdo->prepare('SELECT * FROM digital_cards WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $card = $stmt->fetch();
        if (!$card || !user_can_access_client($pdo, $user, (int)$card['client_id'])) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        $newTplId = (int)($body['template_id'] ?? 0);
        if ($newTplId <= 0) {
            json_response(400, ['ok' => false, 'error' => 'template_id is required.']);
        }
        $tStmt = $pdo->prepare('SELECT config_json FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
        $tStmt->execute([$newTplId]);
        $newMasterJson = $tStmt->fetchColumn();
        if (!$newMasterJson) {
            json_response(404, ['ok' => false, 'error' => 'Target template not found.']);
        }
        $newMaster = json_decode($newMasterJson, true) ?: [];
        $oldDraft = json_decode((string)$card['draft_json'], true) ?: [];
        $migrated = migrate_card_content_between_templates($oldDraft, $newMaster);
        $migratedJson = json_encode($migrated, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $pdo->prepare('UPDATE digital_cards SET template_id = ?, draft_json = ? WHERE id = ?')
            ->execute([$newTplId, $migratedJson, $id]);
        log_activity($pdo, (int)$user['id'], (int)$card['client_id'], 'switch_template', ['card_id' => $id, 'template_id' => $newTplId]);
        $tKey = get_template_key_from_config($newMaster);
        json_response(200, [
            'ok' => true,
            'template_id' => $newTplId,
            'template_key' => $tKey,
            'template_schema' => get_template_schema($tKey),
            'master_config' => $newMaster,
            'draft' => $migrated,
        ]);
    }

    if ($action === 'reset_default' && $id > 0) {
        $stmt = $pdo->prepare('SELECT * FROM digital_cards WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $card = $stmt->fetch();
        if (!$card || !user_can_access_client($pdo, $user, (int)$card['client_id'])) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        if (!$card['template_id']) {
            json_response(400, ['ok' => false, 'error' => 'No master template linked to this card.']);
        }
        $tStmt = $pdo->prepare('SELECT config_json FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
        $tStmt->execute([(int)$card['template_id']]);
        $masterJson = $tStmt->fetchColumn();
        if (!$masterJson) {
            json_response(404, ['ok' => false, 'error' => 'Master template not found.']);
        }
        $pdo->prepare('UPDATE digital_cards SET draft_json = ? WHERE id = ?')->execute([$masterJson, $id]);
        log_activity($pdo, (int)$user['id'], (int)$card['client_id'], 'reset_card_default', ['card_id' => $id]);
        json_response(200, ['ok' => true, 'draft' => json_decode($masterJson, true)]);
    }

    // Create new card for a client (Admin only)
    if ($user['role'] !== 'admin') {
        json_response(403, ['ok' => false, 'error' => 'Only administrators can create new cards.']);
    }
    $clientId = (int)($body['client_id'] ?? 0);
    $templateId = (int)($body['template_id'] ?? 0);
    $name = trim((string)($body['name'] ?? 'Digital Card'));
    if ($clientId <= 0) {
        json_response(400, ['ok' => false, 'error' => 'client_id is required.']);
    }

    $draftJson = '{}';
    if ($templateId > 0) {
        $tStmt = $pdo->prepare('SELECT config_json FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
        $tStmt->execute([$templateId]);
        $draftJson = $tStmt->fetchColumn() ?: '{}';
    }
    $slug = slugify((string)($body['slug'] ?? $name));
    $chk = $pdo->prepare('SELECT 1 FROM digital_cards WHERE slug = ?');
    $chk->execute([$slug]);
    if ($chk->fetchColumn()) {
        $slug .= '-' . substr(bin2hex(random_bytes(2)), 0, 4);
    }
    $settingsJson = json_encode(['public' => true, 'passwordProtected' => false, 'trackAnalytics' => true, 'trackAbandonment' => true]);
    $stmt = $pdo->prepare('INSERT INTO digital_cards (client_id, template_id, name, slug, status, draft_json, settings_json) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([$clientId, $templateId ?: null, $name, $slug, 'draft', $draftJson, $settingsJson]);
    $newId = (int)$pdo->lastInsertId();
    log_activity($pdo, (int)$user['id'], $clientId, 'create_card', ['card_id' => $newId, 'slug' => $slug]);
    json_response(201, ['ok' => true, 'id' => $newId, 'slug' => $slug]);
}

if ($method === 'PUT' && $id > 0) {
    $stmt = $pdo->prepare('SELECT * FROM digital_cards WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $card = $stmt->fetch();
    if (!$card) {
        json_response(404, ['ok' => false, 'error' => 'Card not found.']);
    }
    if (!user_can_access_client($pdo, $user, (int)$card['client_id'])) {
        json_response(403, ['ok' => false, 'error' => 'Access denied.']);
    }
    $perms = null;
    if ($user['role'] !== 'admin') {
        $perms = get_client_permissions($pdo, (int)$card['client_id']);
        if (empty($perms['can_edit_content']) && empty($perms['can_edit_design']) && empty($perms['can_upload_media'])) {
            json_response(403, ['ok' => false, 'error' => 'Editing is disabled for your account.']);
        }
    }

    $body = read_json_body();
    $draft = $body['draft'] ?? null;
    if (!is_array($draft)) {
        json_response(400, ['ok' => false, 'error' => 'Valid draft configuration required.']);
    }
    $rawCheck = json_encode($draft, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($rawCheck === false || preg_match('/<\s*script\b/i', $rawCheck) || preg_match('/<\?php/i', $rawCheck)) {
        json_response(400, ['ok' => false, 'error' => 'Unsafe script or PHP tags are not allowed.']);
    }

    // Strict server-side template locking: strip any disallowed structure/style overrides
    $existingDraft = json_decode((string)$card['draft_json'], true) ?: [];
    $masterConfig = $existingDraft;
    if ($card['template_id']) {
        $mStmt = $pdo->prepare('SELECT config_json FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
        $mStmt->execute([(int)$card['template_id']]);
        $mJson = $mStmt->fetchColumn();
        if ($mJson) $masterConfig = json_decode($mJson, true) ?: $existingDraft;
    }
    $sanitizedDraft = sanitize_card_draft_against_template($draft, $masterConfig, $existingDraft, $perms);
    $rawDraft = json_encode($sanitizedDraft, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    $name = trim((string)($body['name'] ?? $card['name']));
    $slug = isset($body['slug']) ? slugify((string)$body['slug']) : $card['slug'];
    if ($slug !== $card['slug']) {
        $chk = $pdo->prepare('SELECT 1 FROM digital_cards WHERE slug = ? AND id != ?');
        $chk->execute([$slug, $id]);
        if ($chk->fetchColumn()) {
            json_response(409, ['ok' => false, 'error' => 'That URL slug is already in use.']);
        }
    }

    $settings = isset($body['settings']) && is_array($body['settings'])
        ? json_encode($body['settings'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
        : $card['settings_json'];

    $pdo->prepare('UPDATE digital_cards SET name = ?, slug = ?, draft_json = ?, settings_json = ? WHERE id = ?')
        ->execute([$name, $slug, $rawDraft, $settings, $id]);

    json_response(200, ['ok' => true, 'slug' => $slug, 'updated_at' => gmdate('c')]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
