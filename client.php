<?php
declare(strict_types=1);

require_once __DIR__ . '/database/seed.php';

start_app_session();
$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$base = app_base_url();
$user = current_user();
if (!$user || $user['role'] !== 'client') {
    header('Location: ' . $base . '/login');
    exit;
}

$stmt = $pdo->prepare('SELECT c.* FROM clients c INNER JOIN client_users cu ON cu.client_id = c.id WHERE cu.user_id = ? LIMIT 1');
$stmt->execute([(int)$user['id']]);
$client = $stmt->fetch();
if (!$client) {
    die('No client workspace assigned to this account.');
}
$settings = get_platform_settings($pdo);
$perms = get_client_permissions($pdo, (int)$client['id']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Client Portal | <?= htmlspecialchars($client['name']) ?></title>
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
    <aside class="sidebar" id="sidebar" aria-label="Client Portal Navigation">
      <div class="sidebar-scroll">
        <div class="brand-row" style="justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <img class="brand-logo" src="<?= htmlspecialchars($base . '/' . ltrim($client['logo_url'] ?: $settings['logo_url'], '/')) ?>" alt="Logo" style="object-fit:contain;background:#fff;padding:2px;">
            <div class="brand-text" style="min-width:0;">
              <div class="brand-name" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><?= htmlspecialchars($client['name']) ?></div>
              <div class="brand-sub" style="display:flex;align-items:center;gap:6px;">
                <span>Client Portal</span>
                <span style="width:6px;height:6px;border-radius:50%;background:#16A34A;display:inline-block;"></span>
              </div>
            </div>
          </div>
          <button type="button" class="rail-toggle-btn" id="cp-rail-btn" title="Collapse sidebar" aria-label="Collapse sidebar">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
          </button>
        </div>
        <div class="sb-group-label">Portal</div>
        <nav class="nav-list" aria-label="Client Navigation">
          <button type="button" class="nav-item active" data-cnav="overview" data-tooltip="Dashboard">
            <span class="nav-item-left">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
              <span class="nav-label">Dashboard</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-cnav="design" data-tooltip="My Digital Card">
            <span class="nav-item-left">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              <span class="nav-label">My Digital Card</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-cnav="preview" data-tooltip="Preview &amp; Share">
            <span class="nav-item-left">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span class="nav-label">Preview &amp; Share</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-cnav="leads" data-tooltip="Leads &amp; Submissions">
            <span class="nav-item-left">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <span class="nav-label">Leads &amp; Submissions</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-cnav="account" data-tooltip="Account Settings">
            <span class="nav-item-left">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              <span class="nav-label">Account Settings</span>
            </span>
          </button>
        </nav>
      </div>

      <div class="sidebar-footer">
        <div class="user-chip">
          <div class="user-avatar"><?= htmlspecialchars(strtoupper(substr((string)$user['name'], 0, 1)) ?: 'C') ?></div>
          <div class="user-meta" style="min-width:0;flex:1;">
            <div style="font-size:12.5px;font-weight:700;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><?= htmlspecialchars($user['name']) ?></div>
            <div style="font-size:11px;color:var(--sidebar-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><?= htmlspecialchars($user['email']) ?></div>
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="logout-btn" data-tooltip="Sign Out" title="Sign Out" style="width:100%;background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.12);color:#E2E8F0;">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span class="nav-label">Sign Out</span>
        </button>
      </div>
    </aside>

    <div class="main-wrap">
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Open navigation">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div style="min-width:0;">
            <div class="topbar-title" id="topbar-title">Dashboard</div>
            <div class="topbar-sub" id="topbar-sub" hidden></div>
          </div>
        </div>
        <div id="topbar-actions" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"></div>
      </header>
      <main class="content-pad" id="client-content"></main>
    </div>
  </div>

  <div class="toast" id="toast"></div>

  <script>
    window.CLIENT_BOOT = {
      baseUrl: <?= json_encode($base) ?>,
      csrf: <?= json_encode($_SESSION['csrf_token']) ?>,
      user: <?= json_encode($user) ?>,
      client: <?= json_encode($client) ?>,
      permissions: <?= json_encode($perms) ?>
    };
  </script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/template-renderers.js?v=<?= @filemtime(__DIR__ . '/assets/js/template-renderers.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/rendering-engine.js?v=<?= @filemtime(__DIR__ . '/assets/js/rendering-engine.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/qr.js?v=<?= @filemtime(__DIR__ . '/assets/js/qr.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/editor.js?v=<?= @filemtime(__DIR__ . '/assets/js/editor.js') ?>"></script>
  <script src="<?= htmlspecialchars($base) ?>/assets/js/client.js?v=<?= @filemtime(__DIR__ . '/assets/js/client.js') ?>"></script>
</body>
</html>
