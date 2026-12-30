<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/database/seed.php';

start_app_session();
$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'session') {
    $user = current_user();
    if (!$user) {
        json_response(200, ['ok' => true, 'authenticated' => false, 'csrf' => $_SESSION['csrf_token']]);
    }
    $clientInfo = null;
    if ($user['role'] === 'client') {
        $stmt = $pdo->prepare('SELECT c.id, c.name, c.logo_url, c.status FROM clients c INNER JOIN client_users cu ON cu.client_id = c.id WHERE cu.user_id = ? LIMIT 1');
        $stmt->execute([(int)$user['id']]);
        $clientInfo = $stmt->fetch() ?: null;
    }
    json_response(200, [
        'ok' => true,
        'authenticated' => true,
        'csrf' => $_SESSION['csrf_token'],
        'user' => $user,
        'client' => $clientInfo,
    ]);
}

if ($method === 'POST' && $action === 'login') {
    $body = read_json_body();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($email === '' || $password === '') {
        json_response(400, ['ok' => false, 'error' => 'Email and password are required.']);
    }

    $stmt = $pdo->prepare('SELECT id, email, password_hash, name, role, status FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        json_response(401, ['ok' => false, 'error' => 'Invalid email or password.']);
    }
    if ($user['status'] !== 'active') {
        json_response(403, ['ok' => false, 'error' => 'Account is inactive.']);
    }

    session_regenerate_id(true);
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    $_SESSION['user'] = [
        'id' => (int)$user['id'],
        'email' => $user['email'],
        'name' => $user['name'],
        'role' => $user['role'],
    ];

    $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')->execute([(int)$user['id']]);
    log_activity($pdo, (int)$user['id'], null, 'login', ['role' => $user['role']]);

    json_response(200, [
        'ok' => true,
        'user' => $_SESSION['user'],
        'csrf' => $_SESSION['csrf_token'],
    ]);
}

if ($method === 'POST' && $action === 'logout') {
    require_csrf();
    $user = current_user();
    if ($user) {
        log_activity($pdo, (int)$user['id'], null, 'logout');
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(200, ['ok' => true]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
