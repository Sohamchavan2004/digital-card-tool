/**
 * Stelanore Stela Care - Admin Console Controller
 * 1. Analytics & Telemetry Engine
 * 2. Mini CRM & Lead Management (Status, WhatsApp Direct Link, CSV Export)
 * 3. Modular Section Switchboard
 * 4. Brand & Executive Leadership CMS Editor
 */

document.addEventListener("DOMContentLoaded", async () => {
  const store = window.StelanoreContentStore;
  const analytics = window.StelanoreAnalytics;
  const apiClient = window.StelanoreApi;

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

  // Navigation Panels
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

  function showToast(msg) {
    if (!adminToast) return;
    adminToastText.textContent = msg;
    adminToast.classList.add("active");
    setTimeout(() => adminToast.classList.remove("active"), 3200);
  }

  // --- Authentication Flow ---
  let isAuthenticated = false;

  function showLoginError(msg) {
    if (loginErrorText) loginErrorText.textContent = msg;
    if (loginErrorAlert) {
      loginErrorAlert.removeAttribute("hidden");
      loginErrorAlert.style.display = "flex";
    }
  }

  function hideLoginError() {
    if (loginErrorAlert) {
      loginErrorAlert.setAttribute("hidden", "true");
      loginErrorAlert.style.display = "none";
    }
  }

  adminEmailInput?.addEventListener("input", hideLoginError);
  adminPasswordInput?.addEventListener("input", hideLoginError);

  function setStorageStatus(online, text) {
    const badge = document.getElementById("storage-status-badge");
    const label = document.getElementById("storage-status-text");
    if (label) label.textContent = text;
    badge?.classList.toggle("is-offline", !online);
  }

  function showView(auth) {
    isAuthenticated = auth;
    if (adminLoginView) adminLoginView.style.display = auth ? "none" : "flex";
    if (adminDashboardView) adminDashboardView.style.display = auth ? "flex" : "none";
  }

  async function enterDashboard() {
    showView(true);
    setStorageStatus(true, "Connected to Server");
    await store?.ready;
    renderAnalytics();
    renderCRM();
    renderSwitchboard();
    renderContentCMS();
  }

  // Check existing session
  try {
    const sessionRes = await apiClient.request("action=session");
    if (sessionRes && sessionRes.authenticated) {
      if (sessionRes.csrf) apiClient.setCsrfToken(sessionRes.csrf);
      enterDashboard();
    } else {
      showView(false);
    }
  } catch (_) {
    showView(false);
  }

  // Handle Login Submission
  adminLoginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideLoginError();
    const email = adminEmailInput?.value.trim() || "";
    const password = adminPasswordInput?.value || "";

    if (!email || !password) {
      return showLoginError("Please enter your email and password.");
    }

    adminLoginBtn.disabled = true;
    adminLoginBtn.style.opacity = "0.7";

    try {
      const res = await apiClient.request("action=login", {
        method: "POST",
        body: { email, password },
      });

      if (res && res.authenticated) {
        if (res.csrf) apiClient.setCsrfToken(res.csrf);
        enterDashboard();
        showToast("Signed in successfully");
      } else {
        showLoginError("Invalid credentials.");
      }
    } catch (err) {
      showLoginError(err.message || "Sign in failed.");
    } finally {
      adminLoginBtn.disabled = false;
      adminLoginBtn.style.opacity = "1";
    }
  });

  // Handle Logout
  adminLogoutBtn?.addEventListener("click", async () => {
    try {
      await apiClient.request("action=logout", { method: "POST" });
    } catch (_) {}
    apiClient.setCsrfToken("");
    showView(false);
    showToast("Signed out");
  });

  // --- Tab Navigation ---
  adminTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetPanel = btn.getAttribute("data-admin-panel");
      adminTabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      Object.entries(adminPanels).forEach(([key, panel]) => {
        if (panel) panel.style.display = key === targetPanel ? "block" : "none";
      });

      if (targetPanel === "insights") renderAnalytics();
      if (targetPanel === "crm") renderCRM();
    });
  });

  // =========================================
  // 1. ANALYTICS & INSIGHTS (UNIFIED TELEMETRY TABLE)
  // =========================================
  // =========================================
  // 1. VISITOR INTELLIGENCE & TELEMETRY STREAM (CHRONOLOGICAL EVENT STREAM)
  // =========================================
  let cachedRawAnalytics = null;
  let cachedAnalyticsLogs = [];
  let analyticsSearchQuery = "";
  let analyticsCategoryFilter = "all";
  let analyticsCurrentPage = 1;
  let analyticsPageSize = 15;
  const expandedEventIndexes = new Set();

  function formatRelativeTime(date) {
    if (!date) return "—";
    const d = (date instanceof Date) ? date : new Date(date);
    if (isNaN(d.getTime())) return "—";
    const diff = Math.floor((new Date() - d) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return d.toLocaleDateString();
  }

  function formatDateTime(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const datePart = d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    const timePart = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
    return `${datePart}, ${timePart}`;
  }

  function renderAnalyticsTable() {
    const tbody = document.getElementById("analytics-master-tbody");
    const countBadge = document.getElementById("analytics-total-count");
    if (!tbody) return;

    let filtered = cachedAnalyticsLogs;

    // Filter by category
    if (analyticsCategoryFilter !== "all") {
      const catFilter = analyticsCategoryFilter.toLowerCase();
      filtered = filtered.filter((log) => {
        const cat = (log.category || "").toLowerCase();
        const ev = (log.event || "").toLowerCase();
        const id = (log.id || "").toLowerCase();
        return cat.includes(catFilter) || ev.includes(catFilter) || id.includes(catFilter);
      });
    }

    // Filter by search query
    if (analyticsSearchQuery.trim()) {
      const q = analyticsSearchQuery.toLowerCase();
      filtered = filtered.filter((log) => {
        const itemMatch = (log.item || "").toLowerCase().includes(q);
        const idMatch = (log.id || "").toLowerCase().includes(q);
        const catMatch = (log.category || "").toLowerCase().includes(q);
        const srcMatch = (log.source || "").toLowerCase().includes(q);
        const locMatch = (log.location || "").toLowerCase().includes(q);
        const ipMatch = (log.ip || "").toLowerCase().includes(q);
        const devMatch = (log.device || "").toLowerCase().includes(q);
        const osMatch = (log.os || "").toLowerCase().includes(q);
        const browserMatch = (log.browser || "").toLowerCase().includes(q);
        return itemMatch || idMatch || catMatch || srcMatch || locMatch || ipMatch || devMatch || osMatch || browserMatch;
      });
    }

    const totalRecords = filtered.length;
    if (countBadge) {
      countBadge.textContent = `${totalRecords} events`;
    }

    // Calculate pagination slices
    const totalPages = Math.max(1, Math.ceil(totalRecords / analyticsPageSize));
    if (analyticsCurrentPage > totalPages) analyticsCurrentPage = totalPages;
    if (analyticsCurrentPage < 1) analyticsCurrentPage = 1;

    const startIndex = (analyticsCurrentPage - 1) * analyticsPageSize;
    const endIndex = Math.min(startIndex + analyticsPageSize, totalRecords);
    const paged = filtered.slice(startIndex, endIndex);

    // Update Pagination UI Bar
    const startRangeEl = document.getElementById("pagination-start-range");
    const endRangeEl = document.getElementById("pagination-end-range");
    const totalCountEl = document.getElementById("pagination-total-count");
    const pageIndicatorEl = document.getElementById("pagination-page-indicator");
    const btnFirst = document.getElementById("btn-page-first");
    const btnPrev = document.getElementById("btn-page-prev");
    const btnNext = document.getElementById("btn-page-next");
    const btnLast = document.getElementById("btn-page-last");

    if (startRangeEl) startRangeEl.textContent = totalRecords === 0 ? "0" : (startIndex + 1);
    if (endRangeEl) endRangeEl.textContent = endIndex;
    if (totalCountEl) totalCountEl.textContent = totalRecords;
    if (pageIndicatorEl) pageIndicatorEl.textContent = `Page ${analyticsCurrentPage} of ${totalPages}`;

    if (btnFirst) btnFirst.disabled = analyticsCurrentPage <= 1;
    if (btnPrev) btnPrev.disabled = analyticsCurrentPage <= 1;
    if (btnNext) btnNext.disabled = analyticsCurrentPage >= totalPages;
    if (btnLast) btnLast.disabled = analyticsCurrentPage >= totalPages;

    if (totalRecords === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:36px 16px; color:var(--ink-muted);">
        <div style="font-weight:700; font-size:14px; color:var(--ink);">No events recorded matching criteria</div>
        <div style="font-size:12.5px; margin-top:4px;">Try selecting "All Categories" or clearing the search filter</div>
      </td></tr>`;
      return;
    }

    tbody.innerHTML = paged.map((log, pageIdx) => {
      const originalIdx = startIndex + pageIdx;
      const isExpanded = expandedEventIndexes.has(originalIdx);

      const cat = log.category || "General";
      let catPillClass = "status-contacted";
      if (cat.toLowerCase().includes("brochure")) catPillClass = "status-converted";
      if (cat.toLowerCase().includes("contact") || cat.toLowerCase().includes("whatsapp")) catPillClass = "status-new";
      if (cat.toLowerCase().includes("executive")) catPillClass = "status-archived";
      if (cat.toLowerCase().includes("visit")) catPillClass = "status-new";

      const timeFormatted = formatDateTime(log.timestamp);
      const relativeTime = formatRelativeTime(log.timestamp);

      return `
      <!-- Event Row (One Row per Action) -->
      <tr class="accordion-parent-row ${isExpanded ? 'is-expanded' : ''}" data-event-idx="${originalIdx}" onclick="window.handleAnalyticsRowClick(${originalIdx}, event)" title="Click to view detailed visitor &amp; technical telemetry">
        <td style="text-align: center;">
          <button type="button" class="btn-accordion-toggle" onclick="window.toggleAnalyticsRow(${originalIdx}, event)" aria-expanded="${isExpanded ? 'true' : 'false'}" title="Toggle activity list">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </td>
        <td style="white-space:nowrap; font-family:var(--font-mono); font-size:12px; color:#222;">
          ${escapeHtml(timeFormatted)}
        </td>
        <td>
          <strong style="font-size:13.5px; color:#1a1a1a;">${escapeHtml(log.item || log.id || 'Card Interaction')}</strong>
        </td>
        <td>
          <span class="pill-status ${catPillClass}">${escapeHtml(cat)}</span>
        </td>
        <td>
          <span class="pill-status status-archived" style="font-size:11px;">${escapeHtml(log.source || 'Direct')}</span>
        </td>
        <td style="font-size:12.5px; color:#333;">
          ${escapeHtml(log.location || log.city || '—')}
        </td>
        <td style="font-size:12px; color:#555;">
          ${escapeHtml(log.device || 'Desktop')}
        </td>
      </tr>

      <!-- Expanded Accordion Detail Card (Image 4 Reference) -->
      <tr class="accordion-child-row" style="${isExpanded ? '' : 'display:none;'}">
        <td colspan="7">
          <div class="event-detail-card">
            <div class="event-detail-header">
              <div class="event-detail-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span>${escapeHtml(log.item || 'Interaction Detail')}</span>
                <span class="pill-status ${catPillClass}" style="font-size:10.5px; padding:2px 8px;">${escapeHtml(log.category || 'General')}</span>
              </div>
              <div style="font-size:11.5px; color:#777; font-family:var(--font-mono);">
                Recorded: ${escapeHtml(timeFormatted)} (${escapeHtml(relativeTime)})
              </div>
            </div>

            <div class="event-section-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
              Technical &amp; Visitor Intelligence
            </div>

            <div class="detail-metric-grid">
              <div class="detail-metric-box">
                <div class="detail-metric-label">IP Address</div>
                <div class="detail-metric-val"><code>${escapeHtml(log.ip || '—')}</code></div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Approx Location</div>
                <div class="detail-metric-val">${escapeHtml(log.location || log.city || '—')}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Device Type</div>
                <div class="detail-metric-val">${escapeHtml(log.device || 'Desktop')}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Operating System</div>
                <div class="detail-metric-val">${escapeHtml(log.os || 'Unknown')}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Web Browser</div>
                <div class="detail-metric-val">${escapeHtml(log.browser || 'Browser')}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Timezone</div>
                <div class="detail-metric-val"><code>${escapeHtml(log.timezone || '—')}</code></div>
              </div>
            </div>

            ${log.user_agent ? `
            <div class="event-section-label" style="margin-top:10px;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
              Raw User Agent String
            </div>
            <div class="detail-mono-box">${escapeHtml(log.user_agent)}</div>
            ` : ''}
          </div>
        </td>
      </tr>`;
    }).join("");
  }

  // Instant In-DOM Accordion Toggle for Analytics
  window.toggleAnalyticsRow = (idx, e) => {
    if (e) {
      e.stopPropagation();
    }
    const numIdx = parseInt(idx, 10);
    if (isNaN(numIdx)) return;

    if (expandedEventIndexes.has(numIdx)) {
      expandedEventIndexes.delete(numIdx);
    } else {
      expandedEventIndexes.add(numIdx);
    }

    const tbody = document.getElementById("analytics-master-tbody");
    if (!tbody) return;

    const parentTr = tbody.querySelector(`tr.accordion-parent-row[data-event-idx="${numIdx}"]`);
    const childTr = parentTr ? parentTr.nextElementSibling : null;
    const isExpanded = expandedEventIndexes.has(numIdx);

    if (parentTr) {
      parentTr.classList.toggle("is-expanded", isExpanded);
      const btn = parentTr.querySelector(".btn-accordion-toggle");
      if (btn) {
        btn.setAttribute("aria-expanded", isExpanded ? "true" : "false");
      }
    }
    if (childTr && childTr.classList.contains("accordion-child-row")) {
      childTr.style.display = isExpanded ? "" : "none";
    }
  };

  window.handleAnalyticsRowClick = (idx, e) => {
    if (e.target.closest("a, input, select, textarea, button")) return;
    window.toggleAnalyticsRow(idx, e);
  };

  // Wire Pagination Controls
  document.getElementById("analytics-page-size")?.addEventListener("change", (e) => {
    analyticsPageSize = parseInt(e.target.value, 10) || 15;
    analyticsCurrentPage = 1;
    renderAnalyticsTable();
  });

  document.getElementById("btn-page-first")?.addEventListener("click", () => {
    analyticsCurrentPage = 1;
    renderAnalyticsTable();
  });

  document.getElementById("btn-page-prev")?.addEventListener("click", () => {
    if (analyticsCurrentPage > 1) {
      analyticsCurrentPage--;
      renderAnalyticsTable();
    }
  });

  document.getElementById("btn-page-next")?.addEventListener("click", () => {
    analyticsCurrentPage++;
    renderAnalyticsTable();
  });

  document.getElementById("btn-page-last")?.addEventListener("click", () => {
    analyticsCurrentPage = 999999;
    renderAnalyticsTable();
  });

  async function renderAnalytics() {
    const data = await analytics.fetchServerData();
    if (!data || !data.summary) return;

    cachedRawAnalytics = data;
    const s = data.summary;
    document.getElementById("kpi-views").textContent = (s.total_views || 0).toLocaleString();
    document.getElementById("kpi-whatsapp").textContent = (s.whatsapp_inquiries || 0).toLocaleString();
    document.getElementById("kpi-brochure").textContent = (s.brochure_downloads || 0).toLocaleString();
    document.getElementById("kpi-calls").textContent = (s.direct_calls || 0).toLocaleString();
    document.getElementById("kpi-vcard").textContent = (s.vcard_downloads || 0).toLocaleString();

    // CRM Leads count
    const leads = await store.fetchLeads();
    const leadsCount = leads.length;
    document.getElementById("kpi-leads").textContent = leadsCount.toLocaleString();
    const crmBadge = document.getElementById("crm-total-badge");
    if (crmBadge) crmBadge.textContent = leadsCount;

    // Contact Form Conversions: Count of successful contact form submissions
    const formConversions = Math.max(
      s.contact_form_conversions || 0,
      leads.filter(l => l.status !== "abandoned" && (l.status === "converted" || l.submittedAt)).length
    );
    const kpiFormConv = document.getElementById("kpi-form-conversions");
    if (kpiFormConv) kpiFormConv.textContent = formConversions.toLocaleString();

    cachedAnalyticsLogs = Array.isArray(data.events_log) ? data.events_log : [];
    renderAnalyticsTable();
  }

  // Live Search & Category Filter Listeners
  document.getElementById("analytics-search-input")?.addEventListener("input", (e) => {
    analyticsSearchQuery = e.target.value;
    analyticsCurrentPage = 1;
    renderAnalyticsTable();
  });

  document.getElementById("analytics-category-filter")?.addEventListener("change", (e) => {
    analyticsCategoryFilter = e.target.value;
    analyticsCurrentPage = 1;
    renderAnalyticsTable();
  });

  // Export Analytics to Sheet (Excel / Google Sheets)
  document.getElementById("btn-export-analytics-sheet")?.addEventListener("click", () => {
    if (!cachedAnalyticsLogs || cachedAnalyticsLogs.length === 0) {
      return showToast("No analytics records to export");
    }

    const headers = ["Timestamp", "IP Address", "Location", "City", "Country", "Country Code", "Action / Item", "Category", "Event Type", "Device", "OS", "Browser", "Traffic Source", "User Agent"];
    const rows = cachedAnalyticsLogs.map((log) => [
      log.timestamp || "",
      log.ip || "",
      log.location || "",
      log.city || "",
      log.country || "",
      log.country_code || "",
      log.item || log.id || "",
      log.category || "",
      log.event || "",
      log.device || "",
      log.os || "",
      log.browser || "",
      log.source || "",
      log.user_agent || ""
    ]);

    const dateStr = new Date().toISOString().slice(0, 10);
    exportHtmlTableAsExcel("Stelanore Card Analytics Activity", headers, rows, `stelanore_analytics_${dateStr}.xls`);
    showToast("Analytics spreadsheet (.xls) exported");
  });

  // Export Analytics to CSV
  document.getElementById("btn-export-analytics-csv")?.addEventListener("click", () => {
    if (!cachedAnalyticsLogs || cachedAnalyticsLogs.length === 0) {
      return showToast("No analytics records to export");
    }

    const headers = ["Timestamp", "IP Address", "Location", "City", "Country", "Country Code", "Action / Item", "Category", "Event Type", "Device", "OS", "Browser", "Traffic Source", "User Agent"];
    const rows = cachedAnalyticsLogs.map((log) => [
      `"${(log.timestamp || '').replace(/"/g, '""')}"`,
      `"${(log.ip || '').replace(/"/g, '""')}"`,
      `"${(log.location || '').replace(/"/g, '""')}"`,
      `"${(log.city || '').replace(/"/g, '""')}"`,
      `"${(log.country || '').replace(/"/g, '""')}"`,
      `"${(log.country_code || '').replace(/"/g, '""')}"`,
      `"${(log.item || log.id || '').replace(/"/g, '""')}"`,
      `"${(log.category || '').replace(/"/g, '""')}"`,
      `"${(log.event || '').replace(/"/g, '""')}"`,
      `"${(log.device || '').replace(/"/g, '""')}"`,
      `"${(log.os || '').replace(/"/g, '""')}"`,
      `"${(log.browser || '').replace(/"/g, '""')}"`,
      `"${(log.source || '').replace(/"/g, '""')}"`,
      `"${(log.user_agent || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = "\ufeff" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadBlob(blob, `stelanore_analytics_${dateStr}.csv`);
    showToast("Analytics CSV exported");
  });

  document.getElementById("btn-refresh-analytics")?.addEventListener("click", () => {
    renderAnalytics();
    showToast("Analytics refreshed");
  });

  // =========================================
  // 2. MINI CRM & LEADS
  // =========================================
  let currentFilter = "all";
  let searchQuery = "";
  let activeModalLeadId = null;
  const expandedLeadIds = new Set();

  async function renderCRM() {
    const leads = await store.fetchLeads();
    const crmBadge = document.getElementById("crm-total-badge");
    if (crmBadge) crmBadge.textContent = leads.length;

    // Calculate count for each category
    const counts = {
      all: leads.length,
      new: 0,
      contacted: 0,
      converted: 0,
      abandoned: 0,
      archived: 0,
    };
    leads.forEach((l) => {
      const st = l.status || "new";
      if (counts[st] !== undefined) counts[st]++;
    });

    // Update Tab Badges
    const updateBadge = (id, count) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = count;
      el.style.display = count > 0 ? "inline-block" : "none";
    };
    updateBadge("badge-crm-all", counts.all);
    updateBadge("badge-crm-new", counts.new);
    updateBadge("badge-crm-contacted", counts.contacted);
    updateBadge("badge-crm-converted", counts.converted);
    updateBadge("badge-crm-abandoned", counts.abandoned);
    updateBadge("badge-crm-archived", counts.archived);

    const filtered = leads.filter((lead) => {
      if (currentFilter !== "all" && lead.status !== currentFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const str = `${lead.name} ${lead.phone} ${lead.email} ${lead.service} ${lead.message} ${lead.executive}`.toLowerCase();
        if (!str.includes(q)) return false;
      }
      return true;
    });

    const tbody = document.getElementById("crm-leads-tbody");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--ink-muted);">No inquiries match the current filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((lead) => {
      const isExpanded = expandedLeadIds.has(lead.id);
      const dateStr = lead.createdAt ? new Date(lead.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : "—";
      const cleanPhone = (lead.phone || "").replace(/\D/g, "");
      const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${lead.name}, thank you for contacting Stelanore regarding ${lead.service}.`)}`;

      const isAbandoned = lead.status === "abandoned";
      const nameBadge = isAbandoned ? `<span class="pill-status status-abandoned" style="font-size:10px; margin-left:6px; padding:1px 6px;">Abandoned Form</span>` : "";

      const vis = lead.visitor || {};
      const visIp = vis.ip || "—";
      const visLoc = vis.location || (vis.city ? `${vis.city}, ${vis.country || ''}` : "—");
      const visDev = [vis.device, vis.os].filter(Boolean).join(" · ") || "—";
      const visBrowser = vis.browser || "—";
      const leadSource = lead.source || (isAbandoned ? "Abandoned Form Draft" : "Stelanore Card Form");

      return `
      <tr class="accordion-parent-row ${isExpanded ? 'is-expanded' : ''}" data-lead-id="${escapeHtml(lead.id)}" onclick="window.handleCrmRowClick('${escapeHtml(lead.id)}', event)" title="Click to view message, routing &amp; visitor telemetry">
        <td style="text-align: center;">
          <button type="button" class="btn-accordion-toggle" onclick="window.toggleCrmRow('${escapeHtml(lead.id)}', event)" aria-expanded="${isExpanded ? 'true' : 'false'}" title="Toggle details">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </td>
        <td style="font-family:var(--font-mono); font-size:11.5px; white-space:nowrap;">${dateStr}</td>
        <td>
          <strong style="font-size:13px; color:#1a1a1a;">${escapeHtml(lead.name || '—')}</strong>
          ${nameBadge}
        </td>
        <td>
          <a href="tel:${escapeHtml(lead.phone)}" style="color:inherit; font-family:var(--font-mono); font-size:12px;">${escapeHtml(lead.phone || "—")}</a>
          ${cleanPhone ? `<a href="${waLink}" target="_blank" rel="noopener" class="btn-admin btn-sm" style="background:#25d366; color:#fff; padding:2px 7px; margin-left:4px; font-size:11px;" title="Reply on WhatsApp">WA</a>` : ""}
        </td>
        <td style="font-size:12px;"><a href="mailto:${escapeHtml(lead.email)}" style="color:var(--berry-primary);">${escapeHtml(lead.email || "—")}</a></td>
        <td><span class="pill-status status-archived" style="font-size:11px;">${escapeHtml(lead.service || "General Enquiry")}</span></td>
        <td>
          <select class="cms-input" style="padding:4px 8px; font-size:11.5px; width:auto; border-radius:8px;" onchange="window.updateLeadStatus('${lead.id}', this.value)">
            <option value="new" ${lead.status === "new" ? "selected" : ""}>New</option>
            <option value="contacted" ${lead.status === "contacted" ? "selected" : ""}>Contacted</option>
            <option value="converted" ${lead.status === "converted" ? "selected" : ""}>Converted</option>
            <option value="abandoned" ${lead.status === "abandoned" ? "selected" : ""}>Abandoned</option>
            <option value="archived" ${lead.status === "archived" ? "selected" : ""}>Archived</option>
          </select>
        </td>
        <td style="text-align: center; white-space:nowrap;">
          <button type="button" class="btn-admin btn-signout btn-sm" onclick="window.deleteLeadItem('${lead.id}')" title="Delete lead">&times;</button>
        </td>
      </tr>

      <!-- Expanded Accordion Detail Card (Image 4 Reference) -->
      <tr class="accordion-child-row" style="${isExpanded ? '' : 'display:none;'}">
        <td colspan="8">
          <div class="event-detail-card">
            <div class="event-detail-header">
              <div class="event-detail-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                <span>Inquiry from ${escapeHtml(lead.name || 'Anonymous')}</span>
                <span class="pill-status status-${lead.status || 'new'}" style="font-size:10.5px; padding:2px 8px; text-transform:capitalize;">${escapeHtml(lead.status || 'New')}</span>
                ${isAbandoned ? `<span class="pill-status status-abandoned" style="font-size:10px; padding:1px 6px;">Abandoned Form</span>` : ''}
              </div>
              <div style="font-size:11.5px; color:#777; font-family:var(--font-mono);">
                Lead ID: ${escapeHtml(lead.id || '—')} • ${dateStr}
              </div>
            </div>

            <div class="event-section-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              Client Message &amp; Requirements
            </div>
            <div style="background:#fdfbf8; border:1px solid rgba(0,0,0,0.08); border-radius:8px; padding:12px 14px; font-size:13px; line-height:1.5; color:#222; margin-bottom:14px; white-space:pre-wrap;">
              ${escapeHtml(lead.message || 'No additional message provided.')}
            </div>

            <div class="event-section-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Lead Routing &amp; Visitor Telemetry
            </div>
            <div class="detail-metric-grid">
              <div class="detail-metric-box">
                <div class="detail-metric-label">Assigned Executive</div>
                <div class="detail-metric-val">${escapeHtml(lead.executive || 'General / Asha Agarwal')}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Source Channel</div>
                <div class="detail-metric-val">${escapeHtml(leadSource)}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Visitor IP</div>
                <div class="detail-metric-val"><code>${escapeHtml(visIp)}</code></div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Approx Location</div>
                <div class="detail-metric-val">${escapeHtml(visLoc)}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Device &amp; OS</div>
                <div class="detail-metric-val">${escapeHtml(visDev)}</div>
              </div>
              <div class="detail-metric-box">
                <div class="detail-metric-label">Web Browser</div>
                <div class="detail-metric-val">${escapeHtml(visBrowser)}</div>
              </div>
            </div>

            <div class="event-section-label" style="margin-top:10px;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              Private Lead Notes
            </div>
            <div style="display:flex; gap:8px; align-items:flex-start;">
              <textarea class="cms-input" id="lead-notes-${escapeHtml(lead.id)}" placeholder="Add private notes about this lead..." style="flex:1; height:60px; font-size:12.5px; border-radius:8px; padding:8px 10px;">${escapeHtml((lead.status !== 'abandoned' && lead.notes === 'Captured automatically from incomplete contact form') ? '' : (lead.notes || ''))}</textarea>
              <button type="button" class="btn-admin btn-primary btn-sm" style="height:36px; padding:0 14px; white-space:nowrap;" onclick="window.saveLeadInlineNote('${escapeHtml(lead.id)}')">Save Note</button>
            </div>
          </div>
        </td>
      </tr>`;
    }).join("");
  }

  // Instant In-DOM Accordion Toggle for CRM
  window.toggleCrmRow = (leadId, e) => {
    if (e) {
      e.stopPropagation();
    }
    if (!leadId) return;

    if (expandedLeadIds.has(leadId)) {
      expandedLeadIds.delete(leadId);
    } else {
      expandedLeadIds.add(leadId);
    }

    const tbody = document.getElementById("crm-leads-tbody");
    if (!tbody) return;

    const parentTr = tbody.querySelector(`tr.accordion-parent-row[data-lead-id="${leadId}"]`);
    const childTr = parentTr ? parentTr.nextElementSibling : null;
    const isExpanded = expandedLeadIds.has(leadId);

    if (parentTr) {
      parentTr.classList.toggle("is-expanded", isExpanded);
      const btn = parentTr.querySelector(".btn-accordion-toggle");
      if (btn) {
        btn.setAttribute("aria-expanded", isExpanded ? "true" : "false");
      }
    }
    if (childTr && childTr.classList.contains("accordion-child-row")) {
      childTr.style.display = isExpanded ? "" : "none";
    }
  };

  window.handleCrmRowClick = (leadId, e) => {
    if (e.target.closest("a, input, select, textarea, button, .btn-signout")) return;
    window.toggleCrmRow(leadId, e);
  };

  window.saveLeadInlineNote = async (id) => {
    const textarea = document.getElementById(`lead-notes-${id}`);
    if (!textarea) return;
    const notes = textarea.value.trim();
    try {
      await store.updateLead(id, null, notes);
      showToast("Notes saved successfully");
    } catch (e) {
      alert("Could not save note: " + e.message);
    }
  };

  // Filter tabs
  document.querySelectorAll(".filter-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.getAttribute("data-filter") || "all";
      renderCRM();
    });
  });

  // Search input
  document.getElementById("crm-search-input")?.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderCRM();
  });

  document.getElementById("btn-refresh-crm")?.addEventListener("click", () => {
    renderCRM();
    showToast("CRM refreshed");
  });

  // Global window functions for lead rows
  window.updateLeadStatus = async (id, status) => {
    try {
      await store.updateLead(id, status, null);
      renderCRM();
      showToast(`Status updated to ${status}`);
    } catch (e) {
      alert("Could not update status: " + e.message);
    }
  };

  window.deleteLeadItem = async (id) => {
    if (!confirm("Are you sure you want to delete this inquiry?")) return;
    try {
      await store.deleteLead(id);
      renderCRM();
      showToast("Inquiry deleted");
    } catch (e) {
      alert("Could not delete lead: " + e.message);
    }
  };

  // Lead Notes Modal
  const notesModal = document.getElementById("lead-notes-modal");
  const modalLeadName = document.getElementById("modal-lead-name");
  const modalLeadMeta = document.getElementById("modal-lead-meta");
  const modalNotesTextarea = document.getElementById("modal-notes-textarea");
  const modalStatusSelect = document.getElementById("modal-status-select");

  window.openLeadNotesModal = async (id) => {
    const leads = await store.fetchLeads();
    const lead = leads.find((l) => l.id === id);
    if (!lead) return;

    activeModalLeadId = id;
    modalLeadName.textContent = lead.name;
    modalLeadMeta.textContent = `${lead.phone} · ${lead.service} · Received on ${new Date(lead.createdAt).toLocaleDateString()}`;
    modalNotesTextarea.value = lead.notes || "";
    modalStatusSelect.value = lead.status || "new";

    notesModal.style.display = "flex";
  };

  function closeNotesModal() {
    activeModalLeadId = null;
    notesModal.style.display = "none";
  }

  document.getElementById("btn-close-notes-modal")?.addEventListener("click", closeNotesModal);
  document.getElementById("btn-cancel-modal")?.addEventListener("click", closeNotesModal);

  document.getElementById("btn-save-modal-notes")?.addEventListener("click", async () => {
    if (!activeModalLeadId) return;
    try {
      await store.updateLead(activeModalLeadId, modalStatusSelect.value, modalNotesTextarea.value.trim());
      closeNotesModal();
      renderCRM();
      showToast("Notes and status saved");
    } catch (e) {
      alert("Failed to save notes: " + e.message);
    }
  });

  // Export Mini CRM to Sheet (Excel / Google Sheets)
  document.getElementById("btn-export-crm-sheet")?.addEventListener("click", async () => {
    try {
      const leads = await store.fetchLeads();
      if (!leads || !leads.length) return alert("No inquiries to export.");

      const headers = [
        "Lead ID",
        "Date & Time",
        "Client Name",
        "Phone / WhatsApp",
        "Email Address",
        "Executive Assigned",
        "Service / Interest",
        "Inquiry Message",
        "Status",
        "Internal Notes",
        "Traffic Source",
        "Visitor Location",
        "Visitor Device"
      ];

      const rows = leads.map((l) => {
        const leadNote = (l.status !== 'abandoned' && l.notes === 'Captured automatically from incomplete contact form') ? '' : (l.notes || '');
        return [
          l.id || "",
          l.createdAt || "",
          l.name || "",
          l.phone || "",
          l.email || "",
          l.executive || "",
          l.service || "",
          l.message || "",
          (l.status || "new").toUpperCase(),
          leadNote,
          l.source || (l.meta && l.meta.source) || "",
          (l.meta && (l.meta.location || l.meta.city)) || "",
          (l.meta && l.meta.device) || ""
        ];
      });

      const dateStr = new Date().toISOString().slice(0, 10);
      exportHtmlTableAsExcel("Stelanore Stela Care - Buyer Leads & Inquiries", headers, rows, `stelanore-leads-${dateStr}.xls`);
      showToast("Leads spreadsheet (.xls) exported");
    } catch (e) {
      alert("Failed to export leads sheet: " + e.message);
    }
  });

  // Export Mini CRM to CSV
  document.getElementById("btn-export-crm-csv")?.addEventListener("click", async () => {
    try {
      const leads = await store.fetchLeads();
      if (!leads || !leads.length) return alert("No inquiries to export.");

      const headers = ["ID", "Date", "Name", "Phone", "Email", "Executive", "Service", "Message", "Status", "Notes", "Source", "Location", "Device"];
      const rows = leads.map((l) => {
        const leadNote = (l.status !== 'abandoned' && l.notes === 'Captured automatically from incomplete contact form') ? '' : (l.notes || '');
        return [
          `"${(l.id || '').replace(/"/g, '""')}"`,
          `"${(l.createdAt || '').replace(/"/g, '""')}"`,
          `"${(l.name || '').replace(/"/g, '""')}"`,
          `"${(l.phone || '').replace(/"/g, '""')}"`,
          `"${(l.email || '').replace(/"/g, '""')}"`,
          `"${(l.executive || '').replace(/"/g, '""')}"`,
          `"${(l.service || '').replace(/"/g, '""')}"`,
          `"${(l.message || '').replace(/"/g, '""')}"`,
          `"${(l.status || 'new').replace(/"/g, '""')}"`,
          `"${leadNote.replace(/"/g, '""')}"`,
          `"${(l.source || (l.meta && l.meta.source) || '').replace(/"/g, '""')}"`,
          `"${((l.meta && (l.meta.location || l.meta.city)) || '').replace(/"/g, '""')}"`,
          `"${((l.meta && l.meta.device) || '').replace(/"/g, '""')}"`
        ];
      });

      const csvContent = "\ufeff" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `stelanore-leads-${dateStr}.csv`);
      showToast("Leads CSV exported");
    } catch (e) {
      alert("Failed to export leads CSV: " + e.message);
    }
  });

  // =========================================
  // 3. MODULAR SWITCHBOARD
  // =========================================
  function renderSwitchboard() {
    const content = store.getContent();
    const sec = content.sections || {};

    const keys = [
      "executive_switcher",
      "stats_strip",
      "bento_tiles",
      "brochure_view",
      "about_view",
      "contact_view",
      "inquiry_form",
      "social_links",
    ];

    keys.forEach((k) => {
      const el = document.getElementById(`sw-${k}`);
      if (el) el.checked = sec[k] !== false;
    });
  }

  document.getElementById("btn-save-switchboard")?.addEventListener("click", async () => {
    const content = store.getContent();
    const sections = Object.assign({}, content.sections);

    const keys = [
      "executive_switcher",
      "stats_strip",
      "bento_tiles",
      "brochure_view",
      "about_view",
      "contact_view",
      "inquiry_form",
      "social_links",
    ];

    keys.forEach((k) => {
      const el = document.getElementById(`sw-${k}`);
      if (el) sections[k] = el.checked;
    });

    content.sections = sections;
    content.last_updated = new Date().toISOString();

    try {
      await store.saveContent(content);
      showToast("Switchboard settings saved to live card");
    } catch (e) {
      alert("Failed to save: " + e.message);
    }
  });

  // =========================================
  // 4. CONTENT & EXECUTIVES CMS
  // =========================================
  let executivesList = [];

  function renderContentCMS() {
    const content = store.getContent();
    const b = content.brand || {};
    const br = content.brochure || {};

    // Corporate fields
    setVal("cfg-brand-name", b.name);
    setVal("cfg-brand-company", b.company);
    setVal("cfg-brand-tagline", b.tagline);
    setVal("cfg-brand-address", b.address);
    setVal("cfg-brand-gstn", b.gstn);
    setVal("cfg-brand-hours", b.hours);
    setVal("cfg-brand-maps", b.mapsUrl);
    setVal("cfg-brand-website", b.website);

    // Brochure fields
    setVal("cfg-brochure-title", br.title);
    setVal("cfg-brochure-pages", br.pages);
    setVal("cfg-brochure-subtitle", br.subtitle);
    setVal("cfg-brochure-pdf", br.pdfUrl);
    setVal("cfg-brochure-cover", br.coverImg);

    // Executives
    executivesList = JSON.parse(JSON.stringify(content.executives || []));
    renderExecutivesEditor();
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val || "";
  }

  function getVal(id) {
    return document.getElementById(id)?.value.trim() || "";
  }

  function renderExecutivesEditor() {
    const container = document.getElementById("executives-container");
    if (!container) return;

    container.innerHTML = executivesList
      .map((exec, idx) => `
      <div class="executive-edit-card" data-idx="${idx}">
        <div class="exec-card-head">
          <span class="exec-card-title">${escapeHtml(exec.first + " " + exec.last || "Executive " + (idx + 1))}</span>
          ${executivesList.length > 1 ? `<button type="button" class="btn-remove-exec" onclick="window.removeExecutive(${idx})">Remove</button>` : ""}
        </div>
        <div class="cms-form-grid">
          <div class="cms-field">
            <label class="cms-label">First Name</label>
            <input type="text" class="cms-input" value="${escapeHtml(exec.first || "")}" oninput="window.updateExecField(${idx}, 'first', this.value)">
          </div>
          <div class="cms-field">
            <label class="cms-label">Last Name</label>
            <input type="text" class="cms-input" value="${escapeHtml(exec.last || "")}" oninput="window.updateExecField(${idx}, 'last', this.value)">
          </div>
          <div class="cms-field">
            <label class="cms-label">Role / Title</label>
            <input type="text" class="cms-input" value="${escapeHtml(exec.role || "")}" oninput="window.updateExecField(${idx}, 'role', this.value)">
          </div>
          <div class="cms-field">
            <label class="cms-label">Tag Badge (e.g. Founder, Director, Export)</label>
            <input type="text" class="cms-input" value="${escapeHtml(exec.tag || "")}" oninput="window.updateExecField(${idx}, 'tag', this.value)">
          </div>
          <div class="cms-field">
            <label class="cms-label">Direct Phone / WhatsApp</label>
            <input type="text" class="cms-input" value="${escapeHtml(exec.disp || exec.tel || "")}" oninput="window.updateExecField(${idx}, 'disp', this.value); window.updateExecField(${idx}, 'tel', this.value);">
          </div>
          <div class="cms-field">
            <label class="cms-label">Executive Email</label>
            <input type="email" class="cms-input" value="${escapeHtml(exec.email || "")}" oninput="window.updateExecField(${idx}, 'email', this.value)">
          </div>
          <div class="cms-field cms-full">
            <label class="cms-label">Photo Image Path / URL</label>
            <input type="text" class="cms-input" value="${escapeHtml(exec.photo || "")}" oninput="window.updateExecField(${idx}, 'photo', this.value)">
          </div>
          <div class="cms-field cms-full">
            <label class="cms-label">Executive Bio</label>
            <textarea rows="2" class="cms-input" oninput="window.updateExecField(${idx}, 'bio', this.value)">${escapeHtml(exec.bio || "")}</textarea>
          </div>
        </div>
      </div>
    `).join("");
  }

  window.updateExecField = (idx, field, val) => {
    if (executivesList[idx]) {
      executivesList[idx][field] = val;
      if (field === "first") {
        executivesList[idx].id = val.toLowerCase().replace(/\s+/g, "");
      }
    }
  };

  window.removeExecutive = (idx) => {
    if (!confirm("Remove this executive from public card?")) return;
    executivesList.splice(idx, 1);
    renderExecutivesEditor();
  };

  document.getElementById("btn-add-executive")?.addEventListener("click", () => {
    executivesList.push({
      id: "exec_" + Date.now(),
      first: "New",
      last: "Executive",
      role: "Executive Manager",
      tag: "Leadership",
      tel: "+919867624097",
      disp: "+91 98676 24097",
      email: "info@stelanore.com",
      avatar: "",
      photo: "",
      bio: "Executive leadership member at Stelanore Stela Care.",
    });
    renderExecutivesEditor();
  });

  // Save All CMS Changes
  document.getElementById("btn-save-all-cms")?.addEventListener("click", async () => {
    const content = store.getContent();

    // Brand
    content.brand = Object.assign({}, content.brand, {
      name: getVal("cfg-brand-name"),
      company: getVal("cfg-brand-company"),
      tagline: getVal("cfg-brand-tagline"),
      address: getVal("cfg-brand-address"),
      gstn: getVal("cfg-brand-gstn"),
      hours: getVal("cfg-brand-hours"),
      mapsUrl: getVal("cfg-brand-maps"),
      website: getVal("cfg-brand-website"),
    });

    // Brochure
    content.brochure = Object.assign({}, content.brochure, {
      title: getVal("cfg-brochure-title"),
      pages: getVal("cfg-brochure-pages"),
      subtitle: getVal("cfg-brochure-subtitle"),
      pdfUrl: getVal("cfg-brochure-pdf"),
      coverImg: getVal("cfg-brochure-cover"),
    });

    // Executives
    content.executives = executivesList;
    content.last_updated = new Date().toISOString();

    try {
      await store.saveContent(content);
      showToast("All content & executive updates saved to live card!");
    } catch (e) {
      alert("Failed to save content: " + e.message);
    }
  });

  // Backup JSON
  document.getElementById("export-json-btn")?.addEventListener("click", async () => {
    const content = store.getContent();
    const leads = await store.fetchLeads();
    const analyticsData = await analytics.fetchServerData();

    const backup = {
      timestamp: new Date().toISOString(),
      content,
      leads,
      analytics: analyticsData,
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stelanore-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    showToast("Backup JSON exported");
  });

  // Helpers
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportHtmlTableAsExcel(title, headers, rows, filename) {
    const styleBlock = `
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; font-size: 11pt; color: #111; }
      table { border-collapse: collapse; width: 100%; margin-top: 10px; }
      th { background-color: #690B3D; color: #ffffff; font-weight: bold; padding: 10px 14px; border: 1px solid #50072d; text-align: left; }
      td { padding: 8px 12px; border: 1px solid #dcd8cf; vertical-align: top; }
      tr:nth-child(even) td { background-color: #faf8f5; }
      .text-cell { mso-number-format: "\\@"; }
    `;

    const thead = `<tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>`;
    const tbody = rows
      .map(
        (r) =>
          `<tr>${r
            .map(
              (cell) =>
                `<td class="text-cell">${escapeHtml(cell != null ? String(cell) : "")}</td>`
            )
            .join("")}</tr>`
      )
      .join("\n      ");

    const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <!--[if gte mso 9]>
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>${escapeHtml(title.slice(0, 31))}</x:Name>
          <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>${styleBlock}</style>
</head>
<body>
  <h2>${escapeHtml(title)}</h2>
  <p style="font-size: 10pt; color: #666;">Exported on: ${new Date().toLocaleString()} • Stelanore Stela Care</p>
  <table>
    <thead>${thead}</thead>
    <tbody>${tbody}</tbody>
  </table>
</body>
</html>`;

    const blob = new Blob(["\ufeff", html], { type: "application/vnd.ms-excel;charset=utf-8;" });
    downloadBlob(blob, filename);
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));
  }

  function truncate(str, len) {
    if (!str) return "";
    return str.length > len ? str.slice(0, len) + "…" : str;
  }
});

