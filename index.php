<?php
declare(strict_types=1);

require_once __DIR__ . '/database/seed.php';

start_app_session();
$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$user = current_user();
$base = app_base_url();

if (!$user) {
    header('Location: ' . $base . '/login.php');
    exit;
}

if ($user['role'] === 'admin') {
    header('Location: ' . $base . '/admin.php');
    exit;
}

header('Location: ' . $base . '/client.php');
exit;
