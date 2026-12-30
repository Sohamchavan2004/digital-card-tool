<?php
/**
 * Universal Digital Card & Mini CRM - JSON Storage API
 *
 * Public (no login):
 *   GET  ?type=content                      card content for the public page
 *   POST ?type=analytics&action=track       record one view/click
 *   POST ?action=add_lead                   public inquiry form
 *   POST ?action=login | GET ?action=session
 * Admin (session + X-CSRF-Token header for writes):
 *   GET  ?type=analytics | ?type=leads
 *   POST ?type=content | ?type=analytics    replace whole document ({payload})
 *   POST ?action=update_lead | delete_lead | logout
 *
 * Writes are atomic (temp file + rename) under an exclusive lock, with a .backup.json copy.
 */
declare(strict_types=1);

require __DIR__ . '/config.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

session_name('cubit_admin');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
]);
session_start();

const DATA_DIR = CARD_DATA_DIR;
const VALID_TYPES = ['analytics', 'content', 'leads'];
const LEAD_STATUSES = ['new', 'contacted', 'converted', 'archived'];
const MAX_BODY_BYTES = 1000000;
const MAX_LEADS = 5000;

if (!is_dir(DATA_DIR)) {
    mkdir(DATA_DIR, 0700, true);
    // One-time move of files from the old public data/ folder into the private one
    $legacyDir = __DIR__ . '/data';
    if (DATA_DIR !== $legacyDir && is_dir($legacyDir)) {
        foreach (glob($legacyDir . '/*.json') ?: [] as $legacyFile) {
            copy($legacyFile, DATA_DIR . '/' . basename($legacyFile));
        }
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');
$type = in_array($_GET['type'] ?? '', VALID_TYPES, true) ? $_GET['type'] : 'analytics';

try {
    route($method, $action, $type);
} catch (Throwable $e) {
    error_log('[cubit-api] ' . $e->getMessage());
    respond(500, ['status' => 'error', 'message' => 'Server error. Please try again.']);
}

function route(string $method, string $action, string $type): void
{
    if ($method === 'GET') {
        if ($action === 'session') {
            respond(200, isAdmin()
                ? ['status' => 'success', 'authenticated' => true, 'csrf' => $_SESSION['csrf']]
                : ['status' => 'success', 'authenticated' => false]);
        }
        if ($type !== 'content') {
            requireAdmin(false);
        }
        $data = readStore($type);
        if ($data === null) {
            respond(200, $type === 'leads' ? [] : ['status' => 'empty', 'type' => $type]);
        }
        respond(200, $data);
    }

    if ($method !== 'POST') {
        respond(405, ['status' => 'error', 'message' => 'Method not allowed.']);
    }

    switch ($action) {
        case 'login':       handleLogin(); return;
        case 'logout':      requireAdmin(true); handleLogout(); return;
        case 'track':       handleTrackEvent(); return;
        case 'add_lead':    handleAddLead(); return;
        case 'update_lead': requireAdmin(true); handleUpdateLead(); return;
        case 'delete_lead': requireAdmin(true); handleDeleteLead(); return;
        case '':
            requireAdmin(true);
            if ($type === 'leads') {
                respond(400, ['status' => 'error', 'message' => 'Use the lead actions to change leads.']);
            }
            $body = readJsonBody();
            if (!isset($body['payload']) || !is_array($body['payload'])) {
                respond(400, ['status' => 'error', 'message' => 'Missing payload in request body.']);
            }
            $payload = $body['payload'];
            if ($type === 'analytics' && (!isset($payload['summary']) || !isset($payload['clicks_by_item']))) {
                respond(400, ['status' => 'error', 'message' => 'Invalid analytics data.']);
            }
            withLock($type, function () use ($type, $payload) { writeStore($type, $payload); });
            respond(200, ['status' => 'success', 'type' => $type, 'timestamp' => date('c')]);
            return;
        default:
            respond(400, ['status' => 'error', 'message' => 'Unknown action.']);
    }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function respond(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
    if ($raw === false || strlen($raw) > MAX_BODY_BYTES) {
        respond(413, ['status' => 'error', 'message' => 'Request too large.']);
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function isAdmin(): bool
{
    return !empty($_SESSION['admin']) && !empty($_SESSION['csrf']);
}

function requireAdmin(bool $stateChanging): void
{
    if (!isAdmin()) {
        respond(401, ['status' => 'error', 'message' => 'Please sign in.']);
    }
    if ($stateChanging && !hash_equals($_SESSION['csrf'], (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        respond(403, ['status' => 'error', 'message' => 'Session expired. Please sign in again.']);
    }
}

function cleanText($value, int $maxLength): string
{
    $text = trim(strip_tags((string)$value));
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $text) ?? '';
    return mb_substr($text, 0, $maxLength);
}

function storePath(string $type, bool $backup = false): string
{
    return DATA_DIR . '/' . $type . ($backup ? '.backup.json' : '.json');
}

function readStore(string $type)
{
    foreach ([storePath($type), storePath($type, true)] as $file) {
        if (is_file($file)) {
            $decoded = json_decode((string)file_get_contents($file), true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }
    }
    return null;
}

function writeStore(string $type, array $data): void
{
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    $primary = storePath($type);
    $temp = $primary . '.tmp';
    if ($json === false || file_put_contents($temp, $json) === false) {
        throw new RuntimeException("Could not write $type store");
    }
    if (is_file($primary)) {
        copy($primary, storePath($type, true));
    }
    if (!rename($temp, $primary)) {
        throw new RuntimeException("Could not replace $type store");
    }
}

function withLock(string $name, callable $fn)
{
    $lock = fopen(DATA_DIR . '/' . $name . '.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        respond(503, ['status' => 'error', 'message' => 'Server busy. Please try again.']);
    }
    try {
        return $fn();
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

/** Sliding-window limit per client IP. Returns false when the limit is exceeded. */
function rateLimit(string $bucket, int $maxHits, int $windowSeconds): bool
{
    $key = $bucket . ':' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
    return withLock('ratelimit', function () use ($key, $maxHits, $windowSeconds) {
        $file = DATA_DIR . '/ratelimit.json';
        $all = is_file($file) ? (json_decode((string)file_get_contents($file), true) ?: []) : [];
        $now = time();
        foreach ($all as $k => $hits) {
            $all[$k] = array_values(array_filter($hits, fn($t) => $t > $now - 86400));
            if (!$all[$k]) unset($all[$k]);
        }
        $recent = array_filter($all[$key] ?? [], fn($t) => $t > $now - $windowSeconds);
        if (count($recent) >= $maxHits) {
            return false;
        }
        $all[$key] = array_merge($all[$key] ?? [], [$now]);
        file_put_contents($file, json_encode($all));
        return true;
    });
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
function handleLogin(): void
{
    if (!rateLimit('login', 10, 900)) {
        respond(429, ['status' => 'error', 'message' => 'Too many sign-in attempts. Try again in 15 minutes.']);
    }
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    $valid = hash_equals(ADMIN_EMAIL, $email) && password_verify($password, ADMIN_PASSWORD_HASH);
    if (!$valid) {
        respond(401, ['status' => 'error', 'message' => 'Incorrect email or password.']);
    }

    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    respond(200, ['status' => 'success', 'authenticated' => true, 'csrf' => $_SESSION['csrf']]);
}

function handleLogout(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    respond(200, ['status' => 'success']);
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------
function handleAddLead(): void
{
    $admin = isAdmin() && hash_equals($_SESSION['csrf'], (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''));
    if (!$admin && !rateLimit('lead', 5, 600)) {
        respond(429, ['status' => 'error', 'message' => 'Too many inquiries sent. Please try again later.']);
    }

    $body = readJsonBody();
    $name = cleanText($body['name'] ?? '', 80);
    $phone = cleanText($body['phone'] ?? '', 20);
    $email = cleanText($body['email'] ?? '', 120);

    if ($name === '') {
        respond(422, ['status' => 'error', 'message' => 'Please provide your name.']);
    }
    if (!preg_match('/^\+?[0-9 ()-]{8,20}$/', $phone)) {
        respond(422, ['status' => 'error', 'message' => 'Please provide a valid phone number.']);
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(422, ['status' => 'error', 'message' => 'Please provide a valid email address.']);
    }

    $lead = [
        'id' => 'lead_' . bin2hex(random_bytes(8)),
        'name' => $name,
        'phone' => $phone,
        'email' => $email,
        'service' => cleanText($body['service'] ?? '', 100) ?: 'General Inquiry',
        'message' => cleanText($body['message'] ?? '', 1500),
        'status' => 'new',
        'source' => $admin ? 'Admin Manual Entry' : 'Digital Card Lead Form',
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z'),
        'notes' => '',
    ];
    if (!$admin) {
        $lead['visitor'] = visitorContext($body['visit'] ?? null);
    }

    withLock('leads', function () use ($lead) {
        $leads = readStore('leads') ?? [];
        if (count($leads) >= MAX_LEADS) {
            respond(507, ['status' => 'error', 'message' => 'Lead storage is full. Please contact the studio directly.']);
        }
        array_unshift($leads, $lead);
        writeStore('leads', $leads);
    });

    respond(201, ['status' => 'success', 'lead' => $admin ? $lead : ['id' => $lead['id']]]);
}

function handleUpdateLead(): void
{
    $body = readJsonBody();
    $id = (string)($body['id'] ?? '');
    $status = $body['status'] ?? null;
    $notes = $body['notes'] ?? null;

    if ($status !== null && !in_array($status, LEAD_STATUSES, true)) {
        respond(422, ['status' => 'error', 'message' => 'Invalid lead status.']);
    }

    $updated = withLock('leads', function () use ($id, $status, $notes) {
        $leads = readStore('leads') ?? [];
        foreach ($leads as $i => $lead) {
            if (($lead['id'] ?? null) === $id) {
                if ($status !== null) $leads[$i]['status'] = $status;
                if ($notes !== null) $leads[$i]['notes'] = cleanText($notes, 3000);
                $leads[$i]['updatedAt'] = gmdate('Y-m-d\TH:i:s\Z');
                writeStore('leads', $leads);
                return $leads[$i];
            }
        }
        return null;
    });

    if ($updated === null) {
        respond(404, ['status' => 'error', 'message' => 'Lead not found. It may have been deleted.']);
    }
    respond(200, ['status' => 'success', 'lead' => $updated]);
}

function handleDeleteLead(): void
{
    $id = (string)(readJsonBody()['id'] ?? '');
    $deleted = withLock('leads', function () use ($id) {
        $leads = readStore('leads') ?? [];
        $remaining = array_values(array_filter($leads, fn($l) => ($l['id'] ?? null) !== $id));
        if (count($remaining) === count($leads)) {
            return false;
        }
        writeStore('leads', $remaining);
        return true;
    });
    if (!$deleted) {
        respond(404, ['status' => 'error', 'message' => 'Lead not found.']);
    }
    respond(200, ['status' => 'success']);
}

// ---------------------------------------------------------------------------
// Visitor context (derived server-side, so visitors cannot spoof IP or device)
// ---------------------------------------------------------------------------

/**
 * Connection IP. X-Forwarded-For is ignored because it can be set by anyone;
 * if the site is moved behind a trusted proxy/CDN, read that proxy's header here instead.
 */
function clientIp(): string
{
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : 'unknown';
}

function parseUserAgent(string $ua): array
{
    if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|facebookexternalhit|headless|curl|wget|python|powershell/i', $ua)) {
        $type = 'Bot';
    } elseif (preg_match('/iPad|Tablet|Android(?!.*Mobile)/i', $ua)) {
        $type = 'Tablet';
    } elseif (preg_match('/Mobi|iPhone|iPod|Android/i', $ua)) {
        $type = 'Mobile';
    } else {
        $type = 'Desktop';
    }

    $osRules = [
        '/iPhone|iPad|iPod/i' => 'iOS', '/Android/i' => 'Android', '/Windows NT/i' => 'Windows',
        '/CrOS/i' => 'ChromeOS', '/Mac OS X|Macintosh/i' => 'macOS', '/Linux/i' => 'Linux',
    ];
    $browserRules = [
        '/Instagram/i' => 'Instagram app', '/FBAN|FBAV/i' => 'Facebook app', '/LinkedInApp/i' => 'LinkedIn app',
        '/Edg\//i' => 'Edge', '/OPR\/|Opera/i' => 'Opera', '/SamsungBrowser/i' => 'Samsung Internet',
        '/Firefox|FxiOS/i' => 'Firefox', '/Chrome\/|CriOS/i' => 'Chrome', '/Safari/i' => 'Safari',
    ];
    $match = function (array $rules) use ($ua) {
        foreach ($rules as $pattern => $label) {
            if (preg_match($pattern, $ua)) return $label;
        }
        return 'Other';
    };

    return ['type' => $type, 'os' => $match($osRules), 'browser' => $match($browserRules)];
}

/**
 * Where the visitor came from: a utm_source/src tag in the card URL wins (e.g. ?src=qr),
 * otherwise the referrer's site, otherwise "Direct".
 */
function trafficSource($visit): string
{
    $visit = is_array($visit) ? $visit : [];
    $tag = strtolower(cleanText($visit['tag'] ?? '', 40));
    $tag = preg_replace('/[^a-z0-9 _.-]/', '', $tag) ?? '';
    if ($tag !== '') {
        $tagNames = ['qr' => 'QR Code', 'nfc' => 'NFC Tap', 'ig' => 'Instagram', 'wa' => 'WhatsApp', 'fb' => 'Facebook'];
        return $tagNames[$tag] ?? ucwords($tag);
    }

    $host = strtolower((string)parse_url((string)($visit['referrer'] ?? ''), PHP_URL_HOST));
    $ownHost = strtolower((string)parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST));
    if ($host === '' || $host === $ownHost) {
        return 'Direct';
    }
    $known = [
        'google.' => 'Google', 'bing.' => 'Bing', 'duckduckgo.' => 'DuckDuckGo', 'instagram.' => 'Instagram',
        'facebook.' => 'Facebook', 'fb.' => 'Facebook', 'whatsapp.' => 'WhatsApp', 'wa.me' => 'WhatsApp',
        'linkedin.' => 'LinkedIn', 'lnkd.in' => 'LinkedIn', 'youtube.' => 'YouTube', 't.co' => 'X (Twitter)',
        'twitter.' => 'X (Twitter)', 'x.com' => 'X (Twitter)',
    ];
    foreach ($known as $needle => $label) {
        if (strpos($host, $needle) !== false) return $label;
    }
    return mb_substr(preg_replace('/^www\./', '', $host) ?? $host, 0, 60);
}

function visitorContext($visit): array
{
    $agent = parseUserAgent((string)($_SERVER['HTTP_USER_AGENT'] ?? ''));
    return [
        'ip' => clientIp(),
        'device' => $agent['type'],
        'os' => $agent['os'],
        'browser' => $agent['browser'],
        'source' => trafficSource($visit),
    ];
}

// ---------------------------------------------------------------------------
// Analytics event tracking (public)
// ---------------------------------------------------------------------------
function handleTrackEvent(): void
{
    $allowedCategories = ['Project', 'Service', 'Contact', 'Navigation', 'Social', 'CRM', 'Share', 'General'];
    $summaryCounters = [
        'whatsapp'   => 'whatsapp_inquiries',
        'phone_call' => 'direct_calls',
        'vcard'      => 'vcard_downloads',
        'email'      => 'email_inquiries',
        'directions' => 'direction_views',
    ];

    $request = readJsonBody();
    $event = $request['event'] ?? '';
    if (!in_array($event, ['view', 'click'], true)) {
        respond(400, ['status' => 'error', 'message' => 'Invalid event.']);
    }

    $id = (string)($request['id'] ?? '');
    $name = cleanText($request['name'] ?? '', 80);
    $category = in_array($request['category'] ?? '', $allowedCategories, true) ? $request['category'] : 'General';
    $visitor = visitorContext($request['visit'] ?? null);

    if ($event === 'click' && !preg_match('/^[a-z0-9_-]{1,64}$/i', $id)) {
        respond(400, ['status' => 'error', 'message' => 'Invalid item id.']);
    }
    // Crawlers and link previews would inflate the numbers; accept but don't record
    if ($visitor['device'] === 'Bot') {
        respond(200, ['status' => 'ignored']);
    }
    if (!rateLimit('track', 300, 600)) {
        respond(429, ['status' => 'error', 'message' => 'Too many events.']);
    }

    withLock('analytics', function () use ($event, $id, $name, $category, $visitor, $summaryCounters) {
        $data = readStore('analytics');
        if (!is_array($data) || !isset($data['summary'])) {
            $data = [
                'version' => '2.0',
                'initialized_at' => gmdate('c'),
                'summary' => [
                    'total_views' => 0, 'total_clicks' => 0, 'vcard_downloads' => 0, 'whatsapp_inquiries' => 0,
                    'direct_calls' => 0, 'email_inquiries' => 0, 'direction_views' => 0,
                ],
                'clicks_by_item' => [], 'daily_trend' => [], 'events_log' => [],
            ];
        }

        $now = gmdate('Y-m-d\TH:i:s\Z');
        $today = gmdate('Y-m-d');

        $trend = is_array($data['daily_trend'] ?? null) ? $data['daily_trend'] : [];
        $last = count($trend) - 1;
        if ($last < 0 || ($trend[$last]['date'] ?? '') !== $today) {
            $trend[] = ['date' => $today, 'views' => 0, 'clicks' => 0];
            $last = count($trend) - 1;
        }

        $log = is_array($data['events_log'] ?? null) ? $data['events_log'] : [];

        if ($event === 'view') {
            $data['summary']['total_views'] = (int)($data['summary']['total_views'] ?? 0) + 1;
            $trend[$last]['views'] = (int)$trend[$last]['views'] + 1;
            array_unshift($log, ['timestamp' => $now, 'event' => 'view', 'id' => 'card_view', 'item' => 'Card opened', 'category' => 'Visit'] + $visitor);
        } else {
            $data['summary']['total_clicks'] = (int)($data['summary']['total_clicks'] ?? 0) + 1;
            $trend[$last]['clicks'] = (int)$trend[$last]['clicks'] + 1;
            if (isset($summaryCounters[$id])) {
                $key = $summaryCounters[$id];
                $data['summary'][$key] = (int)($data['summary'][$key] ?? 0) + 1;
            }

            $items = is_array($data['clicks_by_item'] ?? null) ? $data['clicks_by_item'] : [];
            if (!isset($items[$id]) && count($items) >= 200) {
                $id = 'other';
                $name = 'Other';
            }
            if (!isset($items[$id])) {
                $items[$id] = ['name' => $name !== '' ? $name : $id, 'category' => $category, 'clicks' => 0];
            }
            $items[$id]['clicks'] = (int)$items[$id]['clicks'] + 1;
            $items[$id]['last_clicked'] = $now;
            $items[$id]['last_visitor'] = $visitor;
            $data['clicks_by_item'] = $items;

            array_unshift($log, [
                'timestamp' => $now, 'event' => 'click', 'id' => $id,
                'item' => $items[$id]['name'], 'category' => $items[$id]['category'],
            ] + $visitor);
        }
        $data['events_log'] = array_slice($log, 0, 200);

        $data['daily_trend'] = array_slice($trend, -30);
        $data['last_updated'] = $now;
        writeStore('analytics', $data);
    });

    respond(200, ['status' => 'success']);
}
