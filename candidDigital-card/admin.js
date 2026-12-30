/**
 * Universal Digital Card & Mini CRM Engine
 * Admin Console Controller:
 * 1. Analytics & Click Metrics
 * 2. Mini CRM & Lead Management (Status, WhatsApp Direct Reply, Export)
 * 3. Modular Section Switchboard (1-Click Client Feature Toggles)
 * 4. Design Themes, Profile & Services Editor
 */

document.addEventListener("DOMContentLoaded", () => {
  const store = window.CubitContentStore;
  const analytics = window.CubitAnalytics;

  // --- Auth & View Elements ---
  const adminLoginView = document.getElementById("admin-login-view");
  const adminDashboardView = document.getElementById("admin-dashboard-view");
  const adminLoginForm = document.getElementById("admin-login-form");
  const adminEmailInput = document.getElementById("admin-email-input");
  const adminPasswordInput = document.getElementById("admin-password-input");
  const loginErrorAlert = document.getElementById("login-error-alert");
  const loginErrorText = document.getElementById("login-error-text");
  const adminLoginBtn = document.getElementById("admin-login-btn");
  const adminLogoutBtn = document.getElementById("admin-logout-btn");
  const apiClient = window.CubitApi;

  // Navigation Tabs
  const adminTabBtns = document.querySelectorAll(".admin-tab-nav-btn");
  const adminPanels = {
    insights: document.getElementById("panel-insights"),
    crm: document.getElementById("panel-crm"),
    switchboard: document.getElementById("panel-switchboard"),
    content: document.getElementById("panel-content"),
  };

  // Toast
  const adminToast = document.getElementById("admin-toast");
  const adminToastText = document.getElementById("admin-toast-text");

  function showAdminToast(msg) {
    if (!adminToast) return;
    adminToastText.textContent = msg;
    adminToast.classList.add("active");
    setTimeout(() => adminToast.classList.remove("active"), 3200);
  }

  // --- Authentication Flow (server session; the browser only mirrors it) ---
  let adminAuthenticated = false;

  function isAuthenticated() {
    return adminAuthenticated;
  }

  function showLoginError(message) {
    if (loginErrorText) loginErrorText.textContent = message;
    loginErrorAlert?.removeAttribute("hidden");
  }

  function setStorageStatus(online, text) {
    const badge = document.getElementById("storage-status-badge");
    const label = document.getElementById("storage-status-text");
    if (label) label.textContent = text;
    badge?.classList.toggle("is-offline", !online);
  }

  function showView(authenticated) {
    adminAuthenticated = authenticated;
    if (!authenticated) apiClient?.setCsrfToken("");
    if (adminLoginView)
      adminLoginView.style.display = authenticated ? "none" : "flex";
    if (adminDashboardView)
      adminDashboardView.style.display = authenticated ? "flex" : "none";
  }

  async function enterDashboard() {
    showView(true);
    setStorageStatus(true, "Connected to server");
    await store?.ready;
    renderDashboard();
    store
      ?.refreshLeads()
      .then(updateCrmBadge)
      .catch(() => {});
  }

  /** Any request that comes back 401 means the server session ended. */
  function handleSessionExpired(err) {
    if (err && err.status === 401 && adminAuthenticated) {
      showView(false);
      showLoginError("Your session has ended. Please sign in again.");
      return true;
    }
    return false;
  }

  async function checkAuth() {
    if (!apiClient || !apiClient.isAvailable()) {
      showView(false);
      showLoginError(
        "The admin console needs the PHP server. Open it at http://localhost/digital_card/admin.html.",
      );
      if (adminLoginBtn) adminLoginBtn.disabled = true;
      return;
    }
    try {
      const session = await apiClient.request("action=session");
      if (session && session.authenticated) {
        apiClient.setCsrfToken(session.csrf);
        await enterDashboard();
      } else {
        showView(false);
      }
    } catch (err) {
      showView(false);
      showLoginError(err.message);
    }
  }

  adminLoginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = (adminEmailInput?.value || "").trim();
    const password = adminPasswordInput?.value || "";
    if (!email || !password) {
      showLoginError("Enter your email and password.");
      return;
    }

    loginErrorAlert?.setAttribute("hidden", "");
    if (adminLoginBtn) adminLoginBtn.disabled = true;
    try {
      const result = await apiClient.request("action=login", {
        method: "POST",
        body: { email, password },
      });
      apiClient.setCsrfToken(result.csrf);
      if (adminPasswordInput) adminPasswordInput.value = "";
      await enterDashboard();
      showAdminToast("Signed in. Welcome to the Admin & CRM Console.");
    } catch (err) {
      showLoginError(err.message);
    } finally {
      if (adminLoginBtn) adminLoginBtn.disabled = false;
    }
  });

  adminLogoutBtn?.addEventListener("click", async () => {
    adminLogoutBtn.disabled = true;
    try {
      await apiClient.request("action=logout", { method: "POST" });
    } catch (err) {
      // Even if the request fails, leave the dashboard
    } finally {
      adminLogoutBtn.disabled = false;
      showView(false);
      showAdminToast("You have been signed out.");
    }
  });

  window.addEventListener("cubit:syncError", (e) => {
    if (handleSessionExpired(e.detail)) return;
    showAdminToast(
      `Not saved to server: ${e.detail?.message || "unknown error"}`,
    );
  });

  // --- Master Tab Switching ---
  adminTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelKey = btn.getAttribute("data-admin-panel");

      adminTabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      Object.keys(adminPanels).forEach((key) => {
        if (adminPanels[key]) {
          adminPanels[key].style.display = key === panelKey ? "block" : "none";
        }
      });

      if (panelKey === "crm") renderCRM();
      if (panelKey === "switchboard") renderSwitchboard();
      if (panelKey === "content") renderCMS();
      if (panelKey === "insights") renderDashboard();
    });
  });

  // ==========================================================================
  // PANEL 1: ANALYTICS & INSIGHTS
  // ==========================================================================
  const DASHBOARD_REFRESH_MS = 30000;
  let dashboardLoading = false;

  function sumTrend(trend, field, fromDaysAgo, toDaysAgo) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return trend.reduce((total, row) => {
      const daysAgo = Math.round(
        (today - new Date(`${row.date}T00:00:00Z`)) / 86400000,
      );
      return daysAgo >= fromDaysAgo && daysAgo <= toDaysAgo
        ? total + (Number(row[field]) || 0)
        : total;
    }, 0);
  }

  function setBadge(id, text, tone) {
    const badge = document.getElementById(id);
    if (!badge) return;
    badge.hidden = !text;
    badge.textContent = text || "";
    badge.classList.toggle("is-down", tone === "down");
    badge.classList.toggle("is-neutral", tone === "neutral");
  }

  function renderKpiBadges(data) {
    const summary = data.summary || {};
    const trend = Array.isArray(data.daily_trend) ? data.daily_trend : [];

    // Week-over-week views: last 7 days (0-6) vs the 7 days before (7-13)
    const thisWeek = sumTrend(trend, "views", 0, 6);
    const lastWeek = sumTrend(trend, "views", 7, 13);
    if (lastWeek > 0) {
      const change = Math.round(((thisWeek - lastWeek) / lastWeek) * 100);
      setBadge(
        "kpi-views-trend",
        `${change >= 0 ? "+" : ""}${change}% vs last wk`,
        change < 0 ? "down" : change === 0 ? "neutral" : "up",
      );
    } else if (thisWeek > 0) {
      setBadge(
        "kpi-views-trend",
        `${thisWeek.toLocaleString()} this wk`,
        "neutral",
      );
    } else {
      setBadge("kpi-views-trend", "");
    }

    // Click-through rate: interactions per card view
    const views = summary.total_views || 0;
    const clicks = summary.total_clicks || 0;
    setBadge(
      "kpi-clicks-ctr",
      views > 0 ? `${Math.round((clicks / views) * 100)}% CTR` : "",
      "neutral",
    );
  }

  function renderDashboardStatus(state, data) {
    const statusEl = document.getElementById("dashboard-sync-status");
    if (!statusEl) return;
    const refreshBtn = document.getElementById("refresh-analytics-btn");
    refreshBtn?.classList.toggle("is-loading", state === "loading");

    // The bar only appears when something is wrong; normal state shows nothing
    const messages = {
      error: "Server unreachable. Showing figures saved in this browser.",
      local:
        "Offline mode: open via http://localhost to see shared visitor data.",
    };
    statusEl.hidden = !messages[state];
    statusEl.textContent = messages[state] || "";

    if (refreshBtn && state === "live") {
      const updated = data?.last_updated ? new Date(data.last_updated) : null;
      refreshBtn.title =
        updated && !isNaN(updated)
          ? `Last visitor activity ${updated.toLocaleString()}. Click to reload.`
          : "No visitor activity yet. Click to reload.";
    }
  }

  async function renderDashboard() {
    if (!analytics) return;
    updateCrmBadge();
    if (dashboardLoading) return;
    dashboardLoading = true;

    const refreshBtn = document.getElementById("refresh-analytics-btn");
    if (refreshBtn) refreshBtn.disabled = true;
    renderDashboardStatus("loading");

    try {
      const result = await analytics.fetchServerData();
      if (handleSessionExpired(result)) return;
      renderDashboardData(result.data);
      renderDashboardStatus(
        result.error ? "error" : result.source === "local" ? "local" : "live",
        result.data,
      );
    } finally {
      dashboardLoading = false;
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  document
    .getElementById("refresh-analytics-btn")
    ?.addEventListener("click", async () => {
      await renderDashboard();
      const statusEl = document.getElementById("dashboard-sync-status");
      if (statusEl?.hidden)
        showAdminToast("Analytics updated with the latest visitor data.");
    });

  // Keep the Analytics tab live while it is open and the browser tab is visible
  setInterval(() => {
    const insightsVisible =
      adminPanels.insights && adminPanels.insights.style.display !== "none";
    if (
      isAuthenticated() &&
      insightsVisible &&
      document.visibilityState === "visible"
    ) {
      renderDashboard();
    }
  }, DASHBOARD_REFRESH_MS);

  function renderDashboardData(data) {
    const summary = data.summary || {};
    renderKpiBadges(data);

    const metricViews = document.getElementById("metric-total-views");
    const metricClicks = document.getElementById("metric-total-clicks");
    const metricWhatsapp = document.getElementById("metric-whatsapp-chats");
    const metricVcard = document.getElementById("metric-vcard-saves");
    const metricCalls = document.getElementById("metric-direct-calls");
    const metricDirections = document.getElementById("metric-directions");

    if (metricViews)
      metricViews.textContent = (summary.total_views || 0).toLocaleString();
    if (metricClicks)
      metricClicks.textContent = (summary.total_clicks || 0).toLocaleString();
    if (metricWhatsapp)
      metricWhatsapp.textContent = (
        summary.whatsapp_inquiries || 0
      ).toLocaleString();
    if (metricVcard)
      metricVcard.textContent = (summary.vcard_downloads || 0).toLocaleString();
    if (metricCalls)
      metricCalls.textContent = (summary.direct_calls || 0).toLocaleString();
    if (metricDirections)
      metricDirections.textContent = (
        summary.direction_views || 0
      ).toLocaleString();

    engagementData = data;
    renderEngagementTable();
  }

  // --- Visitor info formatting (source / device / IP) ---
  function deviceLabel(v) {
    return (
      [v.device, v.os, v.browser]
        .filter((x) => x && x !== "Other")
        .join(" · ") || "Unknown device"
    );
  }

  function formatDateTime(iso) {
    const date = iso ? new Date(iso) : null;
    return date && !isNaN(date)
      ? date.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Unknown";
  }

  const notRecorded = `<span class="visitor-empty">Not recorded</span>`;

  /** Compact stacked cell: source, device, IP. Events recorded before visitor tracking have none. */
  function visitorCell(v) {
    if (!v || !v.source) return notRecorded;
    return `
      <div class="visitor-cell">
        <span class="visitor-source">${escapeHtml(v.source)}</span>
        <span class="visitor-device">${escapeHtml(deviceLabel(v))}</span>
        <span class="visitor-ip">${escapeHtml(v.ip || "unknown")}</span>
      </div>`;
  }

  // --- Combined engagement table: one row per element, expandable to its individual events ---
  const ENGAGEMENT_PAGE_SIZE = 15;
  const MAX_EVENTS_PER_ROW = 50;
  let engagementData = null;
  let engagementPage = 1;
  const expandedRows = new Set();

  function buildEngagementRows(data) {
    const items = data.clicks_by_item || {};
    const events = Array.isArray(data.events_log) ? data.events_log : [];

    // Older log entries have no id, so fall back to matching by item name
    const idByName = {};
    Object.keys(items).forEach((key) => {
      idByName[items[key].name] = key;
    });
    const eventsByKey = {};
    events.forEach((ev) => {
      const key =
        ev.event === "view" ? "card_view" : ev.id || idByName[ev.item];
      if (!key) return;
      (eventsByKey[key] = eventsByKey[key] || []).push(ev);
    });

    const rows = Object.keys(items).map((key) => ({
      key,
      name: items[key].name || key,
      category: items[key].category || "General",
      total: items[key].clicks || 0,
      lastVisitor: items[key].last_visitor || null,
      lastAt: items[key].last_clicked,
      events: eventsByKey[key] || [],
    }));

    const views = data.summary?.total_views || 0;
    if (views > 0) {
      const viewEvents = eventsByKey.card_view || [];
      rows.push({
        key: "card_view",
        name: "Card Visits",
        category: "Visit",
        total: views,
        lastVisitor: viewEvents[0] || null,
        lastAt: viewEvents[0]?.timestamp,
        events: viewEvents,
      });
    }
    return rows.sort((a, b) => b.total - a.total);
  }

  function engagementDetailHtml(row) {
    if (row.events.length === 0) {
      return `<p class="engagement-detail-empty">No individual events stored for this item yet. Older activity was recorded before visitor tracking.</p>`;
    }
    const shown = row.events.slice(0, MAX_EVENTS_PER_ROW);
    const isVisit = row.key === "card_view";
    return `
      <table class="engagement-detail-table">
        <thead>
          <tr><th>Time</th><th>Source</th><th>Device</th><th>IP Address</th></tr>
        </thead>
        <tbody>
          ${shown
            .map(
              (ev) => `
            <tr>
              <td class="engagement-detail-time">${escapeHtml(formatDateTime(ev.timestamp))}</td>
              <td>${ev.source ? `<span class="source-pill">${escapeHtml(ev.source)}</span>` : notRecorded}</td>
              <td>${ev.device ? escapeHtml(deviceLabel(ev)) : notRecorded}</td>
              <td>${ev.ip ? `<span class="visitor-ip">${escapeHtml(ev.ip)}</span>` : notRecorded}</td>
            </tr>`,
            )
            .join("")}
        </tbody>
      </table>
      <p class="engagement-detail-note">
        Showing ${shown.length} most recent ${isVisit ? "visits" : "clicks"} of ${row.total.toLocaleString()} total.
        The log keeps the latest 200 events across the whole card.
      </p>`;
  }

  function renderEngagementTable() {
    const tbody = document.getElementById("engagement-table-body");
    const pagination = document.getElementById("engagement-pagination");
    const totalLabel = document.getElementById("engagement-total");
    if (!tbody || !engagementData) return;

    const rows = buildEngagementRows(engagementData);
    const totalPages = Math.max(
      1,
      Math.ceil(rows.length / ENGAGEMENT_PAGE_SIZE),
    );
    engagementPage = Math.min(Math.max(engagementPage, 1), totalPages);
    if (totalLabel)
      totalLabel.textContent = `Total: ${rows.length} tracked item${rows.length === 1 ? "" : "s"}`;

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:1.5rem; color:var(--text-muted);">No visits or clicks recorded yet. Activity appears here as visitors use the public card.</td></tr>`;
      if (pagination) pagination.hidden = true;
      return;
    }

    const start = (engagementPage - 1) * ENGAGEMENT_PAGE_SIZE;
    tbody.innerHTML = rows
      .slice(start, start + ENGAGEMENT_PAGE_SIZE)
      .map((row) => {
        const expanded = expandedRows.has(row.key);
        const detailId = `engagement-detail-${row.key.replace(/[^a-z0-9_-]/gi, "")}`;
        return `
          <tr class="engagement-row${expanded ? " is-expanded" : ""}">
            <td>
              <button type="button" class="engagement-toggle" data-row-key="${escapeHtml(row.key)}"
                aria-expanded="${expanded}" aria-controls="${detailId}">
                <svg class="engagement-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
                <strong>${escapeHtml(row.name)}</strong>
              </button>
            </td>
            <td><span class="lead-service-badge">${escapeHtml(row.category)}</span></td>
            <td><strong>${row.total.toLocaleString()}</strong></td>
            <td>${visitorCell(row.lastVisitor)}</td>
            <td style="color:var(--text-muted);">${escapeHtml(formatDateTime(row.lastAt))}</td>
          </tr>
          <tr class="engagement-detail-row" id="${detailId}" ${expanded ? "" : "hidden"}>
            <td colspan="5">${expanded ? engagementDetailHtml(row) : ""}</td>
          </tr>`;
      })
      .join("");

    if (pagination) {
      pagination.hidden = totalPages <= 1;
      document.getElementById("engagement-page-label").textContent =
        `Page ${engagementPage} of ${totalPages}`;
      document.getElementById("engagement-prev-btn").disabled =
        engagementPage <= 1;
      document.getElementById("engagement-next-btn").disabled =
        engagementPage >= totalPages;
    }
  }

  // One delegated listener survives re-renders from the 30-second auto refresh
  document
    .getElementById("engagement-table-body")
    ?.addEventListener("click", (e) => {
      const toggle = e.target.closest(".engagement-toggle");
      if (!toggle) return;
      const key = toggle.getAttribute("data-row-key");
      if (expandedRows.has(key)) expandedRows.delete(key);
      else expandedRows.add(key);
      renderEngagementTable();
      document
        .querySelector(`.engagement-toggle[data-row-key="${CSS.escape(key)}"]`)
        ?.focus();
    });

  document
    .getElementById("engagement-prev-btn")
    ?.addEventListener("click", () => {
      engagementPage -= 1;
      renderEngagementTable();
    });
  document
    .getElementById("engagement-next-btn")
    ?.addEventListener("click", () => {
      engagementPage += 1;
      renderEngagementTable();
    });

  // Backup & Restore
  document.getElementById("export-json-btn")?.addEventListener("click", () => {
    if (!analytics) return;
    const data = analytics.getData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cubit_analytics_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showAdminToast("Offline JSON database backup downloaded!");
  });

  document.getElementById("restore-json-btn")?.addEventListener("click", () => {
    document.getElementById("json-file-input")?.click();
  });

  document
    .getElementById("json-file-input")
    ?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (evt) => {
        if (!analytics) return;
        const result = await analytics.restoreJSONBackup(evt.target.result);
        if (!result.success) {
          showAdminToast(
            "Restore failed: the file is not a valid analytics backup.",
          );
          return;
        }
        renderDashboard();
        showAdminToast(
          result.synced
            ? "Backup restored and saved to the server."
            : "Backup restored in this browser, but the server could not be updated.",
        );
      };
      reader.readAsText(file);
      e.target.value = "";
    });

  // ==========================================================================
  // PANEL 2: MINI CRM & LEADS INBOX CONTROLLER
  // ==========================================================================
  let currentCrmFilter = "all";
  let crmLoading = false;

  function setCrmTableMessage(message, isError) {
    const tbody = document.getElementById("crm-leads-table-body");
    if (!tbody) return;
    tbody.innerHTML = "";
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.style.cssText = `text-align:center; padding:2.5rem; color:${isError ? "#b91c1c" : "var(--text-muted)"};`;
    cell.textContent = message;
    row.appendChild(cell);
    tbody.appendChild(row);
  }

  /** Loads leads from the server, then renders. */
  async function renderCRM() {
    if (!store || crmLoading) return;
    crmLoading = true;
    if (store.getLeads().length === 0) setCrmTableMessage("Loading leads...");
    try {
      await store.refreshLeads();
      renderLeadsTable();
    } catch (err) {
      if (!handleSessionExpired(err)) {
        setCrmTableMessage(`Could not load leads: ${err.message}`, true);
      }
    } finally {
      crmLoading = false;
    }
  }

  function renderLeadsTable() {
    if (!store) return;
    const leads = store.getLeads();

    // Stats
    const total = leads.length;
    const newCount = leads.filter((l) => l.status === "new").length;
    const contactedCount = leads.filter((l) => l.status === "contacted").length;
    const convertedCount = leads.filter((l) => l.status === "converted").length;

    document.getElementById("crm-stat-total").textContent = total;
    document.getElementById("crm-stat-new").textContent = newCount;
    document.getElementById("crm-stat-contacted").textContent = contactedCount;
    document.getElementById("crm-stat-converted").textContent = convertedCount;
    updateCrmBadge();

    // Filter leads
    const filteredLeads =
      currentCrmFilter === "all"
        ? leads
        : leads.filter((l) => l.status === currentCrmFilter);

    const tbody = document.getElementById("crm-leads-table-body");
    if (!tbody) return;

    if (filteredLeads.length === 0) {
      setCrmTableMessage(
        leads.length === 0
          ? "No leads yet. Inquiries from the public card's lead form will appear here."
          : `No leads with status "${currentCrmFilter}".`,
      );
      return;
    }

    tbody.innerHTML = filteredLeads
      .map((lead) => {
        const cleanPhone = (lead.phone || "").replace(/[^0-9+]/g, "");
        const waPhone = cleanPhone.replace(/[^0-9]/g, "");
        const content = store.getContent();
        const studioName = content.profile.name || "Cubit Homes";
        const waMsg = encodeURIComponent(
          `Hi ${lead.name || "there"}, this is ${studioName}. Thank you for reaching out regarding ${lead.service || "your project"}. We would love to discuss your requirements.`,
        );
        const waLink = `https://wa.me/${waPhone}?text=${waMsg}`;
        const dateFormatted = lead.createdAt
          ? new Date(lead.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "Recently";

        return `
        <tr data-lead-id="${lead.id}">
          <td>
            <span class="lead-name-text">${escapeHtml(lead.name || "Anonymous")}</span>
            <span class="lead-date-text">${dateFormatted}</span>
            ${
              lead.visitor
                ? `<span class="lead-visitor-text">via ${escapeHtml(lead.visitor.source)} · ${escapeHtml(lead.visitor.device)}</span>`
                : `<span class="lead-visitor-text">${escapeHtml(lead.source || "")}</span>`
            }
          </td>
          <td>
            <div class="lead-contact-links">
              <a href="tel:${cleanPhone}" class="lead-link" title="Call">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                <span>${escapeHtml(lead.phone || "No phone")}</span>
              </a>
              ${
                lead.email
                  ? `
                <a href="mailto:${escapeHtml(encodeURIComponent(lead.email))}" class="lead-link" title="Email">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  <span>${escapeHtml(lead.email)}</span>
                </a>
              `
                  : ""
              }
            </div>
          </td>
          <td>
            <span class="lead-service-badge" title="${escapeHtml(lead.service || "")}">
              ${escapeHtml(lead.service || "General Inquiry")}
            </span>
          </td>
          <td>
            <p class="lead-message-text">${escapeHtml(lead.message || "No project description provided.")}</p>
          </td>
          <td>
            <select class="crm-status-select" data-id="${lead.id}">
              <option value="new" ${lead.status === "new" ? "selected" : ""}>New Lead</option>
              <option value="contacted" ${lead.status === "contacted" ? "selected" : ""}>Contacted</option>
              <option value="converted" ${lead.status === "converted" ? "selected" : ""}>Converted</option>
              <option value="archived" ${lead.status === "archived" ? "selected" : ""}>Archived</option>
            </select>
          </td>
          <td>
            <div class="crm-actions-cell">
              <button type="button" class="btn-view-lead" data-id="${lead.id}" title="View Details & Notes">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                <span>Notes</span>
              </button>
              <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn-crm-wa" title="Reply to ${escapeHtml(lead.name)} via WhatsApp">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.16 12.04 20.16C10.55 20.16 9.09 19.76 7.82 19.01L7.52 18.83L4.4 19.65L5.23 16.61L5.03 16.3C4.21 14.98 3.79 13.46 3.79 11.91C3.8 7.37 7.5 3.67 12.05 3.67ZM8.83 7.35C8.65 7.35 8.36 7.42 8.11 7.69C7.87 7.96 7.18 8.61 7.18 9.93C7.18 11.25 8.14 12.52 8.28 12.71C8.42 12.89 10.15 15.56 12.82 16.71C13.46 16.99 13.95 17.15 14.34 17.28C14.98 17.48 15.57 17.45 16.03 17.38C16.54 17.3 17.61 16.73 17.84 16.09C18.06 15.45 18.06 14.9 17.99 14.78C17.92 14.67 17.74 14.6 17.46 14.46C17.19 14.32 15.86 13.67 15.61 13.58C15.37 13.49 15.19 13.44 15.02 13.72C14.84 13.99 14.34 14.6 14.19 14.78C14.04 14.96 13.89 14.98 13.62 14.85C13.34 14.71 12.46 14.42 11.41 13.49C10.59 12.76 10.04 11.86 9.9 11.62C9.76 11.38 9.89 11.25 10.03 11.11C10.15 10.99 10.3 10.8 10.44 10.63C10.58 10.47 10.62 10.35 10.71 10.17C10.8 10 10.76 9.85 10.69 9.71C10.62 9.58 10.04 8.14 9.8 7.55C9.57 6.98 9.33 7.06 9.15 7.05C8.99 7.04 8.83 7.35 8.83 7.35Z"/>
                </svg>
                <span>WhatsApp</span>
              </a>
              <button type="button" class="btn-delete-lead" data-id="${lead.id}" title="Delete Lead">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");

    // Attach status change listeners
    tbody.querySelectorAll(".crm-status-select").forEach((select) => {
      select.addEventListener("change", async (e) => {
        const id = select.getAttribute("data-id");
        const newStatus = e.target.value;
        select.disabled = true;
        try {
          await store.updateLeadStatus(id, newStatus);
          showAdminToast(`Lead status updated to "${newStatus}".`);
        } catch (err) {
          if (!handleSessionExpired(err))
            showAdminToast(`Status not saved: ${err.message}`);
        }
        renderLeadsTable();
      });
    });

    // Attach view details & notes listener
    tbody.querySelectorAll(".btn-view-lead").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        openLeadDetailsModal(id);
      });
    });

    // Attach delete listeners
    tbody.querySelectorAll(".btn-delete-lead").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (!confirm("Delete this lead permanently? This cannot be undone."))
          return;
        btn.disabled = true;
        try {
          await store.deleteLead(id);
          showAdminToast("Lead deleted from CRM.");
        } catch (err) {
          if (!handleSessionExpired(err))
            showAdminToast(`Lead not deleted: ${err.message}`);
        }
        renderLeadsTable();
      });
    });
  }

  // --- Lead Details & Notes Modal Controller ---
  let activeModalLeadId = null;
  const crmLeadModal = document.getElementById("crm-lead-modal");
  const closeLeadModalBtn = document.getElementById("close-lead-modal");
  const modalCancelLeadBtn = document.getElementById("modal-cancel-lead-btn");
  const modalSaveLeadBtn = document.getElementById("modal-save-lead-btn");
  const modalLeadStatusBadge = document.getElementById(
    "modal-lead-status-badge",
  );
  const leadModalTitle = document.getElementById("lead-modal-title");
  const modalLeadDate = document.getElementById("modal-lead-date");
  const modalLeadPhone = document.getElementById("modal-lead-phone");
  const modalLeadEmail = document.getElementById("modal-lead-email");
  const modalLeadService = document.getElementById("modal-lead-service");
  const modalLeadMessage = document.getElementById("modal-lead-message");
  const modalLeadNotes = document.getElementById("modal-lead-notes");

  function openLeadDetailsModal(id) {
    if (!store || !crmLeadModal) return;
    const leads = store.getLeads();
    const lead = leads.find((l) => l.id === id);
    if (!lead) return;

    activeModalLeadId = lead.id;
    if (leadModalTitle)
      leadModalTitle.textContent = lead.name || "Lead Details";
    if (modalLeadStatusBadge) {
      modalLeadStatusBadge.textContent = (lead.status || "new").toUpperCase();
      modalLeadStatusBadge.className = "status-badge " + (lead.status || "new");
    }
    if (modalLeadDate) {
      modalLeadDate.textContent = lead.createdAt
        ? "Received: " +
          new Date(lead.createdAt).toLocaleString("en-IN", {
            dateStyle: "full",
            timeStyle: "short",
          })
        : "Recently";
    }
    if (modalLeadPhone)
      modalLeadPhone.textContent = lead.phone || "None provided";
    if (modalLeadEmail)
      modalLeadEmail.textContent = lead.email || "None provided";
    if (modalLeadService)
      modalLeadService.textContent = lead.service || "General Inquiry";
    const visitor = lead.visitor || null;
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setText(
      "modal-lead-source",
      visitor
        ? `${visitor.source} (${lead.source})`
        : lead.source || "Not recorded",
    );
    setText(
      "modal-lead-device",
      visitor ? deviceLabel(visitor) : "Not recorded",
    );
    setText("modal-lead-ip", visitor ? visitor.ip : "Not recorded");
    if (modalLeadMessage)
      modalLeadMessage.textContent =
        lead.message || "No project description provided.";
    if (modalLeadNotes) modalLeadNotes.value = lead.notes || "";

    crmLeadModal.removeAttribute("hidden");
  }

  function closeLeadDetailsModal() {
    if (crmLeadModal) crmLeadModal.setAttribute("hidden", "");
    activeModalLeadId = null;
  }

  closeLeadModalBtn?.addEventListener("click", closeLeadDetailsModal);
  modalCancelLeadBtn?.addEventListener("click", closeLeadDetailsModal);

  modalSaveLeadBtn?.addEventListener("click", async () => {
    if (!activeModalLeadId || !store) return;
    const notes = (modalLeadNotes?.value || "").trim();
    modalSaveLeadBtn.disabled = true;
    try {
      await store.updateLeadNotes(activeModalLeadId, notes);
      closeLeadDetailsModal();
      showAdminToast("CRM notes saved.");
      renderLeadsTable();
    } catch (err) {
      if (!handleSessionExpired(err))
        showAdminToast(`Notes not saved: ${err.message}`);
    } finally {
      modalSaveLeadBtn.disabled = false;
    }
  });

  // --- Manual Lead Addition Modal Controller ---
  const crmManualLeadModal = document.getElementById("crm-manual-lead-modal");
  const openAddLeadModalBtn = document.getElementById(
    "open-add-lead-modal-btn",
  );
  const closeManualLeadModalBtn = document.getElementById(
    "close-manual-lead-modal",
  );
  const cancelManualLeadBtn = document.getElementById("cancel-manual-lead-btn");
  const manualLeadForm = document.getElementById("manual-lead-form");
  const manualLeadName = document.getElementById("manual-lead-name");
  const manualLeadPhone = document.getElementById("manual-lead-phone");
  const manualLeadEmail = document.getElementById("manual-lead-email");
  const manualLeadService = document.getElementById("manual-lead-service");
  const manualLeadMessage = document.getElementById("manual-lead-message");

  function openManualLeadModal() {
    if (manualLeadForm) manualLeadForm.reset();
    if (crmManualLeadModal) crmManualLeadModal.removeAttribute("hidden");
    manualLeadName?.focus();
  }

  function closeManualLeadModal() {
    if (crmManualLeadModal) crmManualLeadModal.setAttribute("hidden", "");
  }

  openAddLeadModalBtn?.addEventListener("click", openManualLeadModal);
  closeManualLeadModalBtn?.addEventListener("click", closeManualLeadModal);
  cancelManualLeadBtn?.addEventListener("click", closeManualLeadModal);

  const submitManualLeadBtn = document.getElementById("submit-manual-lead-btn");

  manualLeadForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = (manualLeadName?.value || "").trim();
    const phone = (manualLeadPhone?.value || "").trim();
    if (!name || !phone) {
      showAdminToast("Enter the client name and phone number.");
      (name ? manualLeadPhone : manualLeadName)?.focus();
      return;
    }

    if (submitManualLeadBtn) submitManualLeadBtn.disabled = true;
    try {
      await store.addLead({
        name,
        phone,
        email: (manualLeadEmail?.value || "").trim(),
        service: (manualLeadService?.value || "").trim() || "General Inquiry",
        message: (manualLeadMessage?.value || "").trim(),
      });
      closeManualLeadModal();
      showAdminToast(`Lead "${name}" added to CRM.`);
      renderLeadsTable();
    } catch (err) {
      if (!handleSessionExpired(err))
        showAdminToast(`Lead not saved: ${err.message}`);
    } finally {
      if (submitManualLeadBtn) submitManualLeadBtn.disabled = false;
    }
  });

  function updateCrmBadge() {
    if (!store) return;
    const leads = store.getLeads();
    const newCount = leads.filter((l) => l.status === "new").length;
    const badge = document.getElementById("crm-total-badge");
    if (badge) {
      badge.textContent = newCount;
      badge.style.display = newCount > 0 ? "inline-block" : "none";
    }
  }

  // Filter Buttons
  document.querySelectorAll(".crm-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".crm-filter-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentCrmFilter = btn.getAttribute("data-crm-filter");
      renderLeadsTable();
    });
  });

  document
    .getElementById("export-leads-csv-btn")
    ?.addEventListener("click", () => {
      store.exportLeadsCSV();
      showAdminToast("Exported CRM leads to CSV file.");
    });

  document
    .getElementById("export-leads-json-btn")
    ?.addEventListener("click", () => {
      store.exportLeadsJSON();
      showAdminToast("Exported CRM leads to JSON file.");
    });

  // ==========================================================================
  // PANEL 3: MODULAR SECTION SWITCHBOARD CONTROLLER
  // ==========================================================================
  const switchboardDefinitions = [
    {
      key: "header",
      title: "Header & Profile",
      desc: "Top cover, avatar logo, verified badge, brand headline, and subtitle.",
    },
    {
      key: "actions",
      title: "Quick Action Pills",
      desc: "Save to Contacts (vCard) and direct Contact hero buttons.",
    },
    {
      key: "whatsapp_float",
      title: "Floating WhatsApp Widget",
      desc: "Floating pill on bottom-right for instant 1-tap WhatsApp project chat.",
    },
    {
      key: "services",
      title: "Services & Products Showcase",
      desc: "Grid of specialized services with pricing badges, descriptions, and thumbnails.",
    },
    {
      key: "projects",
      title: "Portfolio & Projects",
      desc: "Featured residential & commercial projects with modal inspector specs.",
    },
    {
      key: "about",
      title: "Studio Story & Philosophy",
      desc: "Detailed studio narrative, philosophy quote banner, and workshop credentials.",
    },
    {
      key: "hours",
      title: "Studio Business Hours",
      desc: 'Weekly operating hours table with pulsing "Open Today" badge.',
    },
    {
      key: "testimonials",
      title: "Client Reviews & Social Proof",
      desc: "5-star testimonial cards with client quotes and locations.",
    },
    {
      key: "lead_form",
      title: "Lead Capture Form (CRM)",
      desc: "Interactive inquiry form on the public card that feeds leads into the CRM table.",
    },
    {
      key: "appointment",
      title: "Appointment Booking Section",
      desc: "Quick appointment scheduling banner with direct link to Calendly or consultation slot.",
    },
    {
      key: "map",
      title: "Studio Location & Directions",
      desc: "Physical address block with direct Google Maps route navigation button.",
    },
    {
      key: "bottom_dock",
      title: "Fixed Bottom Navigation Dock",
      desc: "Dock navigation bar at the bottom for quick screen switching on mobile & desktop.",
    },
  ];

  function renderSwitchboard() {
    if (!store) return;
    const content = store.getContent();
    const sections = content.sections || {};
    const container = document.getElementById("switchboard-cards-container");
    if (!container) return;

    container.innerHTML = switchboardDefinitions
      .map((def) => {
        const isEnabled = sections[def.key] !== false;
        return `
        <div class="switchboard-card">
          <div class="switchboard-card-top">
            <div class="switchboard-card-info">
              <div>
                <h3 class="switchboard-card-title">${escapeHtml(def.title)}</h3>
                <p class="switchboard-card-desc">${escapeHtml(def.desc)}</p>
              </div>
            </div>
            <label class="toggle-switch" aria-label="Toggle ${escapeHtml(def.title)}">
              <input type="checkbox" class="switchboard-toggle-input" data-section-key="${def.key}" ${isEnabled ? "checked" : ""}>
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="switchboard-card-footer">
            <span class="switchboard-status-tag ${isEnabled ? "active" : "inactive"}">
              ${isEnabled ? "Enabled on Card" : "Hidden from Card"}
            </span>
            <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">Key: ${def.key}</span>
          </div>
        </div>
      `;
      })
      .join("");

    // Attach toggle change handlers
    container.querySelectorAll(".switchboard-toggle-input").forEach((input) => {
      input.addEventListener("change", async (e) => {
        const key = input.getAttribute("data-section-key");
        const checked = e.target.checked;
        input.disabled = true;
        const result = await store.setSectionEnabled(key, checked);
        if (result.success) {
          showAdminToast(
            `Section "${key}" is now ${checked ? "shown" : "hidden"} on the live card.`,
          );
        }
        renderSwitchboard();
      });
    });
  }

  // Switchboard Presets
  document
    .getElementById("switchboard-enable-all-btn")
    ?.addEventListener("click", async () => {
      const changes = {};
      switchboardDefinitions.forEach((d) => {
        changes[d.key] = true;
      });
      const result = await store.setSectionsEnabled(changes);
      if (result.success)
        showAdminToast("All sections enabled on the public card.");
      renderSwitchboard();
    });

  document
    .getElementById("switchboard-disable-optional-btn")
    ?.addEventListener("click", async () => {
      // Minimal Profile Mode: Keep header, actions, whatsapp, and contact form; disable heavy sections
      const minimalKeys = [
        "header",
        "actions",
        "whatsapp_float",
        "lead_form",
        "bottom_dock",
      ];
      const changes = {};
      switchboardDefinitions.forEach((d) => {
        changes[d.key] = minimalKeys.includes(d.key);
      });
      const result = await store.setSectionsEnabled(changes);
      if (result.success)
        showAdminToast("Minimal card profile preset activated.");
      renderSwitchboard();
    });

  // ==========================================================================
  // PANEL 4: THEMES, PROFILE & SERVICES CMS
  // ==========================================================================
  const cmsCustomColor = document.getElementById("cms-custom-color");
  const cmsCustomColorHex = document.getElementById("cms-custom-color-hex");

  const cmsName = document.getElementById("cms-name");
  const cmsDesignation = document.getElementById("cms-designation");
  const cmsTagline = document.getElementById("cms-tagline");
  const cmsLocation = document.getElementById("cms-location");
  const cmsBio = document.getElementById("cms-bio");

  const cmsWhatsapp = document.getElementById("cms-whatsapp");
  const cmsWhatsappMsg = document.getElementById("cms-whatsapp-msg");
  const cmsPhone = document.getElementById("cms-phone");
  const cmsPhoneDisplay = document.getElementById("cms-phone-display");
  const cmsEmail = document.getElementById("cms-email");
  const cmsWebsite = document.getElementById("cms-website");
  const cmsInstagram = document.getElementById("cms-instagram");
  const cmsLinkedin = document.getElementById("cms-linkedin");
  const cmsYoutube = document.getElementById("cms-youtube");
  const cmsAppointmentUrl = document.getElementById("cms-appointment-url");

  const cmsServicesContainer = document.getElementById(
    "cms-services-container",
  );
  const cmsAddServiceBtn = document.getElementById("cms-add-service-btn");
  const cmsSaveBtn = document.getElementById("cms-save-btn");
  const cmsResetBtn = document.getElementById("cms-reset-btn");

  let localServices = [];

  // Color picker sync
  cmsCustomColor?.addEventListener("input", (e) => {
    if (cmsCustomColorHex) cmsCustomColorHex.value = e.target.value;
  });

  cmsCustomColorHex?.addEventListener("input", (e) => {
    const val = (e.target.value || "").trim();
    if (cmsCustomColor && /^#[0-9a-fA-F]{6}$/.test(val)) {
      cmsCustomColor.value = val;
    }
  });

  function renderCMS() {
    if (!store) return;
    const content = store.getContent();

    // Theme Preset Cards
    const activePreset = content.theme?.preset || "terracotta";
    document.querySelectorAll(".theme-preset-card").forEach((card) => {
      const preset = card.getAttribute("data-preset");
      card.classList.toggle("active", preset === activePreset);
    });

    // Custom Primary Color
    const customCol = content.theme?.customColor || "#bd6b43";
    if (cmsCustomColor) cmsCustomColor.value = customCol;
    if (cmsCustomColorHex) cmsCustomColorHex.value = customCol;

    // Profile Fields
    if (cmsName) cmsName.value = content.profile.name || "";
    if (cmsDesignation)
      cmsDesignation.value = content.profile.designation || "";
    if (cmsTagline) cmsTagline.value = content.profile.tagline || "";
    if (cmsLocation) cmsLocation.value = content.profile.location || "";
    if (cmsBio) cmsBio.value = content.profile.bio || "";
    const steps = Array.isArray(content.profile.process)
      ? content.profile.process
      : [];
    [1, 2, 3].forEach((n) => {
      const title = document.getElementById(`cms-process-title-${n}`);
      const caption = document.getElementById(`cms-process-caption-${n}`);
      if (title) title.value = steps[n - 1]?.title || "";
      if (caption) caption.value = steps[n - 1]?.caption || "";
    });
    if (cmsAppointmentUrl)
      cmsAppointmentUrl.value = content.profile.appointmentUrl || "";

    // Contact Fields
    if (cmsWhatsapp) cmsWhatsapp.value = content.social.whatsapp || "";
    if (cmsWhatsappMsg)
      cmsWhatsappMsg.value = content.social.whatsappMessage || "";
    if (cmsPhone) cmsPhone.value = content.social.phone || "";
    if (cmsPhoneDisplay)
      cmsPhoneDisplay.value = content.social.phoneDisplay || "";
    if (cmsEmail) cmsEmail.value = content.social.email || "";
    if (cmsWebsite) cmsWebsite.value = content.social.website || "";
    if (cmsInstagram) cmsInstagram.value = content.social.instagram || "";
    if (cmsLinkedin) cmsLinkedin.value = content.social.linkedin || "";
    if (cmsYoutube) cmsYoutube.value = content.social.youtube || "";

    // Services
    localServices = JSON.parse(JSON.stringify(content.services || []));
    renderServicesCMS();
  }

  // Theme Preset Card Click
  document.querySelectorAll(".theme-preset-card").forEach((card) => {
    card.addEventListener("click", () => {
      const preset = card.getAttribute("data-preset");
      const content = store.getContent();
      content.theme = content.theme || {};
      content.theme.preset = preset;
      // A preset brings its own accent; clear any custom colour so it isn't overridden
      content.theme.customColor = "";
      store.saveContent(content);
      document
        .querySelectorAll(".theme-preset-card")
        .forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      showAdminToast(
        `Theme changed to "${preset.toUpperCase()}". Public card updated!`,
      );
    });
  });

  function renderServicesCMS() {
    if (!cmsServicesContainer) return;
    cmsServicesContainer.innerHTML = "";

    if (localServices.length === 0) {
      cmsServicesContainer.innerHTML = `<div style="padding:1.5rem; text-align:center; color:var(--text-muted);">No services added yet. Use "Add New Service" above to create one.</div>`;
      return;
    }

    localServices.forEach((service, index) => {
      const card = document.createElement("div");
      card.className = "cms-service-card";
      card.innerHTML = `
        <div class="cms-service-top-row">
          <div style="display:flex; align-items:center; gap:0.65rem;">
            <span class="cms-service-badge-pill">${escapeHtml(service.badge || "Service")}</span>
            <strong style="font-size:0.875rem;">${escapeHtml(service.title || "Untitled Service")}</strong>
          </div>
          <button type="button" class="btn-remove-service" data-service-idx="${index}">Delete</button>
        </div>

        <div class="cms-service-grid">
          <div class="cms-field">
            <label class="cms-label">Service Title</label>
            <input type="text" class="cms-input service-input-title" value="${escapeHtml(service.title || "")}" placeholder="Service Title">
          </div>
          <div class="cms-field">
            <label class="cms-label">Pricing / Estimate Hook</label>
            <input type="text" class="cms-input service-input-price" value="${escapeHtml(service.price || "")}" placeholder="e.g. From ₹1,200 / sq.ft">
          </div>
          <div class="cms-field">
            <label class="cms-label">Category Badge</label>
            <input type="text" class="cms-input service-input-badge" value="${escapeHtml(service.badge || "")}" placeholder="e.g. Residential">
          </div>
          <div class="cms-field">
            <label class="cms-label">Photo Path / URL</label>
            <input type="text" class="cms-input service-input-image" value="${escapeHtml(service.image || "")}" placeholder="photos/home-1.jpg">
          </div>
        </div>

        <div class="cms-field">
          <label class="cms-label">Full Description</label>
          <textarea class="cms-textarea service-input-desc" rows="2" placeholder="Full service description...">${escapeHtml(service.desc || "")}</textarea>
        </div>
      `;

      card
        .querySelector(".service-input-title")
        ?.addEventListener("input", (e) => {
          service.title = e.target.value;
        });
      card
        .querySelector(".service-input-price")
        ?.addEventListener("input", (e) => {
          service.price = e.target.value;
        });
      card
        .querySelector(".service-input-badge")
        ?.addEventListener("input", (e) => {
          service.badge = e.target.value;
        });
      card
        .querySelector(".service-input-image")
        ?.addEventListener("input", (e) => {
          service.image = e.target.value;
        });
      card
        .querySelector(".service-input-desc")
        ?.addEventListener("input", (e) => {
          service.desc = e.target.value;
        });

      card
        .querySelector(".btn-remove-service")
        ?.addEventListener("click", () => {
          localServices.splice(index, 1);
          renderServicesCMS();
        });

      cmsServicesContainer.appendChild(card);
    });
  }

  cmsAddServiceBtn?.addEventListener("click", () => {
    const nextNum = (localServices.length + 1).toString().padStart(2, "0");
    localServices.push({
      id: "custom-" + Date.now(),
      num: nextNum,
      title: "New Service",
      shortDesc: "Custom service overview",
      desc: "Detailed description of the new service.",
      price: "Custom Estimate",
      badge: "Bespoke",
      image: "photos/home-1.jpg",
    });
    renderServicesCMS();
  });

  // Empty input = cleared value (so links can be removed); a missing input keeps the saved value
  function fieldValue(el, saved) {
    return el ? el.value.trim() : saved;
  }

  cmsSaveBtn?.addEventListener("click", async () => {
    if (!store) return;
    const current = store.getContent();
    if (!fieldValue(cmsName, current.profile.name)) {
      showAdminToast("Studio / Brand Name is required.");
      cmsName?.focus();
      return;
    }

    const chosenColor =
      cmsCustomColor?.value ||
      cmsCustomColorHex?.value ||
      current.theme?.customColor ||
      "#bd6b43";

    const updatedData = {
      ...current,
      theme: {
        ...(current.theme || {}),
        customColor: chosenColor,
      },
      profile: {
        ...current.profile,
        name: fieldValue(cmsName, current.profile.name),
        designation: fieldValue(cmsDesignation, current.profile.designation),
        tagline: fieldValue(cmsTagline, current.profile.tagline),
        location: fieldValue(cmsLocation, current.profile.location),
        bio: fieldValue(cmsBio, current.profile.bio),
        process: [1, 2, 3]
          .map((n) => ({
            title: (
              document.getElementById(`cms-process-title-${n}`)?.value || ""
            ).trim(),
            caption: (
              document.getElementById(`cms-process-caption-${n}`)?.value || ""
            ).trim(),
          }))
          .filter((step) => step.title),
        appointmentUrl: fieldValue(
          cmsAppointmentUrl,
          current.profile.appointmentUrl,
        ),
      },
      social: {
        ...current.social,
        whatsapp: fieldValue(cmsWhatsapp, current.social.whatsapp),
        whatsappMessage: fieldValue(
          cmsWhatsappMsg,
          current.social.whatsappMessage,
        ),
        phone: fieldValue(cmsPhone, current.social.phone),
        phoneDisplay: fieldValue(cmsPhoneDisplay, current.social.phoneDisplay),
        email: fieldValue(cmsEmail, current.social.email),
        website: fieldValue(cmsWebsite, current.social.website),
        instagram: fieldValue(cmsInstagram, current.social.instagram),
        linkedin: fieldValue(cmsLinkedin, current.social.linkedin),
        youtube: fieldValue(cmsYoutube, current.social.youtube),
      },
      services: localServices,
    };

    cmsSaveBtn.disabled = true;
    try {
      const result = await store.saveContent(updatedData);
      if (result.success)
        showAdminToast("Changes saved and published to the live card.");
      // Failures are reported by the cubit:syncError listener
    } finally {
      cmsSaveBtn.disabled = false;
    }
  });

  cmsResetBtn?.addEventListener("click", async () => {
    if (
      !confirm(
        "Reset all content to the original baseline? Your customized changes will be replaced on the live card.",
      )
    ) {
      return;
    }
    cmsResetBtn.disabled = true;
    try {
      const result = await store.resetContent();
      renderCMS();
      if (result.success)
        showAdminToast("Content reset to baseline and published.");
    } finally {
      cmsResetBtn.disabled = false;
    }
  });

  function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(
      /[&<>'"]/g,
      (tag) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[tag] || tag,
    );
  }

  // Initial Auth & Render Check
  checkAuth();
});
