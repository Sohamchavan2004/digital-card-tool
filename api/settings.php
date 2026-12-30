<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

$pdo = get_pdo();
$user = require_auth('admin');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $users = $pdo->query('SELECT id, email, name, role, status, last_login_at, created_at FROM users ORDER BY created_at DESC')->fetchAll();
    json_response(200, [
        'ok' => true,
        'settings' => get_platform_settings($pdo),
        'users' => $users,
    ]);
}

require_csrf();

if ($method === 'POST') {
    $action = $_GET['action'] ?? '';
    $body = read_json_body();

    if ($action === 'create_user') {
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $name = trim((string)($body['name'] ?? ''));
        $password = (string)($body['password'] ?? '');
        $role = in_array($body['role'] ?? 'admin', ['admin', 'client'], true) ? $body['role'] : 'admin';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            json_response(400, ['ok' => false, 'error' => 'Valid email and password (min 6 chars) required.']);
        }
        try {
            $stmt = $pdo->prepare('INSERT INTO users (email, password_hash, name, role, status) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$email, password_hash($password, PASSWORD_BCRYPT), $name ?: $email, $role, 'active']);
            log_activity($pdo, (int)$user['id'], null, 'create_user', ['email' => $email, 'role' => $role]);
            json_response(201, ['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
        } catch (Throwable $e) {
            json_response(400, ['ok' => false, 'error' => 'User email already exists.']);
        }
    }

    $allowedKeys = [
        'platform_name', 'platform_tagline', 'logo_url', 'favicon_url', 'primary_color',
        'max_upload_mb', 'allowed_image_types', 'allowed_doc_types',
        'analytics_retention_days', 'abandonment_inactivity_sec', 'default_timezone',
    ];
    $stmt = $pdo->prepare('INSERT INTO platform_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)');
    foreach ($allowedKeys as $key) {
        if (array_key_exists($key, $body)) {
            $val = trim((string)$body[$key]);
            if ($key === 'max_upload_mb') {
                $val = (string)max(1, min(200, (int)$val));
            }
            $stmt->execute([$key, $val]);
        }
    }
    log_activity($pdo, (int)$user['id'], null, 'update_platform_settings');
    json_response(200, ['ok' => true, 'settings' => get_platform_settings($pdo)]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
