<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

$pdo = get_pdo();
$user = require_auth();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $clientId = isset($_GET['client_id']) ? (int)$_GET['client_id'] : 0;
    if ($clientId > 0) {
        if (!user_can_access_client($pdo, $user, $clientId)) {
            json_response(403, ['ok' => false, 'error' => 'Access denied.']);
        }
        $stmt = $pdo->prepare('SELECT * FROM media_assets WHERE client_id = ? OR client_id IS NULL ORDER BY created_at DESC LIMIT 100');
        $stmt->execute([$clientId]);
    } else {
        if ($user['role'] !== 'admin') {
            json_response(403, ['ok' => false, 'error' => 'Admin access required.']);
        }
        $stmt = $pdo->query('SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 150');
    }
    json_response(200, ['ok' => true, 'assets' => $stmt->fetchAll()]);
}

require_csrf();

if ($method === 'POST') {
    $clientId = isset($_POST['client_id']) && $_POST['client_id'] !== '' ? (int)$_POST['client_id'] : null;
    $cardId = isset($_POST['card_id']) && $_POST['card_id'] !== '' ? (int)$_POST['card_id'] : null;

    if ($clientId !== null && !user_can_access_client($pdo, $user, $clientId)) {
        json_response(403, ['ok' => false, 'error' => 'Access denied.']);
    }
    if ($user['role'] !== 'admin' && $clientId !== null) {
        $perms = get_client_permissions($pdo, $clientId);
        if (empty($perms['can_upload_media'])) {
            json_response(403, ['ok' => false, 'error' => 'Media upload is disabled for your account.']);
        }
    }

    if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
        json_response(400, ['ok' => false, 'error' => 'No valid file uploaded.']);
    }

    $settings = get_platform_settings($pdo);
    $maxMb = max(1, (int)($settings['max_upload_mb'] ?? 25));
    $maxBytes = $maxMb * 1024 * 1024;

    $file = $_FILES['file'];
    if ((int)$file['size'] > $maxBytes) {
        json_response(400, ['ok' => false, 'error' => "File exceeds configured maximum size of {$maxMb} MB."]);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $detectedMime = $finfo->file($file['tmp_name']) ?: 'application/octet-stream';

    $allowedImages = array_filter(array_map('trim', explode(',', (string)($settings['allowed_image_types'] ?? ''))));
    $allowedDocs = array_filter(array_map('trim', explode(',', (string)($settings['allowed_doc_types'] ?? ''))));
    $allowed = array_merge($allowedImages, $allowedDocs);

    // Handle .ico files whose MIME may be detected as image/vnd.microsoft.icon or application/octet-stream
    $ext = strtolower(pathinfo((string)$file['name'], PATHINFO_EXTENSION));
    if ($ext === 'ico' && in_array($detectedMime, ['image/x-icon', 'image/vnd.microsoft.icon', 'application/octet-stream'], true)) {
        $detectedMime = 'image/x-icon';
    }
    if ($ext === 'svg' && $detectedMime === 'text/plain') {
        $detectedMime = 'image/svg+xml';
    }

    if (!in_array($detectedMime, $allowed, true)) {
        json_response(400, ['ok' => false, 'error' => "Unsupported file type ({$detectedMime})."]);
    }

    $safeExt = match ($detectedMime) {
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/svg+xml' => 'svg',
        'image/x-icon', 'image/vnd.microsoft.icon' => 'ico',
        'application/pdf' => 'pdf',
        default => preg_replace('/[^a-z0-9]/', '', $ext) ?: 'bin',
    };

    $assetType = 'image';
    if ($safeExt === 'pdf') $assetType = 'pdf';
    if ($safeExt === 'ico' || str_contains(strtolower((string)$file['name']), 'favicon')) $assetType = 'favicon';

    $subDir = $clientId ? 'client_' . $clientId : 'shared';
    $targetDir = UPLOADS_DIR . '/' . $subDir;
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0755, true);
    }

    $newFilename = date('Ymd_His') . '_' . bin2hex(random_bytes(5)) . '.' . $safeExt;
    $destPath = $targetDir . '/' . $newFilename;
    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        json_response(500, ['ok' => false, 'error' => 'Failed to save uploaded file.']);
    }

    $relPath = 'uploads/' . $subDir . '/' . $newFilename;
    $stmt = $pdo->prepare('INSERT INTO media_assets (client_id, card_id, filename, original_name, mime_type, file_size, file_path, asset_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $clientId,
        $cardId,
        $newFilename,
        substr(basename((string)$file['name']), 0, 250),
        $detectedMime,
        (int)$file['size'],
        $relPath,
        $assetType,
    ]);

    json_response(201, [
        'ok' => true,
        'asset' => [
            'id' => (int)$pdo->lastInsertId(),
            'file_path' => $relPath,
            'original_name' => basename((string)$file['name']),
            'mime_type' => $detectedMime,
            'file_size' => (int)$file['size'],
            'asset_type' => $assetType,
        ],
    ]);
}

if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    $stmt = $pdo->prepare('SELECT * FROM media_assets WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $asset = $stmt->fetch();
    if (!$asset) {
        json_response(404, ['ok' => false, 'error' => 'Asset not found.']);
    }
    if ($asset['client_id'] !== null && !user_can_access_client($pdo, $user, (int)$asset['client_id'])) {
        json_response(403, ['ok' => false, 'error' => 'Access denied.']);
    }
    $fullPath = APP_ROOT . '/' . ltrim($asset['file_path'], '/');
    if (is_file($fullPath)) {
        @unlink($fullPath);
    }
    $pdo->prepare('DELETE FROM media_assets WHERE id = ?')->execute([$id]);
    json_response(200, ['ok' => true]);
}

json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
