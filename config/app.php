<?php
declare(strict_types=1);

require_once __DIR__ . '/database.php';
require_once __DIR__ . '/template_schemas.php';

define('APP_ROOT', dirname(__DIR__));
define('UPLOADS_DIR', APP_ROOT . '/uploads');

function app_base_url(): string
{
    $scriptName = $_SERVER['SCRIPT_NAME'] ?? '';
    $dir = str_replace('\\', '/', dirname($scriptName));
    // If called from /api/*.php, step up one level
    if (str_ends_with($dir, '/api')) {
        $dir = dirname($dir);
    }
    $dir = rtrim($dir, '/');
    return $dir === '' ? '' : $dir;
}

function start_app_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('dct_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    session_start();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function json_response(int $status, array $data): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_response(400, ['ok' => false, 'error' => 'Invalid JSON payload.']);
    }
    return $decoded;
}

function current_user(): ?array
{
    start_app_session();
    return $_SESSION['user'] ?? null;
}

function require_auth(?string $requiredRole = null): array
{
    $user = current_user();
    if (!$user) {
        json_response(401, ['ok' => false, 'error' => 'Authentication required.']);
    }
    if ($requiredRole !== null && ($user['role'] ?? '') !== $requiredRole) {
        json_response(403, ['ok' => false, 'error' => 'Insufficient permissions.']);
    }
    return $user;
}

function require_csrf(): void
{
    start_app_session();
    $header = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($expected === '' || !hash_equals($expected, $header)) {
        json_response(403, ['ok' => false, 'error' => 'Invalid CSRF token.']);
    }
}

function get_client_permissions(PDO $pdo, int $clientId): array
{
    $stmt = $pdo->prepare('SELECT * FROM client_permissions WHERE client_id = ?');
    $stmt->execute([$clientId]);
    $row = $stmt->fetch();
    if (!$row) {
        return [
            'can_edit_content' => 1,
            'can_edit_design' => 1,
            'can_upload_media' => 1,
            'can_add_elements' => 1,
            'can_delete_sections' => 0,
            'can_publish' => 0,
            'can_export_leads' => 1,
        ];
    }
    return $row;
}

function user_can_access_client(PDO $pdo, array $user, int $clientId): bool
{
    if (($user['role'] ?? '') === 'admin') {
        return true;
    }
    $stmt = $pdo->prepare('SELECT 1 FROM client_users WHERE client_id = ? AND user_id = ?');
    $stmt->execute([$clientId, (int)$user['id']]);
    return $stmt->fetchColumn() !== false;
}

function get_platform_settings(PDO $pdo): array
{
    $defaults = [
        'platform_name' => 'CardCraft Studio',
        'platform_tagline' => 'Digital Card Generator & Management Platform',
        'logo_url' => 'logo.png',
        'favicon_url' => 'favicon.ico',
        'primary_color' => '#32B47C',
        'max_upload_mb' => '25',
        'allowed_image_types' => 'image/jpeg,image/png,image/webp,image/svg+xml,image/x-icon,image/vnd.microsoft.icon',
        'allowed_doc_types' => 'application/pdf',
        'analytics_retention_days' => '365',
        'abandonment_inactivity_sec' => '45',
        'default_timezone' => 'Asia/Kolkata',
    ];
    try {
        $rows = $pdo->query('SELECT setting_key, setting_value FROM platform_settings')->fetchAll();
        foreach ($rows as $r) {
            $defaults[$r['setting_key']] = $r['setting_value'];
        }
    } catch (Throwable $e) {
        // Fallback to defaults if table not yet seeded
    }
    return $defaults;
}

function log_activity(PDO $pdo, ?int $userId, ?int $clientId, string $action, array $details = []): void
{
    try {
        $stmt = $pdo->prepare('INSERT INTO activity_logs (user_id, client_id, action, details_json, ip_address) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([
            $userId,
            $clientId,
            $action,
            json_encode($details, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $_SERVER['REMOTE_ADDR'] ?? null,
        ]);
    } catch (Throwable $e) {
        // Non-blocking audit log
    }
}

function slugify(string $text): string
{
    $text = strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    return trim((string)$text, '-') ?: 'card-' . substr(bin2hex(random_bytes(3)), 0, 6);
}
