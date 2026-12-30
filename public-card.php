<?php
declare(strict_types=1);

require_once __DIR__ . '/database/seed.php';

$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$slug = trim((string)($_GET['slug'] ?? ''));
$baseUrl = app_base_url();

$stmt = $pdo->prepare("SELECT id, client_id, name, slug, status, published_json, settings_json FROM digital_cards WHERE slug = ? AND status = 'published' LIMIT 1");
$stmt->execute([$slug]);
$card = $stmt->fetch();

if (!$card || empty($card['published_json'])) {
    http_response_code(404);
    ?><!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Digital Card Not Found</title>
      <link rel="shortcut icon" href="<?= htmlspecialchars($baseUrl) ?>/favicon.ico">
      <style>
        body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#F8FAFC;color:#0F172A;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;}
        .box{max-width:420px;background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:32px;text-align:center;}
        h1{margin:0 0 8px;font-size:22px;} p{margin:0;color:#64748B;font-size:14px;}
      </style>
    </head>
    <body>
      <div class="box">
        <h1>Card Not Available</h1>
        <p>This digital business card is either unpublished or the URL is incorrect.</p>
      </div>
    </body>
    </html><?php
    exit;
}

$config = json_decode($card['published_json'], true);
$meta = $config['meta'] ?? [];
$title = $meta['title'] ?? $card['name'];
$desc = $meta['description'] ?? '';
$faviconIco = $meta['faviconIco'] ?? 'favicon.ico';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title><?= htmlspecialchars($title) ?></title>
  <?php if ($desc !== ''): ?>
  <meta name="description" content="<?= htmlspecialchars($desc) ?>">
  <?php endif; ?>
  <?php if (!empty($meta['themeColorLight'])): ?>
  <meta name="theme-color" content="<?= htmlspecialchars($meta['themeColorLight']) ?>">
  <?php endif; ?>
  <link rel="shortcut icon" href="<?= htmlspecialchars($baseUrl . '/' . ltrim($faviconIco, '/')) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= htmlspecialchars($baseUrl) ?>/assets/css/card-renderer.css?v=<?= @filemtime(__DIR__ . '/assets/css/card-renderer.css') ?>">
  <link rel="stylesheet" href="<?= htmlspecialchars($baseUrl) ?>/assets/css/template-themes.css?v=<?= @filemtime(__DIR__ . '/assets/css/template-themes.css') ?>">
  <style>
    html, body { margin: 0; padding: 0; height: 100%; overflow: hidden; background: <?= htmlspecialchars($config['theme']['backgroundColor'] ?? '#F8FAFC') ?>; }
    #public-card-mount { height: 100dvh; width: 100%; }
  </style>
</head>
<body>
  <div id="public-card-mount"></div>
  <script>
    if (window.innerWidth >= 480) document.getElementById("public-card-mount").classList.add("is-desktop");
  </script>
  <script src="<?= htmlspecialchars($baseUrl) ?>/assets/js/template-renderers.js?v=<?= @filemtime(__DIR__ . '/assets/js/template-renderers.js') ?>"></script>
  <script src="<?= htmlspecialchars($baseUrl) ?>/assets/js/rendering-engine.js?v=<?= @filemtime(__DIR__ . '/assets/js/rendering-engine.js') ?>"></script>
  <script>
    (function () {
      const BASE = <?= json_encode($baseUrl) ?>;
      const CARD_ID = <?= (int)$card['id'] ?>;
      const CONFIG = <?= json_encode($config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;

      const sessKey = "dct_visitor_session";
      let sessionId = sessionStorage.getItem(sessKey);
      if (!sessionId) {
        sessionId = "vis_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem(sessKey, sessionId);
      }

      const isMobile = window.innerWidth <= 768;
      const params = new URLSearchParams(window.location.search);
      const source = params.get("qr") ? "qr" : (params.get("utm_source") || "direct");

      function track(payload) {
        fetch(BASE + "/api/public.php?action=track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            card_id: CARD_ID,
            visitor_session_id: sessionId,
            device: isMobile ? "mobile" : "desktop",
            browser: navigator.userAgent.slice(0, 75),
            referrer: document.referrer || "",
            source,
            ...payload
          }),
          keepalive: true
        }).catch(() => {});
      }

      track({ event_type: params.get("qr") ? "qr_visit" : "card_view", element_label: CONFIG.meta?.title || "Digital Card" });

      let lastFormState = null;
      let abandonTimer = null;

      window.addEventListener("beforeunload", () => {
        if (lastFormState && lastFormState.status === "started") {
          navigator.sendBeacon(BASE + "/api/public.php?action=form_session", JSON.stringify({
            card_id: CARD_ID,
            visitor_session_id: sessionId,
            ...lastFormState,
            status: "abandoned"
          }));
        }
      });

      CardRenderer.render(document.getElementById("public-card-mount"), CONFIG, {
        baseUrl: BASE,
        isEditor: false,
        viewport: isMobile ? "mobile" : "desktop",
        onTrack: track,
        onFormActivity(info) {
          lastFormState = info;
          clearTimeout(abandonTimer);
          abandonTimer = setTimeout(() => {
            if (lastFormState && lastFormState.status === "started") {
              fetch(BASE + "/api/public.php?action=form_session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ card_id: CARD_ID, visitor_session_id: sessionId, ...lastFormState, status: "abandoned" })
              }).catch(() => {});
            }
          }, 45000);
        },
        async onFormSubmit(data) {
          const res = await fetch(BASE + "/api/public.php?action=submit_lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ card_id: CARD_ID, visitor_session_id: sessionId, source, ...data })
          });
          const json = await res.json();
          if (json.ok) {
            lastFormState = null;
            clearTimeout(abandonTimer);
            track({ event_type: "form_submit", element_label: data.form_id || "Enquiry Form" });
          }
          return !!json.ok;
        }
      });
    })();
  </script>
</body>
</html>
