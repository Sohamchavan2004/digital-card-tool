<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

$pdo = get_pdo();
$user = require_auth();
$clientId = isset($_GET['client_id']) ? (int)$_GET['client_id'] : 0;

if ($clientId <= 0 && $user['role'] === 'client') {
    $stmt = $pdo->prepare('SELECT client_id FROM client_users WHERE user_id = ? LIMIT 1');
    $stmt->execute([(int)$user['id']]);
    $clientId = (int)$stmt->fetchColumn();
}

if ($clientId <= 0 || !user_can_access_client($pdo, $user, $clientId)) {
    json_response(403, ['ok' => false, 'error' => 'Access denied.']);
}

$cardId = isset($_GET['card_id']) ? (int)$_GET['card_id'] : 0;
$eventType = trim((string)($_GET['event_type'] ?? ''));
$eventTypesRaw = trim((string)($_GET['event_types'] ?? ''));
$eventTypes = $eventTypesRaw !== ''
    ? array_values(array_filter(array_map(static fn($v) => preg_replace('/[^a-z0-9_]/', '', strtolower(trim($v))), explode(',', $eventTypesRaw))))
    : [];
$device = trim((string)($_GET['device'] ?? ''));
$dateFrom = trim((string)($_GET['from'] ?? ''));
$dateTo = trim((string)($_GET['to'] ?? ''));
$sessionId = trim((string)($_GET['session_id'] ?? ''));
$limit = max(1, min(100, (int)($_GET['limit'] ?? 50)));
$offset = max(0, (int)($_GET['offset'] ?? 0));

$where = 'ae.client_id = ?';
$params = [$clientId];

if ($cardId > 0) {
    $where .= ' AND ae.card_id = ?';
    $params[] = $cardId;
}
if (!empty($eventTypes)) {
    $placeholders = implode(',', array_fill(0, count($eventTypes), '?'));
    $where .= " AND ae.event_type IN ({$placeholders})";
    array_push($params, ...$eventTypes);
} elseif ($eventType !== '') {
    $where .= ' AND ae.event_type = ?';
    $params[] = $eventType;
}
if ($device !== '') {
    $where .= ' AND ae.device = ?';
    $params[] = $device;
}
if ($sessionId !== '') {
    $where .= ' AND ae.visitor_session_id LIKE ?';
    $params[] = '%' . $sessionId . '%';
}
if ($dateFrom !== '') {
    $where .= ' AND ae.created_at >= ?';
    $params[] = $dateFrom . ' 00:00:00';
}
if ($dateTo !== '') {
    $where .= ' AND ae.created_at <= ?';
    $params[] = $dateTo . ' 23:59:59';
}

if (($_GET['action'] ?? '') === 'export') {
    $stmt = $pdo->prepare("SELECT ae.*, dc.name AS card_name FROM analytics_events ae INNER JOIN digital_cards dc ON dc.id = ae.card_id WHERE {$where} ORDER BY ae.created_at DESC LIMIT 2000");
    $stmt->execute($params);
    $rows = $stmt->fetchAll();
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="analytics_client_' . $clientId . '_' . date('Ymd') . '.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Timestamp', 'Card', 'Session ID', 'Event Type', 'Element', 'Device', 'Browser', 'Source']);
    foreach ($rows as $r) {
        fputcsv($out, [$r['created_at'], $r['card_name'], $r['visitor_session_id'], $r['event_type'], $r['element_label'], $r['device'], $r['browser'], $r['source']]);
    }
    fclose($out);
    exit;
}

// Summary KPIs
$kpiStmt = $pdo->prepare("SELECT
    COUNT(DISTINCT CASE WHEN event_type = 'card_view' THEN visitor_session_id END) AS unique_visitors,
    SUM(CASE WHEN event_type = 'card_view' THEN 1 ELSE 0 END) AS page_views,
    SUM(CASE WHEN event_type != 'card_view' AND event_type != 'section_view' THEN 1 ELSE 0 END) AS total_clicks
    FROM analytics_events ae WHERE {$where}");
$kpiStmt->execute($params);
$kpis = $kpiStmt->fetch() ?: ['unique_visitors' => 0, 'page_views' => 0, 'total_clicks' => 0];

$leadWhere = 'client_id = ?' . ($cardId > 0 ? ' AND card_id = ?' : '');
$leadParams = $cardId > 0 ? [$clientId, $cardId] : [$clientId];
if ($dateFrom !== '') {
    $leadWhere .= ' AND created_at >= ?';
    $leadParams[] = $dateFrom . ' 00:00:00';
}
if ($dateTo !== '') {
    $leadWhere .= ' AND created_at <= ?';
    $leadParams[] = $dateTo . ' 23:59:59';
}
if ($sessionId !== '') {
    $leadWhere .= ' AND visitor_session_id LIKE ?';
    $leadParams[] = '%' . $sessionId . '%';
}
$leadStmt = $pdo->prepare("SELECT COUNT(*) FROM leads WHERE {$leadWhere}");
$leadStmt->execute($leadParams);
$totalLeads = (int)$leadStmt->fetchColumn();

$abWhere = "client_id = ? AND status = 'abandoned'" . ($cardId > 0 ? ' AND card_id = ?' : '');
$abParams = $cardId > 0 ? [$clientId, $cardId] : [$clientId];
if ($dateFrom !== '') {
    $abWhere .= ' AND started_at >= ?';
    $abParams[] = $dateFrom . ' 00:00:00';
}
if ($dateTo !== '') {
    $abWhere .= ' AND started_at <= ?';
    $abParams[] = $dateTo . ' 23:59:59';
}
if ($sessionId !== '') {
    $abWhere .= ' AND visitor_session_id LIKE ?';
    $abParams[] = '%' . $sessionId . '%';
}
$abStmt = $pdo->prepare("SELECT COUNT(*) FROM form_sessions WHERE {$abWhere}");
$abStmt->execute($abParams);
$abandonedCount = (int)$abStmt->fetchColumn();

// Top clicked elements
$topStmt = $pdo->prepare("SELECT COALESCE(element_label, event_type) AS label, event_type, COUNT(*) AS clicks
    FROM analytics_events ae
    WHERE {$where} AND event_type NOT IN ('card_view','section_view')
    GROUP BY label, event_type
    ORDER BY clicks DESC LIMIT 8");
$topStmt->execute($params);

// Recent events timeline
$eventsStmt = $pdo->prepare("SELECT ae.*, dc.name AS card_name
    FROM analytics_events ae
    INNER JOIN digital_cards dc ON dc.id = ae.card_id
    WHERE {$where}
    ORDER BY ae.created_at DESC LIMIT 120");
$eventsStmt->execute($params);

// 7-day vs previous 7-day trends
$cardFilterSql = $cardId > 0 ? ' AND card_id = ?' : '';
$cardFilterParams = $cardId > 0 ? [$clientId, $cardId] : [$clientId];

$trendEventsStmt = $pdo->prepare("SELECT
    COUNT(DISTINCT CASE WHEN event_type = 'card_view' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN visitor_session_id END) AS uv_cur,
    COUNT(DISTINCT CASE WHEN event_type = 'card_view' AND created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY) AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY) THEN visitor_session_id END) AS uv_prev,
    SUM(CASE WHEN event_type = 'card_view' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS pv_cur,
    SUM(CASE WHEN event_type = 'card_view' AND created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY) AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS pv_prev,
    SUM(CASE WHEN event_type NOT IN ('card_view','section_view') AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS clk_cur,
    SUM(CASE WHEN event_type NOT IN ('card_view','section_view') AND created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY) AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS clk_prev
    FROM analytics_events WHERE client_id = ?{$cardFilterSql}");
$trendEventsStmt->execute($cardFilterParams);
$te = $trendEventsStmt->fetch() ?: [];

$trendLeadsStmt = $pdo->prepare("SELECT
    SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS ld_cur,
    SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY) AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS ld_prev
    FROM leads WHERE client_id = ?{$cardFilterSql}");
$trendLeadsStmt->execute($cardFilterParams);
$tl = $trendLeadsStmt->fetch() ?: [];

$calcTrend = static function ($cur, $prev): ?string {
    $c = (int)$cur;
    $p = (int)$prev;
    if ($p <= 0) {
        return null;
    }
    $pct = (($c - $p) / $p) * 100;
    return ($pct >= 0 ? '+' : '') . number_format($pct, 1) . '%';
};

// Daily series (7 or 30 days)
$days = ((int)($_GET['days'] ?? 7)) === 30 ? 30 : 7;
$seriesStmt = $pdo->prepare("SELECT DATE(created_at) AS d,
    SUM(CASE WHEN event_type IN ('card_view','qr_visit') THEN 1 ELSE 0 END) AS views,
    COUNT(DISTINCT CASE WHEN event_type IN ('card_view','qr_visit') THEN visitor_session_id END) AS visitors
    FROM analytics_events
    WHERE client_id = ?{$cardFilterSql} AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
    GROUP BY DATE(created_at)");
$seriesStmt->execute(array_merge($cardFilterParams, [$days - 1]));
$seriesByDay = [];
foreach ($seriesStmt->fetchAll() as $row) {
    $seriesByDay[$row['d']] = $row;
}
$dailySeries = [];
for ($i = $days - 1; $i >= 0; $i--) {
    $d = date('Y-m-d', strtotime("-{$i} days"));
    $label = $days === 7 ? date('D', strtotime($d)) : date('M j', strtotime($d));
    $dailySeries[] = [
        'date' => $d,
        'label' => $label,
        'views' => (int)($seriesByDay[$d]['views'] ?? 0),
        'visitors' => (int)($seriesByDay[$d]['visitors'] ?? 0),
    ];
}

// Action breakdown (WhatsApp, Call, Email, Website, Social, VCF)
$actStmt = $pdo->prepare("SELECT event_type, COUNT(*) AS cnt
    FROM analytics_events
    WHERE client_id = ?{$cardFilterSql} AND event_type IN ('whatsapp_click','phone_click','email_click','website_click','social_click','vcf_download')
    GROUP BY event_type");
$actStmt->execute($cardFilterParams);
$actMap = [];
foreach ($actStmt->fetchAll() as $ar) {
    $actMap[$ar['event_type']] = (int)$ar['cnt'];
}
$actionBreakdown = [
    ['type' => 'whatsapp_click', 'label' => 'WhatsApp', 'clicks' => $actMap['whatsapp_click'] ?? 0],
    ['type' => 'phone_click', 'label' => 'Call', 'clicks' => $actMap['phone_click'] ?? 0],
    ['type' => 'email_click', 'label' => 'Email', 'clicks' => $actMap['email_click'] ?? 0],
    ['type' => 'website_click', 'label' => 'Website', 'clicks' => $actMap['website_click'] ?? 0],
    ['type' => 'social_click', 'label' => 'Social', 'clicks' => $actMap['social_click'] ?? 0],
    ['type' => 'vcf_download', 'label' => 'Save Contact (VCF)', 'clicks' => $actMap['vcf_download'] ?? 0],
];
usort($actionBreakdown, static fn($a, $b) => $b['clicks'] <=> $a['clicks']);

// Latest 5 leads
$recentLeadsStmt = $pdo->prepare("SELECT id, name, form_id, interested_in, status, created_at
    FROM leads WHERE client_id = ?{$cardFilterSql}
    ORDER BY created_at DESC LIMIT 5");
$recentLeadsStmt->execute($cardFilterParams);

// Grouped sessions (paginated)
$totalSessStmt = $pdo->prepare("SELECT COUNT(DISTINCT ae.visitor_session_id) FROM analytics_events ae WHERE {$where}");
$totalSessStmt->execute($params);
$totalSessions = (int)$totalSessStmt->fetchColumn();

$sessSql = "SELECT ae.visitor_session_id AS session_id,
    MAX(ae.device) AS device,
    MAX(ae.source) AS source,
    MIN(ae.created_at) AS first_seen,
    MAX(ae.created_at) AS last_seen,
    COUNT(*) AS event_count
    FROM analytics_events ae
    WHERE {$where}
    GROUP BY ae.visitor_session_id
    ORDER BY last_seen DESC
    LIMIT {$limit} OFFSET {$offset}";
$sessStmt = $pdo->prepare($sessSql);
$sessStmt->execute($params);
$sessions = $sessStmt->fetchAll();

if (!empty($sessions)) {
    $sids = array_column($sessions, 'session_id');
    $sPlace = implode(',', array_fill(0, count($sids), '?'));
    $sessEvSql = "SELECT ae.visitor_session_id, ae.event_type, ae.element_id, ae.element_label, ae.created_at
        FROM analytics_events ae
        WHERE {$where} AND ae.visitor_session_id IN ({$sPlace})
        ORDER BY ae.created_at ASC";
    $sessEvStmt = $pdo->prepare($sessEvSql);
    $sessEvStmt->execute(array_merge($params, $sids));
    $evBySess = [];
    foreach ($sessEvStmt->fetchAll() as $sev) {
        $evBySess[$sev['visitor_session_id']][] = $sev;
    }
    foreach ($sessions as &$sRow) {
        $sRow['events'] = $evBySess[$sRow['session_id']] ?? [];
    }
    unset($sRow);
}

json_response(200, [
    'ok' => true,
    'kpis' => [
        'unique_visitors' => (int)($kpis['unique_visitors'] ?? 0),
        'page_views' => (int)($kpis['page_views'] ?? 0),
        'total_clicks' => (int)($kpis['total_clicks'] ?? 0),
        'total_leads' => $totalLeads,
        'abandoned_forms' => $abandonedCount,
    ],
    'trends' => [
        'unique_visitors' => $calcTrend($te['uv_cur'] ?? 0, $te['uv_prev'] ?? 0),
        'page_views' => $calcTrend($te['pv_cur'] ?? 0, $te['pv_prev'] ?? 0),
        'total_clicks' => $calcTrend($te['clk_cur'] ?? 0, $te['clk_prev'] ?? 0),
        'total_leads' => $calcTrend($tl['ld_cur'] ?? 0, $tl['ld_prev'] ?? 0),
    ],
    'daily_series' => $dailySeries,
    'action_breakdown' => $actionBreakdown,
    'recent_leads' => $recentLeadsStmt->fetchAll(),
    'top_elements' => $topStmt->fetchAll(),
    'events' => $eventsStmt->fetchAll(),
    'sessions' => $sessions,
    'total_sessions' => $totalSessions,
    'has_more' => ($offset + count($sessions)) < $totalSessions,
    'synced_at' => date('h:i A'),
]);
