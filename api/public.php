<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/database/seed.php';

$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'vcf') {
    $name = trim((string)($_GET['name'] ?? 'Contact'));
    $org = trim((string)($_GET['org'] ?? ''));
    $title = trim((string)($_GET['title'] ?? ''));
    $tel = preg_replace('/[^0-9+]/', '', (string)($_GET['tel'] ?? ''));
    $email = trim((string)($_GET['email'] ?? ''));
    $url = trim((string)($_GET['url'] ?? ''));

    $safeFile = preg_replace('/[^a-zA-Z0-9_-]/', '_', $name) ?: 'contact';
    header('Content-Type: text/vcard; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $safeFile . '.vcf"');
    echo "BEGIN:VCARD\r\n";
    echo "VERSION:3.0\r\n";
    echo "FN:{$name}\r\n";
    if ($org !== '') echo "ORG:{$org}\r\n";
    if ($title !== '') echo "TITLE:{$title}\r\n";
    if ($tel !== '') echo "TEL;TYPE=CELL,VOICE:{$tel}\r\n";
    if ($email !== '') echo "EMAIL;TYPE=WORK:{$email}\r\n";
    if ($url !== '') echo "URL:{$url}\r\n";
    echo "END:VCARD\r\n";
    exit;
}

if ($method === 'GET' && $action === 'card') {
    $slug = trim((string)($_GET['slug'] ?? ''));
    $stmt = $pdo->prepare("SELECT id, client_id, name, slug, status, published_json, settings_json FROM digital_cards WHERE slug = ? AND status = 'published' LIMIT 1");
    $stmt->execute([$slug]);
    $card = $stmt->fetch();
    if (!$card || empty($card['published_json'])) {
        json_response(404, ['ok' => false, 'error' => 'Digital card not found or not published.']);
    }
    json_response(200, [
        'ok' => true,
        'card' => [
            'id' => (int)$card['id'],
            'client_id' => (int)$card['client_id'],
            'name' => $card['name'],
            'slug' => $card['slug'],
            'config' => json_decode($card['published_json'], true),
            'settings' => json_decode($card['settings_json'], true),
        ],
    ]);
}

if ($method === 'POST' && $action === 'track') {
    $body = read_json_body();
    $cardId = (int)($body['card_id'] ?? 0);
    $eventType = preg_replace('/[^a-z0-9_]/', '', strtolower((string)($body['event_type'] ?? '')));
    $sessionId = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['visitor_session_id'] ?? '')), 0, 100);
    $eventUid = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['event_uid'] ?? '')), 0, 75) ?: bin2hex(random_bytes(12));

    if ($cardId <= 0 || $eventType === '' || $sessionId === '') {
        json_response(400, ['ok' => false, 'error' => 'Missing required tracking fields.']);
    }

    $cStmt = $pdo->prepare('SELECT client_id FROM digital_cards WHERE id = ? LIMIT 1');
    $cStmt->execute([$cardId]);
    $clientId = (int)$cStmt->fetchColumn();
    if ($clientId <= 0) {
        json_response(404, ['ok' => false, 'error' => 'Card not found.']);
    }

    $stmt = $pdo->prepare('INSERT IGNORE INTO analytics_events (event_uid, client_id, card_id, visitor_session_id, event_type, element_id, element_label, device, browser, referrer, source, metadata_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $eventUid,
        $clientId,
        $cardId,
        $sessionId,
        $eventType,
        substr((string)($body['element_id'] ?? ''), 0, 100) ?: null,
        substr((string)($body['element_label'] ?? ''), 0, 200) ?: null,
        substr((string)($body['device'] ?? 'desktop'), 0, 40),
        substr((string)($body['browser'] ?? ''), 0, 80),
        substr((string)($body['referrer'] ?? ''), 0, 480) ?: null,
        substr((string)($body['source'] ?? 'direct'), 0, 100),
        json_encode($body['metadata'] ?? [], JSON_UNESCAPED_SLASHES),
    ]);

    json_response(200, ['ok' => true]);
}

if ($method === 'POST' && $action === 'form_session') {
    $body = read_json_body();
    $cardId = (int)($body['card_id'] ?? 0);
    $formId = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['form_id'] ?? 'main_enquiry')), 0, 80);
    $sessionId = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['visitor_session_id'] ?? '')), 0, 100);
    $status = in_array($body['status'] ?? 'started', ['started', 'abandoned'], true) ? $body['status'] : 'started';

    if ($cardId <= 0 || $sessionId === '') {
        json_response(400, ['ok' => false, 'error' => 'Invalid form session.']);
    }
    $cStmt = $pdo->prepare('SELECT client_id FROM digital_cards WHERE id = ? LIMIT 1');
    $cStmt->execute([$cardId]);
    $clientId = (int)$cStmt->fetchColumn();
    if ($clientId <= 0) {
        json_response(404, ['ok' => false, 'error' => 'Card not found.']);
    }

    $fields = json_encode($body['fields_interacted'] ?? [], JSON_UNESCAPED_SLASHES);
    $captured = json_encode($body['captured_fields'] ?? [], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    $stmt = $pdo->prepare('INSERT INTO form_sessions (client_id, card_id, form_id, form_name, visitor_session_id, fields_interacted_json, captured_fields_json, status, abandoned_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        fields_interacted_json = VALUES(fields_interacted_json),
        captured_fields_json = VALUES(captured_fields_json),
        status = IF(status = "submitted", "submitted", VALUES(status)),
        last_activity_at = NOW(),
        abandoned_at = IF(VALUES(status) = "abandoned" AND status != "submitted", NOW(), abandoned_at)');
    $stmt->execute([
        $clientId,
        $cardId,
        $formId,
        substr((string)($body['form_name'] ?? 'Enquiry Form'), 0, 140),
        $sessionId,
        $fields,
        $captured,
        $status,
        $status === 'abandoned' ? date('Y-m-d H:i:s') : null,
    ]);

    json_response(200, ['ok' => true]);
}

if ($method === 'POST' && $action === 'submit_lead') {
    $body = read_json_body();
    $cardId = (int)($body['card_id'] ?? 0);
    $name = trim((string)($body['name'] ?? ''));
    $phone = trim((string)($body['phone'] ?? ''));
    $email = trim((string)($body['email'] ?? ''));
    $interest = trim((string)($body['interested_in'] ?? ''));
    $message = trim((string)($body['message'] ?? ''));
    $sessionId = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['visitor_session_id'] ?? '')), 0, 100);
    $formId = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['form_id'] ?? 'main_enquiry')), 0, 80);

    if ($cardId <= 0 || ($name === '' && $phone === '' && $email === '')) {
        json_response(400, ['ok' => false, 'error' => 'Please provide your name and contact details.']);
    }

    $cStmt = $pdo->prepare('SELECT client_id FROM digital_cards WHERE id = ? LIMIT 1');
    $cStmt->execute([$cardId]);
    $clientId = (int)$cStmt->fetchColumn();
    if ($clientId <= 0) {
        json_response(404, ['ok' => false, 'error' => 'Card not found.']);
    }

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('INSERT INTO leads (client_id, card_id, form_id, visitor_session_id, name, email, phone, interested_in, message, submitted_data_json, status, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $clientId,
            $cardId,
            $formId,
            $sessionId ?: null,
            substr($name, 0, 180),
            substr($email, 0, 190),
            substr($phone, 0, 60),
            substr($interest, 0, 255),
            substr($message, 0, 2000),
            json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            'new',
            substr((string)($body['source'] ?? 'public_card'), 0, 100),
        ]);
        $leadId = (int)$pdo->lastInsertId();

        if ($sessionId !== '') {
            $pdo->prepare("UPDATE form_sessions SET status = 'submitted', last_activity_at = NOW() WHERE card_id = ? AND visitor_session_id = ? AND form_id = ?")
                ->execute([$cardId, $sessionId, $formId]);
        }
        $pdo->commit();
        json_response(201, ['ok' => true, 'lead_id' => $leadId]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        json_response(500, ['ok' => false, 'error' => 'Could not submit enquiry.']);
    }
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
