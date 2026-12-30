<?php
declare(strict_types=1);

require_once __DIR__ . '/database/seed.php';

start_app_session();
$pdo = get_pdo();
ensure_database_schema($pdo);
ensure_seeded($pdo);

$base = app_base_url();
$user = current_user();
if ($user) {
    header('Location: ' . $base . ($user['role'] === 'admin' ? '/admin.php' : '/client.php'));
    exit;
}
$settings = get_platform_settings($pdo);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign In | <?= htmlspecialchars($settings['platform_name']) ?></title>
  <link rel="shortcut icon" href="<?= htmlspecialchars($base . '/' . ltrim($settings['favicon_url'], '/')) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= htmlspecialchars($base) ?>/assets/css/saas.css">
  <style>
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(circle at top right, #D7F1E5 0%, #F6F8FA 48%);
    }
    .login-box {
      width: 100%;
      max-width: 410px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 32px 28px;
      box-shadow: var(--shadow-lg);
    }
    .login-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 22px;
    }
    .login-brand img {
      width: 44px;
      height: 44px;
      border-radius: 11px;
      object-fit: cover;
    }
    .login-err {
      background: var(--danger-soft);
      color: var(--danger);
      border: 1px solid #FECACA;
      border-radius: 8px;
      padding: 9px 12px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 14px;
      display: none;
    }
  </style>
</head>
<body class="login-page">
  <div class="login-box">
    <div class="login-brand">
      <img src="<?= htmlspecialchars($base . '/' . ltrim($settings['logo_url'], '/')) ?>" alt="<?= htmlspecialchars($settings['platform_name']) ?>">
      <div>
        <h1 style="font-size:19px;font-weight:800;"><?= htmlspecialchars($settings['platform_name']) ?></h1>
        <span style="font-size:12px;color:var(--muted);"><?= htmlspecialchars($settings['platform_tagline']) ?></span>
      </div>
    </div>

    <div class="login-err" id="login-err"></div>

    <form id="login-form">
      <div class="field">
        <label for="email">Email Address</label>
        <input class="input" id="email" type="email" required placeholder="admin@gmail.com" autocomplete="email">
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input class="input" id="password" type="password" required placeholder="Enter your password" autocomplete="current-password">
      </div>
      <button type="submit" class="btn btn-primary" style="width:100%;padding:11px;margin-top:6px;" id="login-btn">Sign In</button>
    </form>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);font-size:12px;color:var(--muted);display:flex;justify-content:space-between;">
      <span>Admin: <code class="mono">admin@gmail.com</code></span>
      <span>Client: <code class="mono">client@stelanore.com</code></span>
    </div>
  </div>

  <script>
    const BASE = <?= json_encode($base) ?>;
    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = document.getElementById("login-err");
      const btn = document.getElementById("login-btn");
      err.style.display = "none";
      btn.disabled = true;
      btn.textContent = "Signing in...";
      try {
        const res = await fetch(BASE + "/api/auth.php?action=login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value
          })
        });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || "Sign in failed");
        window.location.href = BASE + (json.user.role === "admin" ? "/admin.php" : "/client.php");
      } catch (ex) {
        err.textContent = ex.message;
        err.style.display = "block";
        btn.disabled = false;
        btn.textContent = "Sign In";
      }
    });
  </script>
</body>
</html>
