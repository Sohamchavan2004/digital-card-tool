<?php
declare(strict_types=1);

require_once __DIR__ . '/database/seed.php';

start_app_session();
$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$base = app_base_url();
$user = current_user();
if (!$user || $user['role'] !== 'admin') {
    header('Location: ' . $base . '/login');
    exit;
}
$settings = get_platform_settings($pdo);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Console | <?= htmlspecialchars($settings['platform_name']) ?></title>
  <link rel="shortcut icon" href="<?= htmlspecialchars($base . '/' . ltrim($settings['favicon_url'], '/')) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= htmlspecialchars($base) ?>/assets/css/saas.css?v=<?= @filemtime(__DIR__ . '/assets/css/saas.css') ?>">
  <link rel="stylesheet" href="<?= htmlspecialchars($base) ?>/assets/css/editor.css?v=<?= @filemtime(__DIR__ . '/assets/css/editor.css') ?>">
  <link rel="stylesheet" href="<?= htmlspecialchars($base) ?>/assets/css/card-renderer.css?v=<?= @filemtime(__DIR__ . '/assets/css/card-renderer.css') ?>">
  <link rel="stylesheet" href="<?= htmlspecialchars($base) ?>/assets/css/template-themes.css?v=<?= @filemtime(__DIR__ . '/assets/css/template-themes.css') ?>">
</head>
<body>
  <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
  <div class="app-shell">
    <aside class="sidebar" id="sidebar" aria-label="Primary Navigation">
      <div class="sidebar-scroll" id="sidebar-body"></div>
      <div class="sidebar-footer" id="sidebar-footer"></div>
    </aside>

    <div class="main-wrap">
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Open navigation">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div style="min-width:0;">
            <nav class="breadcrumbs" id="topbar-breadcrumbs" aria-label="Breadcrumb" hidden></nav>
            <div class="topbar-title" id="topbar-title">Clients</div>
            <div class="topbar-sub" id="topbar-sub" hidden></div>
          </div>
        </div>
        <div id="topbar-actions" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"></div>
      </header>
      <main class="content-pad">
        <div class="unsaved-bar" id="unsaved-bar" role="status" aria-live="polite">
          <span>You have unsaved changes</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="unsaved-discard">Discard</button>
            <button type="button" class="btn btn-primary btn-sm" id="unsaved-save">Save Changes</button>
          </div>
        </div>
        <div id="app-content"></div>
      </main>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
    window.APP_BOOT = {
      baseUrl: <?= json_encode($base) ?>,
      csrf: <?= json_encode($_SESSION['csrf_token']) ?>,
      user: <?= json_encode($user) ?>,
      settings: <?= json_encode($settings) ?>
    };
  </script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/template-renderers.js?v=<?= @filemtime(__DIR__ . '/assets/js/template-renderers.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/rendering-engine.js?v=<?= @filemtime(__DIR__ . '/assets/js/rendering-engine.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/qr.js?v=<?= @filemtime(__DIR__ . '/assets/js/qr.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/editor.js?v=<?= @filemtime(__DIR__ . '/assets/js/editor.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/admin.js?v=<?= @filemtime(__DIR__ . '/assets/js/admin.js') ?>"></script>
</body>
</html>
