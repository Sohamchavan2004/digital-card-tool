<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

$pdo = get_pdo();
$user = require_auth();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$clientId = isset($_GET['client_id']) ? (int)$_GET['client_id'] : 0;

if ($clientId <= 0 && $user['role'] === 'client') {
    $stmt = $pdo->prepare('SELECT client_id FROM client_users WHERE user_id = ? LIMIT 1');
    $stmt->execute([(int)$user['id']]);
    $clientId = (int)$stmt->fetchColumn();
}

if ($clientId <= 0 || !user_can_access_client($pdo, $user, $clientId)) {
    json_response(403, ['ok' => false, 'error' => 'Access denied.']);
}

if ($method === 'GET') {
    $view = $_GET['view'] ?? 'submitted'; // submitted | abandoned | export
    $status = trim((string)($_GET['status'] ?? ''));
    $search = trim((string)($_GET['q'] ?? ''));
    $cardId = isset($_GET['card_id']) ? (int)$_GET['card_id'] : 0;

    if ($view === 'abandoned') {
        $sql = "SELECT fs.*, dc.name AS card_name
                FROM form_sessions fs
                INNER JOIN digital_cards dc ON dc.id = fs.card_id
                WHERE fs.client_id = ? AND fs.status = 'abandoned'";
        $params = [$clientId];
        if ($cardId > 0) {
            $sql .= ' AND fs.card_id = ?';
            $params[] = $cardId;
        }
        $sql .= ' ORDER BY fs.last_activity_at DESC LIMIT 200';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        json_response(200, ['ok' => true, 'abandoned' => $stmt->fetchAll()]);
    }

    $sql = "SELECT l.*, dc.name AS card_name
            FROM leads l
            INNER JOIN digital_cards dc ON dc.id = l.card_id
            WHERE l.client_id = ?";
    $params = [$clientId];
    if ($cardId > 0) {
        $sql .= ' AND l.card_id = ?';
        $params[] = $cardId;
    }
    if ($status !== '' && in_array($status, ['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'], true)) {
        $sql .= ' AND l.status = ?';
        $params[] = $status;
    }
    if ($search !== '') {
        $sql .= ' AND (l.name LIKE ? OR l.email LIKE ? OR l.phone LIKE ? OR l.interested_in LIKE ?)';
        $like = '%' . $search . '%';
        array_push($params, $like, $like, $like, $like);
    }
    $sql .= ' ORDER BY l.created_at DESC LIMIT 500';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $leads = $stmt->fetchAll();

    if ($view === 'export') {
        if ($user['role'] !== 'admin') {
            $perms = get_client_permissions($pdo, $clientId);
            if (empty($perms['can_export_leads'])) {
                json_response(403, ['ok' => false, 'error' => 'Lead export is disabled for your account.']);
            }
        }
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="leads_client_' . $clientId . '_' . date('Ymd') . '.csv"');
        $out = fopen('php://output', 'w');
        fputcsv($out, ['ID', 'Card', 'Name', 'Email', 'Phone', 'Interested In', 'Message', 'Status', 'Notes', 'Created At']);
        foreach ($leads as $row) {
            fputcsv($out, [
                $row['id'], $row['card_name'], $row['name'], $row['email'], $row['phone'],
                $row['interested_in'], $row['message'], $row['status'], $row['notes'], $row['created_at'],
            ]);
        }
        fclose($out);
        exit;
    }

    json_response(200, ['ok' => true, 'leads' => $leads]);
}

require_csrf();

if ($method === 'PUT') {
    $leadId = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    $body = read_json_body();
    $status = (string)($body['status'] ?? 'new');
    if (!in_array($status, ['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'], true)) {
        json_response(400, ['ok' => false, 'error' => 'Invalid lead status.']);
    }
    $notes = trim((string)($body['notes'] ?? ''));

    $stmt = $pdo->prepare('UPDATE leads SET status = ?, notes = ? WHERE id = ? AND client_id = ?');
    $stmt->execute([$status, $notes, $leadId, $clientId]);
    json_response(200, ['ok' => true]);
}

if ($method === 'DELETE') {
    $leadId = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    $pdo->prepare('DELETE FROM leads WHERE id = ? AND client_id = ?')->execute([$leadId, $clientId]);
    json_response(200, ['ok' => true]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
