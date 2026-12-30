(function (window) {
  "use strict";

  const { baseUrl, csrf, user, client, permissions } = window.CLIENT_BOOT;
  const contentEl = document.getElementById("client-content");
  const titleEl = document.getElementById("topbar-title");
  const subEl = document.getElementById("topbar-sub");
  const actionsEl = document.getElementById("topbar-actions");
  const sidebarEl = document.getElementById("sidebar");
  const backdropEl = document.getElementById("sidebar-backdrop");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const railBtn = document.getElementById("cp-rail-btn");

  const SVG = {
    edit: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    external: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    leads: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  };

  function esc(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2600);
  }

  function closeMobileSidebar() {
    if (sidebarEl) sidebarEl.classList.remove("open");
    if (backdropEl) backdropEl.classList.remove("open");
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      sidebarEl.classList.toggle("open");
      backdropEl.classList.toggle("open");
    });
  }
  if (backdropEl) backdropEl.addEventListener("click", closeMobileSidebar);

  if (railBtn && sidebarEl) {
    if (localStorage.getItem("dct_cp_rail") === "1") {
      sidebarEl.classList.add("is-collapsed");
      document.body.classList.add("sidebar-is-collapsed");
    }
    railBtn.addEventListener("click", () => {
      const collapsed = sidebarEl.classList.toggle("is-collapsed");
      document.body.classList.toggle("sidebar-is-collapsed", collapsed);
      localStorage.setItem("dct_cp_rail", collapsed ? "1" : "0");
    });
  }

  function enterDesignFocusMode() {
    document.body.classList.add("design-focus-mode");
    if (sidebarEl) sidebarEl.classList.add("is-collapsed");
    document.body.classList.add("sidebar-is-collapsed");
  }

  function exitDesignFocusMode() {
    document.body.classList.remove("design-focus-mode");
    const userCollapsed = localStorage.getItem("dct_cp_rail") === "1";
    if (sidebarEl) sidebarEl.classList.toggle("is-collapsed", userCollapsed);
    document.body.classList.toggle("sidebar-is-collapsed", userCollapsed);
  }

  function setHeader(title, subtitle = "", actionsHtml = "") {
    titleEl.textContent = title;
    if (subEl) {
      subEl.textContent = subtitle || "";
      subEl.hidden = !subtitle;
    }
    actionsEl.innerHTML = actionsHtml;
  }

  async function api(path, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (opts.body && !(opts.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(opts.body);
    }
    if (opts.method && opts.method !== "GET") {
      headers["X-CSRF-Token"] = csrf;
    }
    const res = await fetch(baseUrl + "/api/" + path, { ...opts, headers });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "Request failed");
    return json;
  }

  function setNav(key) {
    document.querySelectorAll("[data-cnav]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-cnav") === key));
    closeMobileSidebar();
  }

  function relativeTime(dateStr) {
    if (!dateStr) return "—";
    const ts = new Date(String(dateStr).replace(" ", "T")).getTime();
    if (Number.isNaN(ts)) return String(dateStr).slice(0, 10);
    const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }

  let activeCardId = null;

  async function ensureCards() {
    const res = await api("cards.php?client_id=" + client.id);
    if (!activeCardId && res.cards.length) activeCardId = res.cards[0].id;
    return res.cards;
  }

  async function renderOverview() {
    exitDesignFocusMode();
    setNav("overview");
    setHeader("Dashboard", client.name);
    const [cards, analytics] = await Promise.all([
      ensureCards(),
      api("analytics.php?client_id=" + client.id),
    ]);

    const primaryCard = cards.find((c) => Number(c.id) === Number(activeCardId)) || cards[0] || null;
    const primaryUrl = primaryCard ? `${window.location.origin}${baseUrl}/card/${primaryCard.slug}` : "";
    const qrUrl = primaryUrl ? `${primaryUrl}?qr=1` : "";

    setHeader(
      "Dashboard",
      client.category || client.name,
      primaryCard ? `
        <a class="btn btn-ghost btn-sm" href="${esc(primaryUrl)}" target="_blank" rel="noopener">${SVG.external}<span>Open Card</span></a>
        <button type="button" class="btn btn-primary btn-sm" id="dash-edit-card">${SVG.edit}<span>Edit Card</span></button>` : ""
    );

    contentEl.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Digital Cards</div>
          <div class="kpi-val">${cards.length}</div>
          <div class="kpi-context">${primaryCard ? (primaryCard.status === "published" ? `Published v${primaryCard.published_version || 1}` : "Draft") : "None assigned"}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Unique Visitors</div>
          <div class="kpi-val">${analytics.kpis.unique_visitors ?? 0}</div>
          <div class="kpi-context">${analytics.kpis.card_views ?? 0} total views</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Element Clicks</div>
          <div class="kpi-val">${analytics.kpis.total_clicks ?? 0}</div>
          <div class="kpi-context">Contact &amp; link taps</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Leads</div>
          <div class="kpi-val">${analytics.kpis.total_leads ?? 0}</div>
          <div class="kpi-context">Form submissions</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:18px;align-items:start;">
        <div class="card card-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
            <div>
              <h3 style="font-size:16px;">My Digital Cards</h3>
              <span style="font-size:12.5px;color:var(--muted);">Edit content, preview updates, or share your public card link.</span>
            </div>
          </div>
          ${cards.length ? cards.map((cd) => {
            const url = `${window.location.origin}${baseUrl}/card/${cd.slug}`;
            const isPub = cd.status === "published";
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 0;border-top:1px solid var(--border);">
                <div style="min-width:200px;flex:1;">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <strong style="font-size:14.5px;">${esc(cd.name)}</strong>
                    <span class="badge ${isPub ? "badge-green" : "badge-amber"}">${esc(isPub ? `Published v${cd.published_version || 1}` : "Draft")}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:5px;">
                    <span class="mono" style="font-size:11.5px;color:var(--muted);">/card/${esc(cd.slug)}</span>
                    <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:11px;height:22px;" data-copy-card="${esc(url)}">${SVG.copy}<span>Copy</span></button>
                    <span style="font-size:11.5px;color:var(--muted);" title="${esc(cd.updated_at || "")}">Updated ${esc(relativeTime(cd.updated_at))}</span>
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${SVG.external}<span>Open</span></a>
                  <button type="button" class="btn btn-ghost btn-sm" data-go-preview="${cd.id}">${SVG.eye}<span>Preview</span></button>
                  <button type="button" class="btn btn-primary btn-sm" data-go-design="${cd.id}">${SVG.edit}<span>Edit</span></button>
                </div>
              </div>`;
          }).join("") : `<div class="empty-state"><p>No digital cards assigned yet.</p></div>`}
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="card card-pad">
            <h3 style="font-size:16px;margin-bottom:4px;">Quick Actions</h3>
            <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">Jump straight to common tasks.</p>
            <div class="ov-quick-grid">
              <button type="button" class="ov-quick-tile" id="cp-qa-edit">${SVG.edit}<span>Edit Card</span></button>
              <button type="button" class="ov-quick-tile" id="cp-qa-prev">${SVG.eye}<span>Preview &amp; Share</span></button>
              <button type="button" class="ov-quick-tile" id="cp-qa-copy">${SVG.copy}<span>Copy Card Link</span></button>
              <button type="button" class="ov-quick-tile" id="cp-qa-leads">${SVG.leads}<span>View Leads</span></button>
            </div>
          </div>

          ${primaryCard ? `
            <div class="card card-pad">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <div>
                  <h3 style="font-size:15px;">Instant QR Share</h3>
                  <span style="font-size:12px;color:var(--muted);">Scan to open your live digital card</span>
                </div>
                <span class="badge badge-blue mono">?qr=1</span>
              </div>
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                <div style="padding:8px;border:1px solid var(--border);border-radius:10px;background:#fff;line-height:0;" id="cp-dash-qr"></div>
                <div style="flex:1;min-width:160px;display:flex;flex-direction:column;gap:8px;">
                  <button type="button" class="btn btn-ghost btn-sm" id="cp-dash-qr-png">${SVG.download}<span>Download QR PNG</span></button>
                  <button type="button" class="btn btn-ghost btn-sm" id="cp-dash-qr-copy">${SVG.copy}<span>Copy QR Link</span></button>
                </div>
              </div>
            </div>` : ""}
        </div>
      </div>`;

    if (primaryCard && window.CardQR) {
      const qrBox = document.getElementById("cp-dash-qr");
      qrBox.innerHTML = window.CardQR.toSvg(qrUrl, 108, { fg: "#111827", bg: "#FFFFFF" });
      document.getElementById("cp-dash-qr-png")?.addEventListener("click", () => {
        window.CardQR.downloadPng(qrUrl, `${primaryCard.slug}-qr.png`, { fg: "#111827", bg: "#FFFFFF" });
      });
      document.getElementById("cp-dash-qr-copy")?.addEventListener("click", () => {
        navigator.clipboard.writeText(qrUrl).then(() => toast("QR link copied"));
      });
    }

    document.getElementById("dash-edit-card")?.addEventListener("click", () => {
      if (primaryCard) { activeCardId = Number(primaryCard.id); renderDesign(); }
    });
    document.getElementById("cp-qa-edit")?.addEventListener("click", () => {
      if (primaryCard) { activeCardId = Number(primaryCard.id); renderDesign(); }
    });
    document.getElementById("cp-qa-prev")?.addEventListener("click", () => {
      if (primaryCard) { activeCardId = Number(primaryCard.id); renderPreview(); }
    });
    document.getElementById("cp-qa-copy")?.addEventListener("click", () => {
      if (primaryUrl) navigator.clipboard.writeText(primaryUrl).then(() => toast("Card link copied"));
    });
    document.getElementById("cp-qa-leads")?.addEventListener("click", renderLeads);

    contentEl.querySelectorAll("[data-copy-card]").forEach((b) => b.addEventListener("click", () => {
      navigator.clipboard.writeText(b.getAttribute("data-copy-card")).then(() => toast("Card URL copied"));
    }));
    contentEl.querySelectorAll("[data-go-design]").forEach((b) => b.addEventListener("click", () => {
      activeCardId = Number(b.getAttribute("data-go-design"));
      renderDesign();
    }));
    contentEl.querySelectorAll("[data-go-preview]").forEach((b) => b.addEventListener("click", () => {
      activeCardId = Number(b.getAttribute("data-go-preview"));
      renderPreview();
    }));
  }

  async function renderLeads() {
    exitDesignFocusMode();
    setNav("leads");
    const canExport = !!Number(permissions.can_export_leads);
    setHeader(
      "Leads & Submissions",
      "Enquiries and partial form sessions from your digital card",
      canExport
        ? `<a class="btn btn-ghost btn-sm" href="${baseUrl}/api/leads.php?client_id=${client.id}&view=export">${SVG.download}<span>Export CSV</span></a>`
        : `<button type="button" class="btn btn-ghost btn-sm" disabled title="Export disabled by admin">${SVG.lock}<span>Export CSV</span></button>`
    );

    const [subRes, abRes] = await Promise.all([
      api("leads.php?client_id=" + client.id + "&view=submitted"),
      api("leads.php?client_id=" + client.id + "&view=abandoned"),
    ]);

    const submitted = subRes.leads || [];
    const abandoned = abRes.abandoned || [];
    const allRows = [
      ...submitted.map((l) => ({ ...l, _kind: "submitted" })),
      ...abandoned.map((a) => ({ ...a, _kind: "abandoned", created_at: a.abandoned_at || a.last_activity_at })),
    ].sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));

    let tab = "all";
    let searchQ = "";

    contentEl.innerHTML = `
      <div class="card card-pad" style="margin-bottom:16px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div class="seg-filter" role="group" aria-label="Lead type">
          <button type="button" class="seg-filter-btn active" data-ltab="all">All (${allRows.length})</button>
          <button type="button" class="seg-filter-btn" data-ltab="submitted">Submitted (${submitted.length})</button>
          <button type="button" class="seg-filter-btn" data-ltab="abandoned">Abandoned (${abandoned.length})</button>
        </div>
        <input class="input" id="c-lead-search" placeholder="Search leads..." style="max-width:260px;">
      </div>
      <div id="c-leads-body"></div>`;

    const bodyEl = document.getElementById("c-leads-body");

    function openLeadDrawer(row) {
      const ov = document.createElement("div");
      ov.className = "drawer-overlay";
      const isAb = row._kind === "abandoned";
      const phoneDigits = String(row.phone || "").replace(/\D/g, "");
      ov.innerHTML = `
        <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Lead Details">
          <div class="drawer-head">
            <div>
              <h3 style="font-size:16px;">${esc(row.name || row.visitor_session_id || "Lead Submission")}</h3>
              <span class="badge ${isAb ? "badge-amber" : "badge-green"}">${esc(isAb ? "Abandoned Session" : (row.status || "New"))}</span>
            </div>
            <button type="button" class="ed-icon-btn" id="cl-drawer-close" aria-label="Close">${SVG.close}</button>
          </div>
          <div class="drawer-body">
            <div class="drawer-section" style="display:grid;gap:10px;font-size:13px;">
              <div><span style="color:var(--muted);display:block;font-size:11.5px;">Phone</span><strong>${esc(row.phone || "—")}</strong></div>
              <div><span style="color:var(--muted);display:block;font-size:11.5px;">Email</span><strong>${esc(row.email || "—")}</strong></div>
              <div><span style="color:var(--muted);display:block;font-size:11.5px;">Form / Interest</span><span>${esc(row.interested_in || row.form_name || "—")}</span></div>
              ${row.message ? `<div><span style="color:var(--muted);display:block;font-size:11.5px;">Message</span><p style="margin:2px 0 0;line-height:1.45;">${esc(row.message)}</p></div>` : ""}
              <div><span style="color:var(--muted);display:block;font-size:11.5px;">Captured</span><span class="mono" style="font-size:12px;">${esc(row.created_at || "—")}</span></div>
            </div>
            ${!isAb ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                ${phoneDigits ? `<a class="btn btn-primary btn-sm" href="https://wa.me/${esc(phoneDigits)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
                ${row.phone ? `<a class="btn btn-ghost btn-sm" href="tel:${esc(row.phone)}">Call</a>` : ""}
                ${row.email ? `<a class="btn btn-ghost btn-sm" href="mailto:${esc(row.email)}">Email</a>` : ""}
              </div>` : ""}
          </div>
        </div>`;
      ov.addEventListener("click", (e) => {
        if (e.target === ov || e.target.closest("#cl-drawer-close")) ov.remove();
      });
      document.body.appendChild(ov);
    }

    function drawLeads() {
      const ql = searchQ.trim().toLowerCase();
      const rows = (tab === "submitted" ? submitted.map((x) => ({ ...x, _kind: "submitted" }))
        : tab === "abandoned" ? abandoned.map((x) => ({ ...x, _kind: "abandoned", created_at: x.abandoned_at || x.last_activity_at }))
        : allRows).filter((r) => {
        if (!ql) return true;
        return [r.name, r.phone, r.email, r.interested_in, r.form_name, r.visitor_session_id].join(" ").toLowerCase().includes(ql);
      });

      bodyEl.innerHTML = `
        <div class="card"><div class="table-wrap"><table class="saas-table">
          <thead><tr><th>Name / Session</th><th>Contact</th><th>Form / Interest</th><th>Status</th><th class="is-right">Date</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((r, idx) => `
              <tr data-lead-row="${idx}" style="cursor:pointer;">
                <td><b>${esc(r.name || r.visitor_session_id || "—")}</b></td>
                <td>${esc([r.phone, r.email].filter(Boolean).join(" · ") || "—")}</td>
                <td>${esc(r.interested_in || r.form_name || "—")}</td>
                <td><span class="badge ${r._kind === "abandoned" ? "badge-amber" : "badge-green"}">${esc(r._kind === "abandoned" ? "Abandoned" : (r.status || "New"))}</span></td>
                <td class="mono is-right" style="font-size:12px;color:var(--muted);" title="${esc(r.created_at || "")}">${esc(relativeTime(r.created_at))}</td>
              </tr>`).join("") : `<tr><td colspan="5"><div class="empty-state">
                <div class="empty-icon">${SVG.leads}</div>
                <h3>No leads captured yet</h3>
                <p>Enquiries and partial form sessions from your digital card will appear here automatically.</p>
                <button type="button" class="btn btn-primary btn-sm" id="cp-test-form">Test your form</button>
              </div></td></tr>`}
          </tbody>
        </table></div></div>`;

      document.getElementById("cp-test-form")?.addEventListener("click", async () => {
        const cards = await ensureCards();
        if (cards[0]) window.open(`${window.location.origin}${baseUrl}/card/${cards[0].slug}`, "_blank", "noopener");
      });

      bodyEl.querySelectorAll("[data-lead-row]").forEach((tr) => tr.addEventListener("click", () => {
        const row = rows[Number(tr.getAttribute("data-lead-row"))];
        if (row) openLeadDrawer(row);
      }));
    }

    drawLeads();
    contentEl.querySelectorAll("[data-ltab]").forEach((b) => b.addEventListener("click", () => {
      tab = b.getAttribute("data-ltab");
      contentEl.querySelectorAll("[data-ltab]").forEach((x) => x.classList.toggle("active", x === b));
      drawLeads();
    }));
    document.getElementById("c-lead-search").addEventListener("input", (e) => {
      searchQ = e.target.value;
      drawLeads();
    });
  }

  async function renderDesign() {
    setNav("design");
    await ensureCards();
    if (!activeCardId) {
      exitDesignFocusMode();
      setHeader("My Digital Card");
      contentEl.innerHTML = `<div class="card card-pad empty-state"><p>No card available to edit.</p></div>`;
      return;
    }
    const res = await api("cards.php?id=" + activeCardId);
    enterDesignFocusMode();
    window.CardEditor.mount(contentEl, {
      title: res.card.name,
      slug: res.card.slug,
      config: res.card.draft,
      templateId: res.card.template_id,
      templateKey: res.card.template_key,
      templateSchema: res.card.template_schema,
      masterConfig: res.card.master_config,
      baseUrl,
      csrf,
      clientId: client.id,
      cardId: activeCardId,
      permissions,
      onBack: renderOverview,
      async onSave(updated) {
        await api("cards.php?id=" + activeCardId, { method: "PUT", body: { draft: updated } });
        toast("Draft saved");
        return true;
      },
      async onPublish(updated) {
        await api("cards.php?id=" + activeCardId, { method: "PUT", body: { draft: updated } });
        const pub = await api("cards.php?id=" + activeCardId + "&action=publish", { method: "POST", body: {} });
        toast("Published v" + pub.published_version);
        return true;
      },
    });
  }

  async function renderPreview() {
    exitDesignFocusMode();
    setNav("preview");
    await ensureCards();
    if (!activeCardId) {
      setHeader("Preview & Share");
      contentEl.innerHTML = `<div class="card card-pad empty-state"><p>No card available.</p></div>`;
      return;
    }
    const res = await api("cards.php?id=" + activeCardId);
    const card = res.card;
    const publicUrl = `${window.location.origin}${baseUrl}/card/${card.slug}`;
    const qrUrl = `${publicUrl}?qr=1`;
    let device = "mobile";

    setHeader("Preview & Share", card.name, `
      <button type="button" class="btn btn-ghost btn-sm" id="cp-edit-btn">${SVG.edit}<span>Edit Card</span></button>
      <a class="btn btn-primary btn-sm" href="${esc(publicUrl)}" target="_blank" rel="noopener">${SVG.external}<span>Open Public Card</span></a>`);

    contentEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;align-items:start;">
        <div class="card card-pad" style="background:#F1F5F9;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div class="seg-filter" role="group" aria-label="Device preview">
              <button type="button" class="seg-filter-btn active" data-cp-dev="mobile">Mobile</button>
              <button type="button" class="seg-filter-btn" data-cp-dev="desktop">Desktop</button>
            </div>
            <span class="badge ${card.status === "published" ? "badge-green" : "badge-amber"}">${esc(card.status === "published" ? `Published v${card.published_version || 1}` : "Draft")}</span>
          </div>
          <div style="display:flex;justify-content:center;" id="cp-frame-host"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="card card-pad" style="display:flex;flex-direction:column;gap:12px;">
            <h3 style="font-size:16px;">Share Your Card</h3>
            <div class="field" style="margin-bottom:0;">
              <label>Public Card URL</label>
              <input class="input mono" readonly value="${esc(publicUrl)}" id="cp-url-inp">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-ghost btn-sm" id="cp-copy-btn">${SVG.copy}<span>Copy Link</span></button>
              <a class="btn btn-primary btn-sm" href="${esc(publicUrl)}" target="_blank" rel="noopener">${SVG.external}<span>Open Card</span></a>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <a class="btn btn-ghost btn-sm" href="https://wa.me/?text=${encodeURIComponent(card.name + " — " + publicUrl)}" target="_blank" rel="noopener">Share WhatsApp</a>
              <a class="btn btn-ghost btn-sm" href="mailto:?subject=${encodeURIComponent(card.name)}&body=${encodeURIComponent(publicUrl)}">Share Email</a>
            </div>
          </div>

          <div class="card card-pad" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="font-size:16px;">QR Code</h3>
              <span class="badge badge-blue mono" title="Tracks QR scans separately in Analytics">?qr=1 · Tracks scans</span>
            </div>
            <div style="display:flex;justify-content:center;">
              <div style="padding:12px;border:1px solid var(--border);border-radius:10px;background:#fff;line-height:0;" id="cp-qr-box"></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-ghost btn-sm" id="cp-qr-png">${SVG.download}<span>Download PNG</span></button>
              <button type="button" class="btn btn-ghost btn-sm" id="cp-qr-svg">${SVG.download}<span>Download SVG</span></button>
            </div>
          </div>
        </div>
      </div>`;

    if (window.CardQR) {
      const qrBox = document.getElementById("cp-qr-box");
      qrBox.innerHTML = window.CardQR.toSvg(qrUrl, 176, { fg: "#111827", bg: "#FFFFFF" });
      document.getElementById("cp-qr-png")?.addEventListener("click", () => {
        window.CardQR.downloadPng(qrUrl, `${card.slug}-qr.png`, { fg: "#111827", bg: "#FFFFFF" });
      });
      document.getElementById("cp-qr-svg")?.addEventListener("click", () => {
        window.CardQR.downloadSvg(qrUrl, `${card.slug}-qr.svg`, { fg: "#111827", bg: "#FFFFFF" });
      });
    }

    function drawFrame() {
      const host = document.getElementById("cp-frame-host");
      if (device === "mobile") {
        host.innerHTML = `<div class="ed-device-frame" id="client-preview-mount"></div>`;
      } else {
        host.innerHTML = `<div style="width:100%;max-width:760px;height:620px;border-radius:12px;overflow:hidden;border:1px solid var(--border-strong);background:#fff;box-shadow:var(--shadow-md);"><div id="client-preview-mount" style="height:100%;"></div></div>`;
      }
      window.CardRenderer.render(document.getElementById("client-preview-mount"), card.draft, { baseUrl, isEditor: false, viewport: device });
    }

    drawFrame();
    contentEl.querySelectorAll("[data-cp-dev]").forEach((b) => b.addEventListener("click", () => {
      device = b.getAttribute("data-cp-dev");
      contentEl.querySelectorAll("[data-cp-dev]").forEach((x) => x.classList.toggle("active", x === b));
      drawFrame();
    }));
    document.getElementById("cp-copy-btn").addEventListener("click", () => {
      navigator.clipboard.writeText(publicUrl).then(() => toast("Public link copied"));
    });
    document.getElementById("cp-edit-btn").addEventListener("click", renderDesign);
  }

  function renderAccount() {
    exitDesignFocusMode();
    setNav("account");
    setHeader("Account Settings", "Your workspace profile and editing permissions");
    const permRows = [
      ["Edit card text & content", !!Number(permissions.can_edit_content)],
      ["Change theme colors & styling", !!Number(permissions.can_edit_design)],
      ["Upload images & PDFs", !!Number(permissions.can_upload_media)],
      ["Add new elements & sections", !!Number(permissions.can_add_elements)],
      ["Delete sections & elements", !!Number(permissions.can_delete_sections)],
      ["Publish updates directly", !!Number(permissions.can_publish)],
      ["Export leads CSV", !!Number(permissions.can_export_leads)],
    ];
    contentEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:start;">
        <div class="card card-pad">
          <h3 style="font-size:16px;margin-bottom:14px;">Business Profile</h3>
          <div style="display:grid;gap:12px;font-size:13.5px;">
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Business Name</span><strong>${esc(client.name)}</strong></div>
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Category</span><span>${esc(client.category || "—")}</span></div>
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Contact Person</span><span>${esc(client.contact_person || "—")}</span></div>
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Email</span><span>${esc(client.email || user.email || "—")}</span></div>
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Phone</span><span>${esc(client.phone || "—")}</span></div>
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Website</span><span>${esc(client.website || "—")}</span></div>
            <div><span style="color:var(--muted);display:block;font-size:11.5px;">Address</span><span style="line-height:1.45;">${esc(client.address || "—")}</span></div>
            <div style="padding-top:8px;border-top:1px solid var(--border);"><span style="color:var(--muted);display:block;font-size:11.5px;">Signed in as</span><span class="mono" style="font-size:12.5px;">${esc(user.email)}</span></div>
          </div>
        </div>
        <div class="card card-pad">
          <h3 style="font-size:16px;margin-bottom:4px;">Assigned Portal Permissions</h3>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">Managed by your platform administrator.</p>
          <div style="display:flex;flex-direction:column;">
            ${permRows.map(([label, enabled]) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
                <span style="font-size:13px;">${esc(label)}</span>
                <span class="badge ${enabled ? "badge-green" : "badge-slate"}" style="display:inline-flex;align-items:center;gap:4px;">${enabled ? SVG.check : SVG.lock}<span>${enabled ? "Enabled" : "Restricted"}</span></span>
              </div>`).join("")}
          </div>
        </div>
      </div>`;
  }

  document.querySelectorAll("[data-cnav]").forEach((b) => b.addEventListener("click", () => {
    const k = b.getAttribute("data-cnav");
    if (k === "overview") renderOverview();
    if (k === "leads") renderLeads();
    if (k === "design") renderDesign();
    if (k === "preview") renderPreview();
    if (k === "account") renderAccount();
  }));

  document.getElementById("logout-btn").addEventListener("click", async () => {
    await api("auth.php?action=logout", { method: "POST", body: {} });
    window.location.href = baseUrl + "/login";
  });

  renderOverview();
})(window);
