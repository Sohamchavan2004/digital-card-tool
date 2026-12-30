<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

$pdo = get_pdo();
$user = require_auth();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($method === 'GET') {
    if ($id > 0) {
        if (!user_can_access_client($pdo, $user, $id)) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        $stmt = $pdo->prepare('SELECT * FROM clients WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $client = $stmt->fetch();
        if (!$client) {
            json_response(404, ['ok' => false, 'error' => 'Client not found.']);
        }

        $cardsStmt = $pdo->prepare('SELECT id, template_id, name, slug, status, published_version, (published_json IS NULL OR draft_json != published_json) AS has_newer_draft, created_at, updated_at FROM digital_cards WHERE client_id = ? ORDER BY updated_at DESC');
        $cardsStmt->execute([$id]);
        $cards = $cardsStmt->fetchAll();

        $vStmt = $pdo->prepare('SELECT COUNT(DISTINCT visitor_session_id) AS visitors, COUNT(*) AS events FROM analytics_events WHERE client_id = ?');
        $vStmt->execute([$id]);
        $vRow = $vStmt->fetch();

        $lStmt = $pdo->prepare("SELECT COUNT(*) AS total_leads, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_leads FROM leads WHERE client_id = ?");
        $lStmt->execute([$id]);
        $lRow = $lStmt->fetch();

        $uStmt = $pdo->prepare('SELECT u.id, u.email, u.name, u.status, u.last_login_at FROM users u INNER JOIN client_users cu ON cu.user_id = u.id WHERE cu.client_id = ?');
        $uStmt->execute([$id]);
        $portalUsers = $uStmt->fetchAll();

        json_response(200, [
            'ok' => true,
            'client' => $client,
            'permissions' => get_client_permissions($pdo, $id),
            'cards' => $cards,
            'portal_users' => $portalUsers,
            'stats' => [
                'cards' => count($cards),
                'visitors' => (int)($vRow['visitors'] ?? 0),
                'events' => (int)($vRow['events'] ?? 0),
                'leads' => (int)($lRow['total_leads'] ?? 0),
                'new_leads' => (int)($lRow['new_leads'] ?? 0),
            ],
        ]);
    }

    // List all clients or check slug availability (Admin only)
    if ($user['role'] !== 'admin') {
        json_response(403, ['ok' => false, 'error' => 'Admin access required.']);
    }
    if (($_GET['action'] ?? '') === 'check_slug') {
        $candidate = slugify((string)($_GET['slug'] ?? ''));
        $chk = $pdo->prepare('SELECT 1 FROM digital_cards WHERE slug = ? LIMIT 1');
        $chk->execute([$candidate]);
        json_response(200, ['ok' => true, 'slug' => $candidate, 'available' => $chk->fetchColumn() === false]);
    }
    $search = trim((string)($_GET['q'] ?? ''));
    $statusFilter = trim((string)($_GET['status'] ?? ''));

    $sql = "SELECT c.*,
                (SELECT COUNT(*) FROM digital_cards dc WHERE dc.client_id = c.id) AS card_count,
                (SELECT COUNT(DISTINCT ae.visitor_session_id) FROM analytics_events ae WHERE ae.client_id = c.id) AS visitor_count,
                (SELECT COUNT(DISTINCT ae.visitor_session_id) FROM analytics_events ae WHERE ae.client_id = c.id AND ae.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)) AS visitors_7d,
                (SELECT COUNT(*) FROM leads l WHERE l.client_id = c.id) AS lead_count,
                (SELECT COUNT(*) FROM leads l WHERE l.client_id = c.id AND l.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)) AS leads_7d,
                (SELECT dc.slug FROM digital_cards dc WHERE dc.client_id = c.id AND dc.status = 'published' ORDER BY dc.updated_at DESC LIMIT 1) AS primary_published_slug
            FROM clients c WHERE 1=1";
    $params = [];
    if ($search !== '') {
        $sql .= ' AND (c.name LIKE ? OR c.category LIKE ? OR c.email LIKE ? OR c.contact_person LIKE ?)';
        $like = '%' . $search . '%';
        array_push($params, $like, $like, $like, $like);
    }
    if ($statusFilter === 'all') {
        // Include all statuses
    } elseif ($statusFilter !== '' && in_array($statusFilter, ['active', 'inactive', 'archived'], true)) {
        $sql .= ' AND c.status = ?';
        $params[] = $statusFilter;
    } else {
        $sql .= " AND c.status != 'archived'";
    }
    $sql .= ' ORDER BY c.created_at DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    json_response(200, ['ok' => true, 'clients' => $stmt->fetchAll()]);
}

require_csrf();
if ($user['role'] !== 'admin') {
    json_response(403, ['ok' => false, 'error' => 'Admin access required.']);
}

if ($method === 'POST') {
    $body = read_json_body();
    $action = $_GET['action'] ?? '';

    if ($action === 'duplicate' && $id > 0) {
        $cStmt = $pdo->prepare('SELECT * FROM clients WHERE id = ? LIMIT 1');
        $cStmt->execute([$id]);
        $src = $cStmt->fetch();
        if (!$src) {
            json_response(404, ['ok' => false, 'error' => 'Client not found.']);
        }
        $pdo->beginTransaction();
        try {
            $ins = $pdo->prepare('INSERT INTO clients (name, category, contact_person, email, phone, website, logo_url, address, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $ins->execute([
                $src['name'] . ' (Copy)',
                $src['category'],
                $src['contact_person'],
                $src['email'],
                $src['phone'],
                $src['website'],
                $src['logo_url'],
                $src['address'],
                $src['notes'],
                'active',
            ]);
            $newId = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO client_permissions (client_id, can_edit_content, can_edit_design, can_upload_media, can_add_elements, can_delete_sections, can_publish, can_export_leads) SELECT ?, can_edit_content, can_edit_design, can_upload_media, can_add_elements, can_delete_sections, can_publish, can_export_leads FROM client_permissions WHERE client_id = ?')->execute([$newId, $id]);
            $pdo->commit();
            log_activity($pdo, (int)$user['id'], $newId, 'duplicate_client', ['source_id' => $id]);
            json_response(201, ['ok' => true, 'id' => $newId]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(500, ['ok' => false, 'error' => 'Failed to duplicate client.']);
        }
    }

    if ($action === 'permissions' && $id > 0) {
        $stmt = $pdo->prepare('INSERT INTO client_permissions (client_id, can_edit_content, can_edit_design, can_upload_media, can_add_elements, can_delete_sections, can_publish, can_export_leads)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            can_edit_content = VALUES(can_edit_content),
            can_edit_design = VALUES(can_edit_design),
            can_upload_media = VALUES(can_upload_media),
            can_add_elements = VALUES(can_add_elements),
            can_delete_sections = VALUES(can_delete_sections),
            can_publish = VALUES(can_publish),
            can_export_leads = VALUES(can_export_leads)');
        $stmt->execute([
            $id,
            !empty($body['can_edit_content']) ? 1 : 0,
            !empty($body['can_edit_design']) ? 1 : 0,
            !empty($body['can_upload_media']) ? 1 : 0,
            !empty($body['can_add_elements']) ? 1 : 0,
            !empty($body['can_delete_sections']) ? 1 : 0,
            !empty($body['can_publish']) ? 1 : 0,
            !empty($body['can_export_leads']) ? 1 : 0,
        ]);
        log_activity($pdo, (int)$user['id'], $id, 'update_client_permissions');
        json_response(200, ['ok' => true, 'permissions' => get_client_permissions($pdo, $id)]);
    }

    if ($action === 'create_portal_user' && $id > 0) {
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $name = trim((string)($body['name'] ?? 'Client User'));
        $password = (string)($body['password'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            json_response(400, ['ok' => false, 'error' => 'Valid email and password (min 6 chars) required.']);
        }
        $pdo->beginTransaction();
        try {
            $hash = password_hash($password, PASSWORD_BCRYPT);
            $uStmt = $pdo->prepare('INSERT INTO users (email, password_hash, name, role, status) VALUES (?, ?, ?, ?, ?)');
            $uStmt->execute([$email, $hash, $name ?: $email, 'client', 'active']);
            $newUserId = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO client_users (client_id, user_id) VALUES (?, ?)')->execute([$id, $newUserId]);
            $pdo->commit();
            log_activity($pdo, (int)$user['id'], $id, 'create_portal_user', ['email' => $email]);
            json_response(201, ['ok' => true, 'user_id' => $newUserId]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(400, ['ok' => false, 'error' => 'Could not create user (email may already exist).']);
        }
    }

    if ($action === 'update_portal_user' && $id > 0) {
        $targetUserId = (int)($body['user_id'] ?? 0);
        $chk = $pdo->prepare('SELECT 1 FROM client_users WHERE client_id = ? AND user_id = ?');
        $chk->execute([$id, $targetUserId]);
        if (!$chk->fetchColumn()) {
            json_response(404, ['ok' => false, 'error' => 'Portal user not found for this client.']);
        }
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $name = trim((string)($body['name'] ?? ''));
        $password = (string)($body['password'] ?? '');
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            json_response(400, ['ok' => false, 'error' => 'Valid name and email are required.']);
        }
        if ($password !== '' && strlen($password) < 6) {
            json_response(400, ['ok' => false, 'error' => 'New password must be at least 6 characters.']);
        }
        try {
            if ($password !== '') {
                $stmt = $pdo->prepare("UPDATE users SET name = ?, email = ?, password_hash = ? WHERE id = ? AND role = 'client'");
                $stmt->execute([$name, $email, password_hash($password, PASSWORD_BCRYPT), $targetUserId]);
            } else {
                $stmt = $pdo->prepare("UPDATE users SET name = ?, email = ? WHERE id = ? AND role = 'client'");
                $stmt->execute([$name, $email, $targetUserId]);
            }
            log_activity($pdo, (int)$user['id'], $id, 'update_portal_user', ['user_id' => $targetUserId, 'email' => $email]);
            json_response(200, ['ok' => true]);
        } catch (Throwable $e) {
            json_response(400, ['ok' => false, 'error' => 'Could not update user (email may already exist).']);
        }
    }

    if ($action === 'toggle_portal_user' && $id > 0) {
        $targetUserId = (int)($body['user_id'] ?? 0);
        $chk = $pdo->prepare("SELECT u.status FROM users u INNER JOIN client_users cu ON cu.user_id = u.id WHERE cu.client_id = ? AND u.id = ? AND u.role = 'client'");
        $chk->execute([$id, $targetUserId]);
        $curStatus = $chk->fetchColumn();
        if ($curStatus === false) {
            json_response(404, ['ok' => false, 'error' => 'Portal user not found.']);
        }
        $nextStatus = $curStatus === 'active' ? 'inactive' : 'active';
        $pdo->prepare("UPDATE users SET status = ? WHERE id = ? AND role = 'client'")->execute([$nextStatus, $targetUserId]);
        log_activity($pdo, (int)$user['id'], $id, 'toggle_portal_user', ['user_id' => $targetUserId, 'status' => $nextStatus]);
        json_response(200, ['ok' => true, 'status' => $nextStatus]);
    }

    if ($action === 'delete_portal_user' && $id > 0) {
        $targetUserId = (int)($body['user_id'] ?? 0);
        $chk = $pdo->prepare("SELECT 1 FROM users u INNER JOIN client_users cu ON cu.user_id = u.id WHERE cu.client_id = ? AND u.id = ? AND u.role = 'client'");
        $chk->execute([$id, $targetUserId]);
        if (!$chk->fetchColumn()) {
            json_response(404, ['ok' => false, 'error' => 'Portal user not found.']);
        }
        $pdo->prepare("DELETE FROM users WHERE id = ? AND role = 'client'")->execute([$targetUserId]);
        log_activity($pdo, (int)$user['id'], $id, 'delete_portal_user', ['user_id' => $targetUserId]);
        json_response(200, ['ok' => true]);
    }

    if ($action === 'delete_permanent' && $id > 0) {
        $cStmt = $pdo->prepare('SELECT id, name FROM clients WHERE id = ?');
        $cStmt->execute([$id]);
        $clientRow = $cStmt->fetch();
        if (!$clientRow) {
            json_response(404, ['ok' => false, 'error' => 'Client not found.']);
        }
        if (empty($body['confirm']) || trim((string)($body['confirm_name'] ?? '')) !== (string)$clientRow['name']) {
            json_response(400, ['ok' => false, 'error' => 'Explicit client name confirmation is required to permanently delete.']);
        }
        $pdo->beginTransaction();
        try {
            $uStmt = $pdo->prepare("SELECT u.id FROM users u INNER JOIN client_users cu ON cu.user_id = u.id WHERE cu.client_id = ? AND u.role = 'client'");
            $uStmt->execute([$id]);
            $portalIds = $uStmt->fetchAll(PDO::FETCH_COLUMN);
            if ($portalIds) {
                $ph = implode(',', array_fill(0, count($portalIds), '?'));
                $pdo->prepare("DELETE FROM users WHERE id IN ($ph) AND role = 'client'")->execute(array_map('intval', $portalIds));
            }
            $pdo->prepare('DELETE FROM clients WHERE id = ?')->execute([$id]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(500, ['ok' => false, 'error' => 'Failed to delete client.']);
        }
        log_activity($pdo, (int)$user['id'], null, 'delete_client_permanent', ['deleted_client_id' => $id, 'name' => $clientRow['name']]);
        json_response(200, ['ok' => true]);
    }

    // Create Client
    $name = trim((string)($body['name'] ?? ''));
    if ($name === '') {
        json_response(400, ['ok' => false, 'error' => 'Client name is required.']);
    }

    $statusVal = (string)($body['status'] ?? 'active');
    $safeStatus = in_array($statusVal, ['active', 'inactive', 'archived'], true) ? $statusVal : 'active';

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('INSERT INTO clients (name, category, logo_url, contact_person, email, phone, website, address, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $name,
            trim((string)($body['category'] ?? '')),
            trim((string)($body['logo_url'] ?? '')),
            trim((string)($body['contact_person'] ?? '')),
            trim((string)($body['email'] ?? '')),
            trim((string)($body['phone'] ?? '')),
            trim((string)($body['website'] ?? '')),
            trim((string)($body['address'] ?? '')),
            trim((string)($body['notes'] ?? '')),
            $safeStatus,
        ]);
        $clientId = (int)$pdo->lastInsertId();

        $pdo->prepare('INSERT INTO client_permissions (client_id) VALUES (?)')->execute([$clientId]);

        // Optionally create an initial digital card if template_id is provided
        $templateId = !empty($body['template_id']) ? (int)$body['template_id'] : 0;
        $createdCardId = null;
        if ($templateId > 0) {
            $tStmt = $pdo->prepare('SELECT tv.config_json FROM template_versions tv INNER JOIN templates t ON t.id = tv.template_id WHERE t.id = ? ORDER BY tv.id DESC LIMIT 1');
            $tStmt->execute([$templateId]);
            $tplConfig = $tStmt->fetchColumn();
            if ($tplConfig) {
                $rawSlug = trim((string)($body['card_slug'] ?? $body['slug'] ?? ''));
                $slug = $rawSlug !== '' ? slugify($rawSlug) : slugify($name);
                if ($slug === '') {
                    $slug = 'card-' . substr(bin2hex(random_bytes(3)), 0, 6);
                }
                $checkSlug = $pdo->prepare('SELECT 1 FROM digital_cards WHERE slug = ?');
                $checkSlug->execute([$slug]);
                if ($checkSlug->fetchColumn()) {
                    $slug .= '-' . substr(bin2hex(random_bytes(2)), 0, 4);
                }
                $settingsJson = json_encode(['public' => true, 'passwordProtected' => false, 'trackAnalytics' => true, 'trackAbandonment' => true]);
                $cStmt = $pdo->prepare('INSERT INTO digital_cards (client_id, template_id, name, slug, status, draft_json, settings_json) VALUES (?, ?, ?, ?, ?, ?, ?)');
                $cStmt->execute([$clientId, $templateId, $name . ' Card', $slug, 'draft', $tplConfig, $settingsJson]);
                $createdCardId = (int)$pdo->lastInsertId();
            }
        }

        $pdo->commit();
        log_activity($pdo, (int)$user['id'], $clientId, 'create_client', ['name' => $name]);
        json_response(201, ['ok' => true, 'id' => $clientId, 'card_id' => $createdCardId]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        json_response(500, ['ok' => false, 'error' => 'Failed to create client.']);
    }
}

if ($method === 'PUT' && $id > 0) {
    $body = read_json_body();
    $name = trim((string)($body['name'] ?? ''));
    if ($name === '') {
        json_response(400, ['ok' => false, 'error' => 'Client name is required.']);
    }
    $stmt = $pdo->prepare('UPDATE clients SET name = ?, category = ?, logo_url = ?, contact_person = ?, email = ?, phone = ?, website = ?, address = ?, notes = ?, status = ? WHERE id = ?');
    $stmt->execute([
        $name,
        trim((string)($body['category'] ?? '')),
        trim((string)($body['logo_url'] ?? '')),
        trim((string)($body['contact_person'] ?? '')),
        trim((string)($body['email'] ?? '')),
        trim((string)($body['phone'] ?? '')),
        trim((string)($body['website'] ?? '')),
        trim((string)($body['address'] ?? '')),
        trim((string)($body['notes'] ?? '')),
        in_array((string)($body['status'] ?? 'active'), ['active', 'inactive', 'archived'], true) ? (string)($body['status'] ?? 'active') : 'active',
        $id,
    ]);
    log_activity($pdo, (int)$user['id'], $id, 'update_client', ['name' => $name]);
    json_response(200, ['ok' => true]);
}

if ($method === 'DELETE' && $id > 0) {
    $stmt = $pdo->prepare("UPDATE clients SET status = 'archived' WHERE id = ?");
    $stmt->execute([$id]);
    log_activity($pdo, (int)$user['id'], $id, 'archive_client');
    json_response(200, ['ok' => true]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
