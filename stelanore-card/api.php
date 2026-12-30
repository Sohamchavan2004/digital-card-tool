<?php
/**
 * Stelanore Stela Care - Universal Digital Card & Mini CRM JSON Storage API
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

session_name('stelanore_admin');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
]);
session_start();

define('DATA_DIR', defined('CARD_DATA_DIR') ? CARD_DATA_DIR : __DIR__ . '/data');
const VALID_TYPES = ['analytics', 'content', 'leads'];
const LEAD_STATUSES = ['new', 'contacted', 'converted', 'archived', 'abandoned'];
const MAX_BODY_BYTES = 1000000;
const MAX_LEADS = 5000;

if (!is_dir(DATA_DIR)) {
    mkdir(DATA_DIR, 0700, true);
    // One-time copy of files from the old public data/ folder into the private one
    $legacyDir = __DIR__ . '/data';
    if (DATA_DIR !== $legacyDir && is_dir($legacyDir)) {
        foreach (glob($legacyDir . '/*.json') ?: [] as $legacyFile) {
            $dest = DATA_DIR . '/' . basename($legacyFile);
            if (!file_exists($dest)) {
                copy($legacyFile, $dest);
            }
        }
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');
$type = in_array($_GET['type'] ?? '', VALID_TYPES, true) ? $_GET['type'] : 'analytics';

try {
    route($method, $action, $type);
} catch (Throwable $e) {
    error_log('[stelanore-api] ' . $e->getMessage());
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
        if ($type === 'leads' && is_array($data)) {
            $dirty = false;
            foreach ($data as &$lead) {
                // If a lead was submitted (status is not abandoned) but retained the automated draft note, clean it up
                if (($lead['status'] ?? '') !== 'abandoned' && ($lead['notes'] ?? '') === 'Captured automatically from incomplete contact form') {
                    $lead['notes'] = '';
                    $dirty = true;
                }
            }
            unset($lead);
            if ($dirty) {
                try {
                    writeStore('leads', $data);
                } catch (\Throwable $e) {}
            }
        }
        if ($type === 'analytics' && is_array($data)) {
            $dirty = false;
            if (isset($data['events_log']) && is_array($data['events_log'])) {
                foreach ($data['events_log'] as &$evt) {
                    $curLoc = (string)($evt['location'] ?? '');
                    if ((empty($curLoc) || $curLoc === 'Calcutta, India' || $curLoc === 'Kolkata, India' || $curLoc === 'Unknown Location') && !empty($evt['ip'])) {
                        $loc = getIpLocation((string)$evt['ip'], ['tz' => $evt['timezone'] ?? '']);
                        if (!empty($loc['formatted']) && $loc['formatted'] !== 'Calcutta, India' && $loc['formatted'] !== 'Kolkata, India') {
                            $evt['location'] = $loc['formatted'];
                            $evt['city'] = $loc['city'];
                            $evt['region'] = $loc['region'] ?? '';
                            $evt['country'] = $loc['country'];
                            $evt['country_code'] = $loc['country_code'];
                            $dirty = true;
                        }
                    }
                }
                unset($evt);
            }
            if (isset($data['clicks_by_item']) && is_array($data['clicks_by_item'])) {
                foreach ($data['clicks_by_item'] as &$item) {
                    if (isset($item['last_visitor']) && is_array($item['last_visitor'])) {
                        $curLoc = (string)($item['last_visitor']['location'] ?? '');
                        if ((empty($curLoc) || $curLoc === 'Calcutta, India' || $curLoc === 'Kolkata, India' || $curLoc === 'Unknown Location') && !empty($item['last_visitor']['ip'])) {
                            $loc = getIpLocation((string)$item['last_visitor']['ip'], ['tz' => $item['last_visitor']['timezone'] ?? '']);
                            if (!empty($loc['formatted']) && $loc['formatted'] !== 'Calcutta, India' && $loc['formatted'] !== 'Kolkata, India') {
                                $item['last_visitor']['location'] = $loc['formatted'];
                                $item['last_visitor']['city'] = $loc['city'];
                                $item['last_visitor']['country'] = $loc['country'];
                                $item['last_visitor']['country_code'] = $loc['country_code'];
                                $dirty = true;
                            }
                        }
                    }
                }
                unset($item);
            }
            if ($dirty) {
                try {
                    writeStore('analytics', $data);
                } catch (\Throwable $e) {}
            }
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
        case 'abandon_form': handleAbandonForm(); return;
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
    if (!rateLimit('login', 15, 900)) {
        respond(429, ['status' => 'error', 'message' => 'Too many sign-in attempts. Try again in 15 minutes.']);
    }
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    $matchesEmail = hash_equals(ADMIN_EMAIL, $email) || (defined('ADMIN_EMAIL_ALT') && hash_equals(ADMIN_EMAIL_ALT, $email));
    $valid = $matchesEmail && password_verify($password, ADMIN_PASSWORD_HASH);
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
    $admin = isAdmin() && hash_equals($_SESSION['csrf'] ?? '', (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''));
    if (!$admin && !rateLimit('lead', 10, 600)) {
        respond(429, ['status' => 'error', 'message' => 'Too many inquiries sent. Please try again later.']);
    }

    $body = readJsonBody();
    $name = cleanText($body['name'] ?? '', 80);
    $phone = cleanText($body['phone'] ?? '', 25);
    $email = cleanText($body['email'] ?? '', 120);
    $existingLeadId = cleanText($body['lead_id'] ?? '', 40);

    if ($name === '') {
        respond(422, ['status' => 'error', 'message' => 'Please provide your name.']);
    }
    if (!preg_match('/^\+?[0-9 ()-]{7,25}$/', $phone)) {
        respond(422, ['status' => 'error', 'message' => 'Please provide a valid phone number.']);
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(422, ['status' => 'error', 'message' => 'Please provide a valid email address.']);
    }

    $executive = cleanText($body['executive'] ?? '', 60) ?: 'General / Asha Agarwal';
    $service = cleanText($body['service'] ?? '', 120) ?: 'General Enquiry';
    $message = cleanText($body['message'] ?? '', 1500);

    $leadId = withLock('leads', function () use ($existingLeadId, $name, $phone, $email, $executive, $service, $message, $body, $admin) {
        $leads = readStore('leads') ?? [];
        $now = gmdate('Y-m-d\TH:i:s\Z');

        // Check if updating an existing abandoned/draft lead
        if ($existingLeadId !== '') {
            foreach ($leads as $i => $l) {
                if (($l['id'] ?? '') === $existingLeadId) {
                    $leads[$i]['name'] = $name;
                    $leads[$i]['phone'] = $phone;
                    $leads[$i]['email'] = $email;
                    $leads[$i]['executive'] = $executive;
                    $leads[$i]['service'] = $service;
                    $leads[$i]['message'] = $message;
                    $leads[$i]['status'] = 'new';
                    $leads[$i]['source'] = $admin ? 'Admin Manual Entry' : 'Stelanore Card Form';
                    $leads[$i]['updatedAt'] = $now;
                    $leads[$i]['submittedAt'] = $now;
                    if (($leads[$i]['notes'] ?? '') === 'Captured automatically from incomplete contact form') {
                        $leads[$i]['notes'] = '';
                    }
                    if (!$admin && empty($leads[$i]['visitor'])) {
                        $leads[$i]['visitor'] = visitorContext($body['visit'] ?? null);
                    }
                    writeStore('leads', $leads);
                    return $existingLeadId;
                }
            }
        }

        if (count($leads) >= MAX_LEADS) {
            respond(507, ['status' => 'error', 'message' => 'Lead storage is full. Please contact Stelanore directly.']);
        }

        $id = 'lead_' . bin2hex(random_bytes(8));
        $lead = [
            'id' => $id,
            'name' => $name,
            'phone' => $phone,
            'email' => $email,
            'executive' => $executive,
            'service' => $service,
            'message' => $message,
            'status' => 'new',
            'source' => $admin ? 'Admin Manual Entry' : 'Stelanore Card Form',
            'createdAt' => $now,
            'submittedAt' => $now,
            'notes' => '',
        ];
        if (!$admin) {
            $lead['visitor'] = visitorContext($body['visit'] ?? null);
        }

        array_unshift($leads, $lead);
        writeStore('leads', $leads);

        // Record Contact Form Conversion in analytics
        if (!$admin) {
            try {
                $vis = $lead['visitor'] ?? visitorContext($body['visit'] ?? null);
                $analytics = readStore('analytics') ?? [];
                if (is_array($analytics)) {
                    if (!isset($analytics['summary'])) $analytics['summary'] = [];
                    $analytics['summary']['contact_form_conversions'] = ($analytics['summary']['contact_form_conversions'] ?? 0) + 1;
                    $analytics['summary']['total_clicks'] = ($analytics['summary']['total_clicks'] ?? 0) + 1;

                    $evt = [
                        'timestamp' => $now,
                        'event' => 'conversion',
                        'id' => 'contact_form_submit',
                        'item' => 'Contact Form Converted',
                        'category' => 'Contact',
                        'ip' => $vis['ip'] ?? clientIp(),
                        'location' => $vis['location'] ?? 'Unknown',
                        'city' => $vis['city'] ?? '',
                        'region' => $vis['region'] ?? '',
                        'country' => $vis['country'] ?? '',
                        'country_code' => $vis['country_code'] ?? '',
                        'timezone' => $vis['timezone'] ?? '',
                        'device' => $vis['device'] ?? 'Mobile',
                        'os' => $vis['os'] ?? 'Unknown',
                        'browser' => $vis['browser'] ?? 'Browser',
                        'user_agent' => $vis['user_agent'] ?? '',
                        'source' => $vis['source'] ?? 'Direct',
                    ];
                    if (!isset($analytics['events_log']) || !is_array($analytics['events_log'])) {
                        $analytics['events_log'] = [];
                    }
                    array_unshift($analytics['events_log'], $evt);
                    if (count($analytics['events_log']) > 500) {
                        $analytics['events_log'] = array_slice($analytics['events_log'], 0, 500);
                    }
                    writeStore('analytics', $analytics);
                }
            } catch (\Throwable $e) {}
        }
        return $id;
    });

    respond(201, ['status' => 'success', 'lead' => ['id' => $leadId]]);
}

function handleAbandonForm(): void
{
    if (!rateLimit('lead_abandon', 30, 600)) {
        respond(429, ['status' => 'error', 'message' => 'Too many requests.']);
    }

    $body = readJsonBody();
    $name = cleanText($body['name'] ?? '', 80);
    $phone = cleanText($body['phone'] ?? '', 25);
    $email = cleanText($body['email'] ?? '', 120);
    $service = cleanText($body['service'] ?? '', 120) ?: 'General Enquiry';
    $message = cleanText($body['message'] ?? '', 1500);
    $executive = cleanText($body['executive'] ?? '', 60) ?: 'General / Asha Agarwal';
    $existingId = cleanText($body['lead_id'] ?? '', 40);

    // Require at least one contact identifier (phone, email, or name with 2+ characters)
    if ($phone === '' && $email === '' && mb_strlen($name) < 2) {
        respond(400, ['status' => 'ignored', 'message' => 'Insufficient data to record.']);
    }

    $savedId = withLock('leads', function () use ($existingId, $name, $phone, $email, $service, $message, $executive, $body) {
        $leads = readStore('leads') ?? [];
        $now = gmdate('Y-m-d\TH:i:s\Z');

        if ($existingId !== '') {
            foreach ($leads as $i => $l) {
                if (($l['id'] ?? '') === $existingId) {
                    if ($name !== '') $leads[$i]['name'] = $name;
                    if ($phone !== '') $leads[$i]['phone'] = $phone;
                    if ($email !== '') $leads[$i]['email'] = $email;
                    if ($service !== '') $leads[$i]['service'] = $service;
                    if ($message !== '') $leads[$i]['message'] = $message;
                    if ($executive !== '') $leads[$i]['executive'] = $executive;
                    $leads[$i]['updatedAt'] = $now;
                    writeStore('leads', $leads);
                    return $existingId;
                }
            }
        }

        if (count($leads) >= MAX_LEADS) {
            return null;
        }

        $newId = 'lead_' . bin2hex(random_bytes(8));
        $newLead = [
            'id' => $newId,
            'name' => $name !== '' ? $name : 'Visitor (Incomplete Form)',
            'phone' => $phone,
            'email' => $email,
            'executive' => $executive,
            'service' => $service,
            'message' => $message,
            'status' => 'abandoned',
            'source' => 'Stelanore Card Form (Abandoned)',
            'createdAt' => $now,
            'notes' => 'Captured automatically from incomplete contact form',
            'visitor' => visitorContext($body['visit'] ?? null),
        ];

        array_unshift($leads, $newLead);
        writeStore('leads', $leads);
        return $newId;
    });

    if (!$savedId) {
        respond(507, ['status' => 'error', 'message' => 'Storage full.']);
    }

    respond(200, ['status' => 'success', 'lead_id' => $savedId]);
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
// Visitor context & Approximate Geolocation (Silent, 0 permission popups)
// ---------------------------------------------------------------------------
function clientIp(): string
{
    $headers = [
        'HTTP_CF_CONNECTING_IP',
        'HTTP_X_REAL_IP',
        'HTTP_X_FORWARDED_FOR',
        'HTTP_CLIENT_IP',
        'REMOTE_ADDR'
    ];
    foreach ($headers as $h) {
        if (!empty($_SERVER[$h])) {
            $ipList = explode(',', (string)$_SERVER[$h]);
            $ip = trim($ipList[0]);
            if (filter_var($ip, FILTER_VALIDATE_IP)) {
                return $ip;
            }
        }
    }
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : 'unknown';
}

function fetchExternalGeoJson(string $url): ?array
{
    if (function_exists('curl_init')) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 3);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 2);
        curl_setopt($ch, CURLOPT_USERAGENT, 'Stelanore-Analytics/1.0');
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        $res = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($httpCode === 200 && $res) {
            $json = json_decode($res, true);
            if (is_array($json)) return $json;
        }
    }

    $ctx = stream_context_create([
        'http' => [
            'timeout' => 2.5,
            'user_agent' => 'Stelanore-Analytics/1.0',
            'ignore_errors' => true,
        ],
        'ssl' => [
            'verify_peer' => false,
            'verify_peer_name' => false,
        ]
    ]);
    $res = @file_get_contents($url, false, $ctx);
    if ($res) {
        $json = json_decode($res, true);
        if (is_array($json)) return $json;
    }
    return null;
}

function saveIpCacheEntry(string $ip, array $entry): void
{
    $cacheFile = DATA_DIR . '/ip_cache.json';
    $cache = [];
    if (file_exists($cacheFile)) {
        $raw = @file_get_contents($cacheFile);
        $cache = json_decode($raw ?: '[]', true) ?: [];
    }
    if (count($cache) > 1000) {
        $cache = array_slice($cache, -500, null, true);
    }
    $cache[$ip] = $entry;
    @file_put_contents($cacheFile, json_encode($cache));
}

function getIpLocation(string $ip, $visit = null): array
{
    $tz = is_array($visit) ? cleanText($visit['tz'] ?? '', 50) : '';

    if ($ip === 'unknown' || $ip === '127.0.0.1' || $ip === '::1' || strpos($ip, '192.168.') === 0 || strpos($ip, '10.') === 0 || strpos($ip, '172.16.') === 0) {
        $locName = 'Localhost (Dev)';
        if ($tz !== '') {
            $parts = explode('/', $tz);
            $cityFromTz = str_replace('_', ' ', end($parts));
            $locName = $cityFromTz . ' (Local)';
        }
        return [
            'city' => 'Local Network',
            'region' => 'Local',
            'country' => 'Localhost',
            'country_code' => 'LOCAL',
            'timezone' => $tz,
            'formatted' => $locName,
        ];
    }

    // 1. Check if client sent silent approximate geo in visit payload
    if (is_array($visit) && isset($visit['geo']) && is_array($visit['geo'])) {
        $cg = $visit['geo'];
        $cCity = cleanText($cg['city'] ?? '', 100);
        $cRegion = cleanText($cg['region'] ?? '', 100);
        $cCountry = cleanText($cg['country'] ?? '', 100);
        $cCode = strtoupper(cleanText($cg['country_code'] ?? '', 10));
        if ($cCity !== '' && $cCountry !== '' && $cCity !== 'Unknown') {
            $formatted = trim(($cCity ? $cCity . ', ' : '') . ($cRegion && $cRegion !== $cCity ? $cRegion . ', ' : '') . $cCountry);
            $res = [
                'city' => $cCity,
                'region' => $cRegion,
                'country' => $cCountry,
                'country_code' => $cCode,
                'timezone' => $tz,
                'formatted' => $formatted,
            ];
            saveIpCacheEntry($ip, $res);
            return $res;
        }
    }

    // 2. Check Cloudflare headers (instant, 0 network latency)
    $cfCountry = strtoupper(trim((string)($_SERVER['HTTP_CF_IPCOUNTRY'] ?? '')));
    $cfCity = trim((string)($_SERVER['HTTP_CF_IPCITY'] ?? ''));
    $cfRegion = trim((string)($_SERVER['HTTP_CF_REGION'] ?? ''));
    if (!empty($cfCountry) && $cfCountry !== 'XX' && $cfCountry !== 'T1') {
        $countryNames = [
            'IN' => 'India', 'AE' => 'United Arab Emirates', 'US' => 'United States',
            'GB' => 'United Kingdom', 'CA' => 'Canada', 'AU' => 'Australia',
            'SG' => 'Singapore', 'SA' => 'Saudi Arabia', 'QA' => 'Qatar',
            'KW' => 'Kuwait', 'OM' => 'Oman', 'BH' => 'Bahrain', 'DE' => 'Germany',
            'FR' => 'France', 'IT' => 'Italy', 'ES' => 'Spain', 'NL' => 'Netherlands',
            'MY' => 'Malaysia', 'ID' => 'Indonesia', 'TH' => 'Thailand', 'VN' => 'Vietnam',
            'PH' => 'Philippines', 'ZA' => 'South Africa', 'KE' => 'Kenya', 'NG' => 'Nigeria',
            'RU' => 'Russia', 'CN' => 'China', 'JP' => 'Japan', 'KR' => 'South Korea',
            'BR' => 'Brazil', 'MX' => 'Mexico', 'TR' => 'Turkey', 'EG' => 'Egypt'
        ];
        $countryName = $countryNames[$cfCountry] ?? $cfCountry;
        $city = $cfCity;
        if (!empty($city)) {
            $formatted = trim(($city ? $city . ', ' : '') . ($cfRegion ? $cfRegion . ', ' : '') . $countryName);
            $res = [
                'city' => $city,
                'region' => $cfRegion,
                'country' => $countryName,
                'country_code' => $cfCountry,
                'timezone' => $tz,
                'formatted' => $formatted,
            ];
            saveIpCacheEntry($ip, $res);
            return $res;
        }
    }

    // 3. Check disk cache (ignoring stale Calcutta / Kolkata timezone fallbacks)
    $cacheFile = DATA_DIR . '/ip_cache.json';
    if (file_exists($cacheFile)) {
        $raw = @file_get_contents($cacheFile);
        $cache = json_decode($raw ?: '[]', true) ?: [];
        if (isset($cache[$ip]) && is_array($cache[$ip])) {
            $cachedCity = (string)($cache[$ip]['city'] ?? '');
            if ($cachedCity !== '' && $cachedCity !== 'Unknown' && $cachedCity !== 'Calcutta' && $cachedCity !== 'Kolkata') {
                return $cache[$ip];
            }
        }
    }

    // 4. Remote multi-provider lookup
    // Provider A: ipwho.is (fast HTTPS, generous free tier, highly accurate city & state)
    $d1 = fetchExternalGeoJson("https://ipwho.is/{$ip}");
    if ($d1 && !empty($d1['success']) && !empty($d1['city'])) {
        $city = trim((string)$d1['city']);
        $region = trim((string)($d1['region'] ?? ''));
        $country = trim((string)($d1['country'] ?? ''));
        $code = strtoupper(trim((string)($d1['country_code'] ?? '')));
        $formatted = trim(($city ? $city . ', ' : '') . ($region && $region !== $city ? $region . ', ' : '') . $country);
        $res = [
            'city' => $city,
            'region' => $region,
            'country' => $country,
            'country_code' => $code,
            'timezone' => $tz ?: ($d1['timezone']['id'] ?? ''),
            'formatted' => $formatted,
        ];
        saveIpCacheEntry($ip, $res);
        return $res;
    }

    // Provider B: freeipapi.com
    $d2 = fetchExternalGeoJson("https://freeipapi.com/api/json/{$ip}");
    if ($d2 && !empty($d2['countryName']) && !empty($d2['cityName'])) {
        $city = trim((string)$d2['cityName']);
        $region = trim((string)($d2['regionName'] ?? ''));
        $country = trim((string)$d2['countryName']);
        $code = strtoupper(trim((string)($d2['countryCode'] ?? '')));
        $formatted = trim(($city ? $city . ', ' : '') . ($region && $region !== $city ? $region . ', ' : '') . $country);
        $res = [
            'city' => $city,
            'region' => $region,
            'country' => $country,
            'country_code' => $code,
            'timezone' => $tz,
            'formatted' => $formatted,
        ];
        saveIpCacheEntry($ip, $res);
        return $res;
    }

    // Provider C: ip-api.com
    $d3 = fetchExternalGeoJson("http://ip-api.com/json/{$ip}?fields=status,country,countryCode,city,regionName");
    if ($d3 && ($d3['status'] ?? '') === 'success' && !empty($d3['city'])) {
        $city = trim((string)$d3['city']);
        $region = trim((string)($d3['regionName'] ?? ''));
        $country = trim((string)($d3['country'] ?? ''));
        $code = strtoupper(trim((string)($d3['countryCode'] ?? '')));
        $formatted = trim(($city ? $city . ', ' : '') . ($region && $region !== $city ? $region . ', ' : '') . $country);
        $res = [
            'city' => $city,
            'region' => $region,
            'country' => $country,
            'country_code' => $code,
            'timezone' => $tz,
            'formatted' => $formatted,
        ];
        saveIpCacheEntry($ip, $res);
        return $res;
    }

    // 5. Ultimate fallback (Do NOT cache this permanently in ip_cache.json)
    $tzLoc = '';
    if ($tz !== '') {
        $parts = explode('/', $tz);
        $tzLoc = str_replace('_', ' ', end($parts));
    }
    return [
        'city' => $tzLoc ?: 'Approximate Location',
        'region' => '',
        'country' => 'India',
        'country_code' => 'IN',
        'timezone' => $tz,
        'formatted' => $tzLoc ? ($tzLoc . ', India') : 'Approximate Location',
    ];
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
    $ip = clientIp();
    $rawUa = cleanText((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 350);
    $agent = parseUserAgent($rawUa);
    $loc = getIpLocation($ip, $visit);

    return [
        'ip' => $ip,
        'location' => $loc['formatted'],
        'city' => $loc['city'],
        'country' => $loc['country'],
        'country_code' => $loc['country_code'],
        'timezone' => $loc['timezone'],
        'device' => $agent['type'],
        'os' => $agent['os'],
        'browser' => $agent['browser'],
        'user_agent' => $rawUa,
        'source' => trafficSource($visit),
    ];
}

// ---------------------------------------------------------------------------
// Analytics event tracking (public)
// ---------------------------------------------------------------------------
function handleTrackEvent(): void
{
    $allowedCategories = ['Executive', 'Brochure', 'Contact', 'Navigation', 'Social', 'CRM', 'Share', 'General'];
    $summaryCounters = [
        'whatsapp'   => 'whatsapp_inquiries',
        'phone_call' => 'direct_calls',
        'vcard'      => 'vcard_downloads',
        'email'      => 'email_inquiries',
        'brochure_dl'=> 'brochure_downloads',
        'brochure_view' => 'brochure_views',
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
                'brand' => 'Stelanore Stela Care',
                'initialized_at' => gmdate('c'),
                'summary' => [
                    'total_views' => 0, 'total_clicks' => 0, 'vcard_downloads' => 0, 'whatsapp_inquiries' => 0,
                    'direct_calls' => 0, 'email_inquiries' => 0, 'brochure_downloads' => 0, 'brochure_views' => 0, 'direction_views' => 0,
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
            array_unshift($log, ['timestamp' => $now, 'event' => 'view', 'id' => 'card_view', 'item' => 'Card viewed', 'category' => 'Visit'] + $visitor);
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
        $data['events_log'] = array_slice($log, 0, 500);

        $data['daily_trend'] = array_slice($trend, -30);
        $data['last_updated'] = $now;
        writeStore('analytics', $data);
    });

    respond(200, ['status' => 'success']);
}

