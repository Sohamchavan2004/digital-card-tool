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
        if ($user['role'] !== 'admin') {
            json_response(403, ['ok' => false, 'error' => 'Admin access required.']);
        }
        $stmt = $pdo->prepare('SELECT * FROM templates WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $tpl = $stmt->fetch();
        if (!$tpl) {
            json_response(404, ['ok' => false, 'error' => 'Template not found.']);
        }
        $vStmt = $pdo->prepare('SELECT id, version, schema_version, config_json, notes, created_at FROM template_versions WHERE template_id = ? ORDER BY id DESC');
        $vStmt->execute([$id]);
        $versions = $vStmt->fetchAll();

        if ($action === 'export') {
            $latest = $versions[0] ?? null;
            $config = $latest ? json_decode($latest['config_json'], true) : [];
            json_response(200, [
                'ok' => true,
                'export' => [
                    'schemaVersion' => '1.0',
                    'exportedAt' => gmdate('c'),
                    'template' => [
                        'name' => $tpl['name'],
                        'category' => $tpl['category'],
                        'version' => $tpl['current_version'],
                    ],
                    'config' => $config,
                ],
            ]);
        }

        $cfg = isset($versions[0]) ? json_decode($versions[0]['config_json'], true) : null;
        $tKey = get_template_key_from_config($cfg, $tpl['name']);
        json_response(200, [
            'ok' => true,
            'template' => $tpl,
            'template_key' => $tKey,
            'schema' => get_template_schema($tKey),
            'versions' => $versions,
            'config' => $cfg,
        ]);
    }

    $sql = "SELECT t.*,
                (SELECT COUNT(*) FROM digital_cards dc WHERE dc.template_id = t.id) AS cards_using,
                (SELECT GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', ') FROM digital_cards dc INNER JOIN clients c ON c.id = dc.client_id WHERE dc.template_id = t.id) AS used_by_clients,
                (SELECT GROUP_CONCAT(DISTINCT c.id ORDER BY c.name SEPARATOR ',') FROM digital_cards dc INNER JOIN clients c ON c.id = dc.client_id WHERE dc.template_id = t.id) AS used_by_client_ids,
                1 AS is_starter
            FROM templates t WHERE t.status != 'archived' ORDER BY t.id ASC";
    $templates = $pdo->query($sql)->fetchAll();
    foreach ($templates as &$tRow) {
        $tKey = get_template_key_from_config(null, $tRow['name']);
        $tRow['template_key'] = $tKey;
        $tRow['schema'] = get_template_schema($tKey);
    }
    unset($tRow);
    json_response(200, ['ok' => true, 'templates' => $templates]);
}

require_csrf();
if ($user['role'] !== 'admin') {
    json_response(403, ['ok' => false, 'error' => 'Admin access required.']);
}

function validate_template_config(array $config): array
{
    if (!isset($config['layout']) || !is_array($config['layout'])) {
        json_response(400, ['ok' => false, 'error' => 'Template config must contain a valid layout object.']);
    }
    $raw = json_encode($config);
    if ($raw === false || preg_match('/<\s*script\b/i', $raw) || preg_match('/<\?php/i', $raw)) {
        json_response(400, ['ok' => false, 'error' => 'Unsafe script or PHP tags are not allowed in JSON configurations.']);
    }
    return $config;
}

if ($method === 'POST') {
    $body = read_json_body();

    if ($action === 'import') {
        $importData = $body['export'] ?? $body;
        $tplMeta = $importData['template'] ?? [];
        $config = $importData['config'] ?? $importData;
        validate_template_config($config);

        $name = trim((string)($tplMeta['name'] ?? $body['name'] ?? 'Imported Template'));
        $category = trim((string)($tplMeta['category'] ?? 'Business Services'));
        $version = '1.0';

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('INSERT INTO templates (name, category, current_version, status) VALUES (?, ?, ?, ?)');
            $stmt->execute([$name, $category, $version, 'active']);
            $newId = (int)$pdo->lastInsertId();

            $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([$newId, $version, (string)($config['schemaVersion'] ?? '1.0'), json_encode($config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), 'Imported JSON template', (int)$user['id']]);
            $pdo->commit();
            log_activity($pdo, (int)$user['id'], null, 'import_template', ['template_id' => $newId, 'name' => $name]);
            json_response(201, ['ok' => true, 'id' => $newId]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(500, ['ok' => false, 'error' => 'Failed to import template.']);
        }
    }

    if ($action === 'restore_version' && $id > 0) {
        $verId = (int)($body['version_id'] ?? 0);
        $vStmt = $pdo->prepare('SELECT version, schema_version, config_json FROM template_versions WHERE id = ? AND template_id = ? LIMIT 1');
        $vStmt->execute([$verId, $id]);
        $ver = $vStmt->fetch();
        if (!$ver) {
            json_response(404, ['ok' => false, 'error' => 'Template version not found.']);
        }
        $tStmt = $pdo->prepare('SELECT current_version FROM templates WHERE id = ? LIMIT 1');
        $tStmt->execute([$id]);
        $curVer = (string)$tStmt->fetchColumn();
        $parts = explode('.', $curVer ?: '1.0');
        $newVersion = ($parts[0] ?? '1') . '.' . (((int)($parts[1] ?? 0)) + 1);

        $pdo->beginTransaction();
        try {
            $pdo->prepare('UPDATE templates SET current_version = ? WHERE id = ?')->execute([$newVersion, $id]);
            $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([$id, $newVersion, $ver['schema_version'], $ver['config_json'], 'Restored from v' . $ver['version'], (int)$user['id']]);
            $pdo->commit();
            log_activity($pdo, (int)$user['id'], null, 'restore_template_version', ['template_id' => $id, 'from' => $ver['version'], 'to' => $newVersion]);
            json_response(200, ['ok' => true, 'version' => $newVersion]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(500, ['ok' => false, 'error' => 'Failed to restore template version.']);
        }
    }

    if ($action === 'duplicate' && $id > 0) {
        $stmt = $pdo->prepare('SELECT * FROM templates WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $src = $stmt->fetch();
        if (!$src) {
            json_response(404, ['ok' => false, 'error' => 'Source template not found.']);
        }
        $vStmt = $pdo->prepare('SELECT config_json, schema_version FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
        $vStmt->execute([$id]);
        $ver = $vStmt->fetch();

        $pdo->beginTransaction();
        try {
            $newName = $src['name'] . ' (Copy)';
            $pdo->prepare('INSERT INTO templates (name, category, thumbnail_url, current_version, status) VALUES (?, ?, ?, ?, ?)')
                ->execute([$newName, $src['category'], $src['thumbnail_url'], '1.0', 'active']);
            $newId = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([$newId, '1.0', $ver['schema_version'] ?? '1.0', $ver['config_json'] ?? '{}', 'Duplicated from template #' . $id, (int)$user['id']]);
            $pdo->commit();
            json_response(201, ['ok' => true, 'id' => $newId]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(500, ['ok' => false, 'error' => 'Failed to duplicate template.']);
        }
    }

    $name = trim((string)($body['name'] ?? ''));
    if ($name === '') {
        json_response(400, ['ok' => false, 'error' => 'Template name is required.']);
    }
    $category = trim((string)($body['category'] ?? 'Business Services'));
    $config = $body['config'] ?? [
        'schemaVersion' => '1.0',
        'template' => ['name' => $name, 'category' => $category, 'version' => '1.0'],
        'meta' => ['title' => $name, 'description' => '', 'themeColorLight' => '#EBF8F2', 'themeColorDark' => '#1E7A52', 'faviconIco' => 'favicon.ico'],
        'theme' => ['primaryColor' => '#32B47C', 'secondaryColor' => '#0F766E', 'backgroundColor' => '#F8FAFC', 'surfaceColor' => '#FFFFFF', 'textColor' => '#0F172A', 'headingFont' => 'Plus Jakarta Sans', 'bodyFont' => 'Plus Jakarta Sans'],
        'navigation' => ['type' => 'none', 'enabled' => false, 'tabs' => [['id' => 'home', 'label' => 'Card', 'icon' => 'home', 'enabled' => true]]],
        'layout' => ['mode' => 'section', 'responsive' => true, 'canvas' => ['width' => 420, 'height' => 760], 'sections' => []],
    ];
    validate_template_config($config);

    $pdo->beginTransaction();
    try {
        $pdo->prepare('INSERT INTO templates (name, category, thumbnail_url, current_version, status) VALUES (?, ?, ?, ?, ?)')
            ->execute([$name, $category, trim((string)($body['thumbnail_url'] ?? 'logo.png')), '1.0', 'active']);
        $newId = (int)$pdo->lastInsertId();
        $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
            ->execute([$newId, '1.0', '1.0', json_encode($config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), 'Initial version', (int)$user['id']]);
        $pdo->commit();
        json_response(201, ['ok' => true, 'id' => $newId]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        json_response(500, ['ok' => false, 'error' => 'Failed to create template.']);
    }
}

if ($method === 'PUT' && $id > 0) {
    $body = read_json_body();
    $config = validate_template_config($body['config'] ?? []);

    $stmt = $pdo->prepare('SELECT current_version, name, category FROM templates WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $tpl = $stmt->fetch();
    if (!$tpl) {
        json_response(404, ['ok' => false, 'error' => 'Template not found.']);
    }

    $parts = explode('.', $tpl['current_version']);
    $minor = ((int)($parts[1] ?? 0)) + 1;
    $newVersion = ($parts[0] ?? '1') . '.' . $minor;

    $pdo->beginTransaction();
    try {
        $pdo->prepare('UPDATE templates SET name = ?, category = ?, current_version = ? WHERE id = ?')
            ->execute([
                trim((string)($body['name'] ?? $tpl['name'])),
                trim((string)($body['category'] ?? $tpl['category'])),
                $newVersion,
                $id,
            ]);
        $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
            ->execute([$id, $newVersion, (string)($config['schemaVersion'] ?? '1.0'), json_encode($config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), trim((string)($body['notes'] ?? 'Updated template')), (int)$user['id']]);
        $pdo->commit();
        log_activity($pdo, (int)$user['id'], null, 'update_template', ['template_id' => $id, 'version' => $newVersion]);
        json_response(200, ['ok' => true, 'version' => $newVersion]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        json_response(500, ['ok' => false, 'error' => 'Failed to update template.']);
    }
}

if ($method === 'DELETE' && $id > 0) {
    $pdo->prepare("UPDATE templates SET status = 'archived' WHERE id = ?")->execute([$id]);
    json_response(200, ['ok' => true]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
