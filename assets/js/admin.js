(function (window) {
  "use strict";

  const { baseUrl, csrf, user, settings } = window.APP_BOOT;
  const sidebarEl = document.getElementById("sidebar");
  const sidebarBodyEl = document.getElementById("sidebar-body");
  const sidebarFooterEl = document.getElementById("sidebar-footer");
  const contentEl = document.getElementById("app-content");
  const titleEl = document.getElementById("topbar-title");
  const breadcrumbsEl = document.getElementById("topbar-breadcrumbs");
  const subEl = document.getElementById("topbar-sub");
  const actionsEl = document.getElementById("topbar-actions");
  const unsavedBarEl = document.getElementById("unsaved-bar");
  const unsavedSaveBtn = document.getElementById("unsaved-save");
  const unsavedDiscardBtn = document.getElementById("unsaved-discard");

  const SVG = {
    clients: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    templates: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    overview: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    activity: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    leads: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    design: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    preview: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    profile: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    forms: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    rail: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    external: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    empty: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    history: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  };

  let state = {
    mode: "global", // global | workspace
    globalNav: "clients", // clients | templates | settings
    clientId: null,
    wsPage: "overview", // overview | activity | leads | design | preview | profile | form-fields | permissions
    cardId: null,
    wsData: null,
    editorCtrl: null,
    isDirty: false,
    pendingSaveFn: null,
    pendingDiscardFn: null,
  };

  function skeletonHtml(kind = "cards") {
    if (kind === "table") {
      return `<div class="card card-pad">
        <div class="skeleton skeleton-line" style="width:36%;"></div>
        <div class="skeleton skeleton-line" style="width:100%;"></div>
        <div class="skeleton skeleton-line" style="width:94%;"></div>
        <div class="skeleton skeleton-line" style="width:88%;"></div>
      </div>`;
    }
    if (kind === "form") {
      return `<div class="card card-pad">
        <div class="skeleton skeleton-line" style="width:28%;height:18px;margin-bottom:16px;"></div>
        <div class="skeleton skeleton-line" style="width:100%;height:38px;"></div>
        <div class="skeleton skeleton-line" style="width:100%;height:38px;"></div>
        <div class="skeleton skeleton-line" style="width:65%;height:38px;"></div>
      </div>`;
    }
    return `<div class="kpi-grid">
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
    </div>
    <div class="card card-pad">
      <div class="skeleton skeleton-line" style="width:42%;"></div>
      <div class="skeleton skeleton-line" style="width:100%;"></div>
      <div class="skeleton skeleton-line" style="width:92%;"></div>
    </div>`;
  }

  function setDirty(flag, saveFn = null, discardFn = null) {
    state.isDirty = !!flag;
    if (saveFn !== undefined) state.pendingSaveFn = saveFn;
    if (discardFn !== undefined) state.pendingDiscardFn = discardFn;
    if (unsavedBarEl) {
      unsavedBarEl.classList.toggle("is-visible", state.isDirty && state.wsPage !== "design");
    }
  }

  if (unsavedSaveBtn) {
    unsavedSaveBtn.addEventListener("click", async () => {
      if (typeof state.pendingSaveFn === "function") {
        await state.pendingSaveFn();
      }
    });
  }
  if (unsavedDiscardBtn) {
    unsavedDiscardBtn.addEventListener("click", () => {
      setDirty(false, null, null);
      if (typeof state.pendingDiscardFn === "function") {
        state.pendingDiscardFn();
      } else if (state.mode === "workspace") {
        loadWorkspacePage(state.wsPage);
      } else {
        renderClients();
      }
      toast("Unsaved changes discarded");
    });
  }

  window.addEventListener("beforeunload", (e) => {
    if (state.isDirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  // Restore sidebar rail collapse state
  if (localStorage.getItem("dct_sidebar_collapsed") === "1") {
    sidebarEl.classList.add("is-collapsed");
    document.body.classList.add("sidebar-is-collapsed");
  }

  function closeMobileDrawer() {
    document.body.classList.remove("mobile-drawer-open");
  }
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    document.body.classList.toggle("mobile-drawer-open");
  });
  document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileDrawer);

  function esc(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2600);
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

  function openModal(title, bodyHtml, extraClass = "") {
    const ov = document.createElement("div");
    ov.className = "modal-overlay";
    ov.innerHTML = `<div class="modal-box ${extraClass}" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h3>${esc(title)}</h3>
        <button type="button" class="ed-icon-btn" id="m-close" aria-label="Close modal" title="Close">${SVG.close}</button>
      </div>
      <div id="m-body">${bodyHtml}</div>
    </div>`;
    ov.addEventListener("click", (e) => {
      if (e.target === ov || e.target.closest("#m-close")) ov.remove();
    });
    document.body.appendChild(ov);
    return ov;
  }

  function confirmDialog(title, message, confirmLabel = "Confirm", isDanger = true) {
    return new Promise((resolve) => {
      const m = openModal(title, `
        <p style="font-size:13.5px;color:var(--body);margin:0 0 18px;line-height:1.5;">${esc(message)}</p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn btn-ghost btn-sm" id="cd-cancel">Cancel</button>
          <button type="button" class="btn ${isDanger ? "btn-danger" : "btn-primary"} btn-sm" id="cd-ok">${esc(confirmLabel)}</button>
        </div>`, "is-confirm");
      m.querySelector("#cd-cancel").addEventListener("click", () => { m.remove(); resolve(false); });
      m.querySelector("#cd-ok").addEventListener("click", () => { m.remove(); resolve(true); });
    });
  }

  function emptyStateHtml(title, desc, btnId, btnLabel) {
    return `<div class="empty-state">
      <div class="empty-icon">${SVG.empty}</div>
      <h3>${esc(title)}</h3>
      <p>${esc(desc)}</p>
      ${btnId && btnLabel ? `<button type="button" class="btn btn-primary btn-sm" id="${esc(btnId)}">${esc(btnLabel)}</button>` : ""}
    </div>`;
  }

  function toggleRail() {
    const collapsed = sidebarEl.classList.toggle("is-collapsed");
    document.body.classList.toggle("sidebar-is-collapsed", collapsed);
    localStorage.setItem("dct_sidebar_collapsed", collapsed ? "1" : "0");
  }

  function syncUrl() {
    const url = new URL(window.location.href);
    url.searchParams.delete("nav");
    url.searchParams.delete("client");
    url.searchParams.delete("page");
    url.searchParams.delete("card");
    if (state.mode === "global") {
      if (state.globalNav !== "clients") url.searchParams.set("nav", state.globalNav);
    } else {
      url.searchParams.set("client", String(state.clientId));
      url.searchParams.set("page", state.wsPage);
      if (state.cardId) url.searchParams.set("card", String(state.cardId));
    }
    window.history.replaceState({}, "", url.toString());
  }

  function setTopbar(title, card = null, actionsHtml = "") {
    titleEl.textContent = title;
    const cmdkBtn = `<button type="button" class="btn btn-ghost btn-sm" id="tb-cmdk-btn" title="Command Palette (Ctrl+K)" aria-label="Open command palette"><span class="cmdk-kbd">Ctrl+K</span> Search</button>`;
    actionsEl.innerHTML = cmdkBtn + actionsHtml;
    const cb = document.getElementById("tb-cmdk-btn");
    if (cb) cb.addEventListener("click", openCommandPalette);

    if (breadcrumbsEl) {
      if (state.mode === "workspace" && state.wsData && state.wsData.client) {
        breadcrumbsEl.innerHTML = `
          <button type="button" class="breadcrumb-link" id="bc-clients">Clients</button>
          <span class="breadcrumb-sep">/</span>
          <button type="button" class="breadcrumb-link" id="bc-client-ov">${esc(state.wsData.client.name)}</button>
          <span class="breadcrumb-sep">/</span>
          <span>${esc(title)}</span>`;
        breadcrumbsEl.hidden = false;
        document.getElementById("bc-clients").addEventListener("click", () => {
          if (state.isDirty) {
            confirmDialog("Unsaved Changes", "Discard unsaved changes and return to Clients?", "Discard").then((ok) => {
              if (ok) { setDirty(false); renderClients(); }
            });
          } else {
            renderClients();
          }
        });
        document.getElementById("bc-client-ov").addEventListener("click", () => loadWorkspacePage("overview"));
      } else {
        breadcrumbsEl.innerHTML = "";
        breadcrumbsEl.hidden = true;
      }
    }

    if (state.mode === "workspace" && card) {
      const isPub = card.status === "published";
      const pillCls = isPub ? "badge-green" : "badge-amber";
      const pillLabel = isPub ? `PUBLISHED v${card.published_version}` : "DRAFT";
      const dirtyHtml = state.isDirty ? `<span class="badge badge-amber">Unsaved changes</span>` : "";
      subEl.innerHTML = `<span class="mono">/card/${esc(card.slug)}</span> <span class="badge ${pillCls}">${pillLabel}</span> ${dirtyHtml}`;
      subEl.hidden = false;
    } else {
      subEl.innerHTML = "";
      subEl.hidden = true;
    }
  }

  // ================= SIDEBAR RENDERING =================
  function renderGlobalSidebar() {
    sidebarBodyEl.innerHTML = `
      <div class="brand-row">
        <div class="brand-left">
          <img class="brand-logo" src="${esc(baseUrl + "/" + (settings.logo_url || "logo.png").replace(/^\//, ""))}" alt="Logo">
          <div class="brand-text">
            <div class="brand-name">${esc(settings.platform_name || "CardCraft Studio")}</div>
            <div class="brand-sub">Admin Console</div>
          </div>
        </div>
        <button type="button" class="rail-toggle" id="sb-rail-btn" title="Collapse sidebar" aria-label="Collapse sidebar">${SVG.rail}</button>
      </div>

      <nav class="nav-list" aria-label="Global Admin Navigation">
        <button type="button" class="nav-item ${state.globalNav === "clients" ? "active" : ""}" data-gnav="clients" title="Clients" data-tooltip="Clients">
          <span class="nav-item-left">${SVG.clients}<span class="nav-label">Clients</span></span>
        </button>
        <button type="button" class="nav-item ${state.globalNav === "templates" ? "active" : ""}" data-gnav="templates" title="Templates" data-tooltip="Templates">
          <span class="nav-item-left">${SVG.templates}<span class="nav-label">Templates</span></span>
        </button>
      </nav>`;

    sidebarFooterEl.innerHTML = `
      <div class="user-chip">
        <div class="user-avatar">${esc((user.name || "A").slice(0, 1).toUpperCase())}</div>
        <div class="user-meta" style="min-width:0;flex:1;">
          <div style="font-size:12.5px;font-weight:700;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(user.name)}</div>
          <div style="font-size:11px;color:var(--sidebar-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(user.email)}</div>
        </div>
      </div>
      <button type="button" class="btn sb-btn-ghost btn-sm nav-label" id="logout-btn" style="width:100%;">Sign Out</button>`;

    document.getElementById("sb-rail-btn").addEventListener("click", toggleRail);
    sidebarBodyEl.querySelectorAll("[data-gnav]").forEach((b) => b.addEventListener("click", () => {
      closeMobileDrawer();
      const target = b.getAttribute("data-gnav");
      if (target === "clients") renderClients();
      if (target === "templates") renderTemplates();
    }));
    document.getElementById("logout-btn").addEventListener("click", handleLogout);
  }

  function renderWorkspaceSidebar() {
    const ws = state.wsData;
    const c = ws.client;
    const cards = ws.cards || [];
    const activeCard = cards.find((x) => Number(x.id) === Number(state.cardId)) || null;
    const newLeads = Number(ws.stats?.new_leads || 0);
    const cStatusCls = c.status === "active" ? "badge-dark-green" : "badge-dark-slate";

    const cStatusLabel = c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1)) : "Active";
    const activeChipCls = activeCard && activeCard.status === "published" ? "badge-dark-green" : "badge-dark-amber";
    const activeChipLbl = activeCard ? (activeCard.status === "published" ? "Published" : "Draft") : "";

    sidebarBodyEl.innerHTML = `
      <div class="brand-row" style="padding-bottom:10px;">
        <button type="button" class="sb-back-btn" id="ws-back-btn" title="All Clients" data-tooltip="All Clients">
          ${SVG.back} <span class="sb-back-label">All Clients</span>
        </button>
        <button type="button" class="rail-toggle" id="sb-rail-btn" title="Collapse sidebar" aria-label="Collapse sidebar" data-tooltip="Toggle sidebar">${SVG.rail}</button>
      </div>

      <div class="ws-context-card">
        <div class="ws-client-box">
          <img class="ws-client-logo" src="${esc(c.logo_url ? baseUrl + "/" + c.logo_url.replace(/^\//, "") : baseUrl + "/logo.png")}" alt="">
          <div class="ws-client-meta" style="min-width:0;flex:1;">
            <div class="ws-client-name" title="${esc(c.name)}">${esc(c.name)}</div>
            <span class="badge ${cStatusCls}" style="margin-top:4px;">${c.status === "active" ? '<span class="live-dot"></span>' : ""}${esc(cStatusLabel)}</span>
          </div>
        </div>

        <div class="ws-card-switcher" id="ws-card-switcher">
          <button type="button" class="ws-switcher-btn" id="ws-switcher-btn" aria-haspopup="listbox" aria-expanded="false" title="${esc(activeCard ? activeCard.name : "No cards yet")}">
            <span class="ws-switcher-lbl">Card</span>
            <span class="ws-switcher-name">${esc(activeCard ? activeCard.name : "No cards yet")}</span>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" style="flex-shrink:0;opacity:.75;"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div class="ws-switcher-menu" id="ws-switcher-menu" role="listbox">
            ${cards.map((cd) => {
              const isSel = Number(cd.id) === Number(state.cardId);
              const cls = cd.status === "published" ? "badge-dark-green" : "badge-dark-amber";
              return `<button type="button" class="ws-switcher-opt ${isSel ? "active" : ""}" data-pick-card="${cd.id}" role="option" aria-selected="${isSel}">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(cd.name)}</div>
                  <div class="mono" style="font-size:10.5px;color:var(--sidebar-muted);">/card/${esc(cd.slug)}</div>
                </div>
                <span class="badge ${cls}" style="flex-shrink:0;">${cd.status === "published" ? "Published" : "Draft"}</span>
              </button>`;
            }).join("")}
            <div class="ws-switcher-new">
              <button type="button" id="ws-switcher-new-btn">+ New card</button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div class="sb-group-label">PERFORMANCE</div>
        <nav class="nav-list">
          <button type="button" class="nav-item ${state.wsPage === "overview" ? "active" : ""}" data-wpage="overview" title="Overview" data-tooltip="Overview">
            <span class="nav-item-left">${SVG.overview}<span class="nav-label">Overview</span></span>
          </button>
          <button type="button" class="nav-item ${state.wsPage === "activity" ? "active" : ""}" data-wpage="activity" title="Activity & Actions" data-tooltip="Activity & Actions">
            <span class="nav-item-left">${SVG.activity}<span class="nav-label">Activity &amp; Actions</span></span>
          </button>
          <button type="button" class="nav-item ${state.wsPage === "leads" ? "active" : ""}" data-wpage="leads" title="Leads & Forms" data-tooltip="Leads & Forms">
            <span class="nav-item-left">${SVG.leads}<span class="nav-label">Leads &amp; Forms</span></span>
            ${newLeads > 0 ? `<span class="badge badge-dark-green nav-meta">${newLeads}</span>` : ""}
          </button>
        </nav>
      </div>

      <div>
        <div class="sb-group-label">CARD</div>
        <nav class="nav-list">
          <button type="button" class="nav-item ${state.wsPage === "design" ? "active" : ""}" data-wpage="design" title="Design" data-tooltip="Design">
            <span class="nav-item-left">${SVG.design}<span class="nav-label">Design</span></span>
          </button>
          <button type="button" class="nav-item ${state.wsPage === "preview" ? "active" : ""}" data-wpage="preview" title="Preview & Share" data-tooltip="Preview & Share">
            <span class="nav-item-left">${SVG.preview}<span class="nav-label">Preview &amp; Share</span></span>
          </button>
        </nav>
      </div>

      <div>
        <div class="sb-group-label">SETTINGS &amp; FORMS</div>
        <nav class="nav-list">
          <button type="button" class="nav-item ${state.wsPage === "profile" ? "active" : ""}" data-wpage="profile" title="Client Profile" data-tooltip="Client Profile">
            <span class="nav-item-left">${SVG.profile}<span class="nav-label">Client Profile</span></span>
          </button>
          <button type="button" class="nav-item ${state.wsPage === "form-fields" ? "active" : ""}" data-wpage="form-fields" title="Form Fields" data-tooltip="Form Fields">
            <span class="nav-item-left">${SVG.forms}<span class="nav-label">Form Fields</span></span>
          </button>
          <button type="button" class="nav-item ${state.wsPage === "permissions" ? "active" : ""}" data-wpage="permissions" title="Permissions & Access" data-tooltip="Permissions & Access">
            <span class="nav-item-left">${SVG.shield}<span class="nav-label">Permissions &amp; Access</span></span>
          </button>
        </nav>
      </div>`;

    const isCardDraftPage = state.wsPage === "design";
    const hasNewerDraft = activeCard && (Number(activeCard.has_newer_draft) === 1 || activeCard.status !== "published");
    const canPublish = !!activeCard && (state.isDirty || hasNewerDraft);
    const openUrl = activeCard ? `${baseUrl}/card/${activeCard.slug}` : "#";

    let footerMainHtml = "";
    if (!activeCard) {
      footerMainHtml = `<div class="sb-status-muted">No card created</div>`;
    } else if (!state.isDirty && !hasNewerDraft) {
      footerMainHtml = `<div class="sb-status-muted">Published v${esc(activeCard.published_version)}</div>`;
    } else if (isCardDraftPage) {
      footerMainHtml = `
        <div class="sb-pinned-row">
          <button type="button" class="btn sb-btn-ghost btn-sm" id="sb-save-draft" ${state.isDirty ? "" : 'disabled title="No unsaved changes"'}>Save Draft</button>
          <button type="button" class="btn btn-primary btn-sm" id="sb-publish-btn">Publish</button>
        </div>`;
    } else {
      footerMainHtml = `<button type="button" class="btn btn-primary btn-sm" id="sb-publish-btn" style="width:100%;">Publish</button>`;
    }

    sidebarFooterEl.innerHTML = `
      <div class="sb-pinned-actions">
        ${footerMainHtml}
        ${activeCard ? `<a class="sb-open-link" href="${esc(openUrl)}" target="_blank" rel="noopener">Open Card ${SVG.external}</a>` : ""}
      </div>`;

    document.getElementById("sb-rail-btn").addEventListener("click", toggleRail);
    document.getElementById("ws-back-btn").addEventListener("click", () => {
      closeMobileDrawer();
      renderClients();
    });
    const swBtn = document.getElementById("ws-switcher-btn");
    const swMenu = document.getElementById("ws-switcher-menu");
    swBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = swMenu.classList.toggle("open");
      swBtn.setAttribute("aria-expanded", String(isOpen));
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#ws-card-switcher")) {
        swMenu.classList.remove("open");
        swBtn.setAttribute("aria-expanded", "false");
      }
    }, { once: false });
    swMenu.querySelectorAll("[data-pick-card]").forEach((opt) => opt.addEventListener("click", () => {
      state.cardId = Number(opt.getAttribute("data-pick-card"));
      state.isDirty = false;
      swMenu.classList.remove("open");
      loadWorkspacePage(state.wsPage);
    }));
    document.getElementById("ws-switcher-new-btn").addEventListener("click", () => {
      swMenu.classList.remove("open");
      openNewCardModal(c);
    });
    sidebarBodyEl.querySelectorAll("[data-wpage]").forEach((b) => b.addEventListener("click", () => {
      closeMobileDrawer();
      state.wsPage = b.getAttribute("data-wpage");
      state.isDirty = false;
      loadWorkspacePage(state.wsPage);
    }));

    const saveBtn = document.getElementById("sb-save-draft");
    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        if (state.editorCtrl) await state.editorCtrl.saveDraft();
        else if (state.pendingSaveFn) await state.pendingSaveFn();
      });
    }
    const pubBtn = document.getElementById("sb-publish-btn");
    if (pubBtn) {
      pubBtn.addEventListener("click", async () => {
        if (!activeCard) return;
        if (state.editorCtrl) {
          await state.editorCtrl.publish();
        } else {
          if (state.pendingSaveFn && state.isDirty) await state.pendingSaveFn();
          const pub = await api(`cards.php?id=${activeCard.id}&action=publish`, { method: "POST", body: {} });
          toast("Published v" + pub.published_version);
        }
        await refreshWorkspaceMeta();
        loadWorkspacePage(state.wsPage);
      });
    }
  }

  async function refreshWorkspaceMeta() {
    state.wsData = await api("clients.php?id=" + state.clientId);
    renderWorkspaceSidebar();
  }

  async function handleLogout() {
    await api("auth.php?action=logout", { method: "POST", body: {} });
    window.location.href = baseUrl + "/login";
  }

  // ================= GLOBAL: CLIENTS =================
  function relativeTime(dateStr) {
    if (!dateStr) return "Updated recently";
    const d = new Date(dateStr.replace(" ", "T"));
    if (isNaN(d.getTime())) return "Updated " + String(dateStr).slice(0, 10);
    const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
    if (diffSec < 60) return "Updated just now";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `Updated ${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `Updated ${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return "Updated yesterday";
    if (days < 30) return `Updated ${days} days ago`;
    return "Updated " + String(dateStr).slice(0, 10);
  }

  async function renderClients() {
    exitDesignFocusMode();
    state.mode = "global";
    state.globalNav = "clients";
    state.editorCtrl = null;
    state.isDirty = false;
    setDirty(false, null, null);
    syncUrl();
    renderGlobalSidebar();
    setTopbar("Clients", null, `<button type="button" class="btn btn-primary btn-sm" id="btn-add-client">+ Add Client</button>`);
    contentEl.innerHTML = skeletonHtml("cards");

    const { clients } = await api("clients.php?status=all");
    let statusFilter = "active"; // active | all | archived
    let viewMode = localStorage.getItem("dct_clients_view") || "cards"; // cards | table
    let sortBy = "recent"; // recent | az | leads
    let tableSortCol = "updated"; // name | cards | visitors | leads | updated
    let tableSortDir = "desc";
    let searchQuery = "";
    const selectedIds = new Set();

    const activeClients = clients.filter((c) => c.status !== "archived");
    const archivedClients = clients.filter((c) => c.status === "archived");
    const totalCards = activeClients.reduce((sum, c) => sum + Number(c.card_count || 0), 0);
    const totalVisitors = activeClients.reduce((sum, c) => sum + Number(c.visitor_count || 0), 0);
    const visitors7d = activeClients.reduce((sum, c) => sum + Number(c.visitors_7d || 0), 0);
    const totalLeads = activeClients.reduce((sum, c) => sum + Number(c.lead_count || 0), 0);
    const leads7d = activeClients.reduce((sum, c) => sum + Number(c.leads_7d || 0), 0);
    const firstActiveId = activeClients[0] ? Number(activeClients[0].id) : null;

    contentEl.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card is-clickable" id="kpi-clients" title="Show active clients">
          <div class="kpi-label">Active Clients</div>
          <div class="kpi-val">${activeClients.length}</div>
          <div class="kpi-sub">${archivedClients.length} archived</div>
        </div>
        <div class="kpi-card is-clickable" id="kpi-cards" title="View cards">
          <div class="kpi-label">Total Cards</div>
          <div class="kpi-val">${totalCards}</div>
          <div class="kpi-sub">Across ${activeClients.length} client(s)</div>
        </div>
        <div class="kpi-card ${firstActiveId ? "is-clickable" : ""}" id="kpi-visitors" title="${firstActiveId ? "Open visitor activity" : ""}">
          <div class="kpi-label">Total Visitors</div>
          <div class="kpi-val">${totalVisitors}</div>
          <div class="kpi-sub">${visitors7d} in last 7 days</div>
        </div>
        <div class="kpi-card ${firstActiveId ? "is-clickable" : ""}" id="kpi-leads" title="${firstActiveId ? "Open leads" : ""}">
          <div class="kpi-label">Total Leads</div>
          <div class="kpi-val">${totalLeads}</div>
          <div class="kpi-sub">${leads7d} in last 7 days</div>
        </div>
      </div>

      <div class="card">
        <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;flex:1;min-width:260px;">
            <input class="input" id="client-search" placeholder="Search clients..." style="max-width:260px;" aria-label="Search clients">
            <div class="seg-filter" role="tablist" aria-label="Filter clients by status">
              <button type="button" class="seg-filter-btn active" data-sfilter="active">Active (${activeClients.length})</button>
              <button type="button" class="seg-filter-btn" data-sfilter="all">All (${clients.length})</button>
              <button type="button" class="seg-filter-btn" data-sfilter="archived">Archived (${archivedClients.length})</button>
            </div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <select class="select" id="client-sort" style="width:auto;" aria-label="Sort clients">
              <option value="recent">Sort: Recent</option>
              <option value="az">Sort: A–Z</option>
              <option value="leads">Sort: Most Leads</option>
            </select>
            <div class="seg-filter" role="group" aria-label="Clients view mode">
              <button type="button" class="seg-filter-btn ${viewMode === "cards" ? "active" : ""}" data-cview="cards">Cards</button>
              <button type="button" class="seg-filter-btn ${viewMode === "table" ? "active" : ""}" data-cview="table">Table</button>
            </div>
          </div>
        </div>
        <div class="bulk-bar" id="clients-bulk-bar">
          <span id="clients-bulk-count">0 selected</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="clients-bulk-clear">Clear</button>
            <button type="button" class="btn btn-danger btn-sm" id="clients-bulk-archive">Archive Selected</button>
          </div>
        </div>
        <div id="clients-body"></div>
      </div>`;

    const bodyEl = document.getElementById("clients-body");
    const bulkBar = document.getElementById("clients-bulk-bar");
    const bulkCount = document.getElementById("clients-bulk-count");

    function updateBulkBar() {
      bulkBar.classList.toggle("is-visible", viewMode === "table" && selectedIds.size > 0);
      bulkCount.textContent = `${selectedIds.size} selected`;
    }

    function applyFilters() {
      const q = searchQuery.toLowerCase();
      const filtered = clients.filter((c) => {
        if (statusFilter === "active" && c.status === "archived") return false;
        if (statusFilter === "archived" && c.status !== "archived") return false;
        if (q && !(c.name + " " + (c.category || "") + " " + (c.email || "")).toLowerCase().includes(q)) return false;
        return true;
      });

      filtered.sort((a, b) => {
        if (viewMode === "table") {
          const dir = tableSortDir === "asc" ? 1 : -1;
          if (tableSortCol === "name") return a.name.localeCompare(b.name) * dir;
          if (tableSortCol === "cards") return (Number(a.card_count || 0) - Number(b.card_count || 0)) * dir;
          if (tableSortCol === "visitors") return (Number(a.visitor_count || 0) - Number(b.visitor_count || 0)) * dir;
          if (tableSortCol === "leads") return (Number(a.lead_count || 0) - Number(b.lead_count || 0)) * dir;
          return String(a.updated_at || a.created_at || "").localeCompare(String(b.updated_at || b.created_at || "")) * dir;
        }
        if (sortBy === "az") return a.name.localeCompare(b.name);
        if (sortBy === "leads") return Number(b.lead_count || 0) - Number(a.lead_count || 0);
        return String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || ""));
      });

      updateBulkBar();
      drawClients(filtered);
    }

    function bindClientActions() {
      bodyEl.querySelectorAll("[data-row-client]").forEach((el) => el.addEventListener("click", (e) => {
        if (e.target.closest("button, a, input, label, .menu-wrap")) return;
        openWorkspace(Number(el.getAttribute("data-row-client")), "overview");
      }));
      bodyEl.querySelectorAll("[data-open-ws]").forEach((b) => b.addEventListener("click", () => {
        openWorkspace(Number(b.getAttribute("data-open-ws")), "overview");
      }));
      bodyEl.querySelectorAll("[data-copy-url]").forEach((b) => b.addEventListener("click", () => {
        const full = window.location.origin + b.getAttribute("data-copy-url");
        navigator.clipboard.writeText(full).then(() => toast("Card link copied"));
      }));
      bodyEl.querySelectorAll("[data-menu-btn]").forEach((b) => b.addEventListener("click", (e) => {
        e.stopPropagation();
        const wrap = b.closest(".menu-wrap");
        const menu = wrap.querySelector(".menu-dropdown");
        const isOpen = menu.classList.contains("open");
        bodyEl.querySelectorAll(".menu-dropdown.open").forEach((m) => m.classList.remove("open"));
        if (!isOpen) menu.classList.add("open");
      }));
      bodyEl.querySelectorAll("[data-dup-client]").forEach((b) => b.addEventListener("click", async () => {
        await api(`clients.php?id=${b.getAttribute("data-dup-client")}&action=duplicate`, { method: "POST", body: {} });
        toast("Client duplicated");
        renderClients();
      }));
      bodyEl.querySelectorAll("[data-archive-client]").forEach((b) => b.addEventListener("click", async () => {
        const ok = await confirmDialog("Archive Client", `Archive "${b.getAttribute("data-client-name")}"? Their cards will remain hidden from the active list.`, "Archive Client");
        if (!ok) return;
        await api("clients.php?id=" + b.getAttribute("data-archive-client"), { method: "DELETE" });
        toast("Client archived");
        renderClients();
      }));
      bodyEl.querySelectorAll("[data-restore-client]").forEach((b) => b.addEventListener("click", async () => {
        const ok = await confirmDialog("Restore Client", `Restore "${b.getAttribute("data-client-name")}" back to Active?`, "Restore Client", false);
        if (!ok) return;
        await api("clients.php?id=" + b.getAttribute("data-restore-client"), { method: "PUT", body: { status: "active" } });
        toast("Client restored");
        renderClients();
      }));
      bodyEl.querySelectorAll("[data-del-client]").forEach((b) => b.addEventListener("click", async () => {
        const cid = b.getAttribute("data-del-client");
        const cname = b.getAttribute("data-client-name") || "";
        const ok = await confirmDialog(
          "Delete Client Permanently",
          `Permanently delete "${cname}" along with all its digital cards, analytics, leads, and portal logins? This cannot be undone.`,
          "Delete Permanently"
        );
        if (!ok) return;
        await api(`clients.php?id=${cid}&action=delete_permanent`, {
          method: "POST",
          body: { confirm: true, confirm_name: cname },
        });
        toast("Client deleted");
        renderClients();
      }));
    }

    function drawClients(list) {
      if (!list.length) {
        const isFirst = clients.length === 0;
        bodyEl.innerHTML = `<div style="padding:24px;">
          <div class="empty-state">
            <div class="empty-icon" style="width:56px;height:56px;border-radius:14px;">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
            </div>
            <h3>${isFirst ? "Create your first client" : "No matching clients"}</h3>
            <p>${isFirst ? "Set up a client profile, pick a card template, and launch their digital card in 3 quick steps." : "Try adjusting your search or status filter."}</p>
            <button type="button" class="btn btn-primary btn-sm" id="empty-add-client">${isFirst ? "Add your first client" : "+ Add Client"}</button>
          </div>
        </div>`;
        const eb = document.getElementById("empty-add-client");
        if (eb) eb.addEventListener("click", openAddClientWizard);
        return;
      }

      const copySvg = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
      const dotsSvg = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';

      if (viewMode === "cards") {
        bodyEl.innerHTML = `<div class="client-grid">${list.map((c) => {
          const pubSlug = c.primary_published_slug || "";
          const pubUrl = pubSlug ? `${baseUrl}/card/${pubSlug}` : "";
          const badgeCls = c.status === "active" ? "badge-green" : "badge-slate";
          const logoSrc = c.logo_url ? (baseUrl + "/" + c.logo_url.replace(/^\//, "")) : baseUrl + "/logo.png";
          const updatedStr = c.updated_at || c.created_at || "";
          return `
          <div class="client-card" data-row-client="${c.id}">
            <div class="client-card-head">
              <div class="client-card-brand">
                <img class="client-card-logo" src="${esc(logoSrc)}" alt="">
                <div style="min-width:0;">
                  <div class="client-card-title">${esc(c.name)}</div>
                  <div class="client-card-sub">${esc(c.category || c.email || "General Business")}</div>
                </div>
              </div>
              <span class="badge ${badgeCls}">${esc(c.status)}</span>
            </div>
            <div class="client-card-stats">
              <div><div class="client-card-stat-lbl">Cards</div><div class="client-card-stat-val">${Number(c.card_count || 0)}</div></div>
              <div><div class="client-card-stat-lbl">Visitors</div><div class="client-card-stat-val">${Number(c.visitor_count || 0)}</div></div>
              <div><div class="client-card-stat-lbl">Leads</div><div class="client-card-stat-val">${Number(c.lead_count || 0)}</div></div>
            </div>
            <div class="client-card-meta">
              ${pubUrl ? `
                <div class="client-url-row">
                  <span class="mono client-url-text">/card/${esc(pubSlug)}</span>
                  <button type="button" class="copy-icon-btn" data-copy-url="${esc(pubUrl)}" title="Copy public card URL" aria-label="Copy public card URL">${copySvg}</button>
                </div>` : `<span>No published card</span>`}
              <span title="${esc(updatedStr)}">${esc(relativeTime(updatedStr))}</span>
            </div>
            <div class="client-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-ws="${c.id}">Open Workspace</button>
              ${pubUrl
                ? `<a class="btn btn-ghost btn-sm" href="${esc(pubUrl)}" target="_blank" rel="noopener" title="Open public card" aria-label="Open public card">${SVG.external}</a>`
                : `<button type="button" class="btn btn-ghost btn-sm" disabled title="No published card yet" aria-label="Open public card (unavailable)">${SVG.external}</button>`}
              <div class="menu-wrap">
                <button type="button" class="menu-btn" data-menu-btn="${c.id}" aria-label="More actions" aria-haspopup="true">${dotsSvg}</button>
                <div class="menu-dropdown" role="menu">
                  <button type="button" class="menu-item" role="menuitem" data-dup-client="${c.id}">Duplicate Client</button>
                  ${c.status !== "archived"
                    ? `<button type="button" class="menu-item is-danger" role="menuitem" data-archive-client="${c.id}" data-client-name="${esc(c.name)}">Archive Client</button>`
                    : `<button type="button" class="menu-item" role="menuitem" data-restore-client="${c.id}" data-client-name="${esc(c.name)}">Restore Client</button>`}
                  <button type="button" class="menu-item is-danger" role="menuitem" data-del-client="${c.id}" data-client-name="${esc(c.name)}">Delete Client</button>
                </div>
              </div>
            </div>
          </div>`;
        }).join("")}</div>`;
        bindClientActions();
        return;
      }

      const sortArrow = (col) => tableSortCol === col ? (tableSortDir === "asc" ? "↑" : "↓") : "";
      const allChecked = list.length > 0 && list.every((c) => selectedIds.has(Number(c.id)));
      bodyEl.innerHTML = `
        <div class="table-wrap">
          <table class="saas-table">
            <thead>
              <tr>
                <th style="width:36px;"><input type="checkbox" id="clients-select-all" aria-label="Select all clients" ${allChecked ? "checked" : ""}></th>
                <th><button type="button" class="th-sort" data-tsort="name">Client ${sortArrow("name")}</button></th>
                <th><button type="button" class="th-sort" data-tsort="cards">Cards ${sortArrow("cards")}</button></th>
                <th><button type="button" class="th-sort" data-tsort="visitors">Visitors ${sortArrow("visitors")}</button></th>
                <th><button type="button" class="th-sort" data-tsort="leads">Leads ${sortArrow("leads")}</button></th>
                <th>Status</th>
                <th><button type="button" class="th-sort" data-tsort="updated">Updated ${sortArrow("updated")}</button></th>
                <th class="is-right">Actions</th>
              </tr>
            </thead>
            <tbody>${list.map((c) => {
              const pubSlug = c.primary_published_slug || "";
              const pubUrl = pubSlug ? `${baseUrl}/card/${pubSlug}` : "";
              const badgeCls = c.status === "active" ? "badge-green" : "badge-slate";
              const logoSrc = c.logo_url ? (baseUrl + "/" + c.logo_url.replace(/^\//, "")) : baseUrl + "/logo.png";
              const updatedStr = c.updated_at || c.created_at || "";
              return `
              <tr class="is-clickable" data-row-client="${c.id}">
                <td><input type="checkbox" class="client-row-chk" data-chk-id="${c.id}" aria-label="Select ${esc(c.name)}" ${selectedIds.has(Number(c.id)) ? "checked" : ""}></td>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <img class="client-card-logo" src="${esc(logoSrc)}" alt="" style="width:36px;height:36px;border-radius:8px;">
                    <div>
                      <div style="font-weight:700;color:var(--ink);">${esc(c.name)}</div>
                      <div style="font-size:12px;color:var(--muted);">${esc(c.category || c.email || "General Business")}</div>
                    </div>
                  </div>
                </td>
                <td><b>${Number(c.card_count || 0)}</b></td>
                <td>${Number(c.visitor_count || 0)}</td>
                <td>${Number(c.lead_count || 0)}</td>
                <td><span class="badge ${badgeCls}">${esc(c.status)}</span></td>
                <td style="font-size:12px;color:var(--muted);" title="${esc(updatedStr)}">${esc(relativeTime(updatedStr))}</td>
                <td class="is-right">
                  <div style="display:inline-flex;gap:6px;align-items:center;">
                    <button type="button" class="btn btn-primary btn-sm" data-open-ws="${c.id}">Open Workspace</button>
                    ${pubUrl
                      ? `<a class="btn btn-ghost btn-sm" href="${esc(pubUrl)}" target="_blank" rel="noopener" title="Open public card" aria-label="Open public card">${SVG.external}</a>`
                      : `<button type="button" class="btn btn-ghost btn-sm" disabled title="No published card yet" aria-label="Open public card (unavailable)">${SVG.external}</button>`}
                    <div class="menu-wrap">
                      <button type="button" class="menu-btn" data-menu-btn="${c.id}" aria-label="More actions" aria-haspopup="true">${dotsSvg}</button>
                      <div class="menu-dropdown" role="menu">
                        <button type="button" class="menu-item" role="menuitem" data-dup-client="${c.id}">Duplicate Client</button>
                        ${c.status !== "archived"
                          ? `<button type="button" class="menu-item is-danger" role="menuitem" data-archive-client="${c.id}" data-client-name="${esc(c.name)}">Archive Client</button>`
                          : `<button type="button" class="menu-item" role="menuitem" data-restore-client="${c.id}" data-client-name="${esc(c.name)}">Restore Client</button>`}
                        <button type="button" class="menu-item is-danger" role="menuitem" data-del-client="${c.id}" data-client-name="${esc(c.name)}">Delete Client</button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>`;
            }).join("")}</tbody>
          </table>
        </div>`;

      bodyEl.querySelectorAll("[data-tsort]").forEach((btn) => btn.addEventListener("click", () => {
        const col = btn.getAttribute("data-tsort");
        if (tableSortCol === col) tableSortDir = tableSortDir === "asc" ? "desc" : "asc";
        else { tableSortCol = col; tableSortDir = col === "name" ? "asc" : "desc"; }
        applyFilters();
      }));

      const selAll = document.getElementById("clients-select-all");
      if (selAll) {
        selAll.addEventListener("change", () => {
          list.forEach((c) => selAll.checked ? selectedIds.add(Number(c.id)) : selectedIds.delete(Number(c.id)));
          applyFilters();
        });
      }
      bodyEl.querySelectorAll(".client-row-chk").forEach((chk) => chk.addEventListener("change", () => {
        const cid = Number(chk.getAttribute("data-chk-id"));
        if (chk.checked) selectedIds.add(cid);
        else selectedIds.delete(cid);
        updateBulkBar();
      }));
      bindClientActions();
    }

    applyFilters();

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".menu-wrap")) {
        bodyEl.querySelectorAll(".menu-dropdown.open").forEach((m) => m.classList.remove("open"));
      }
    });

    document.getElementById("kpi-clients").addEventListener("click", () => {
      statusFilter = "active";
      contentEl.querySelectorAll("[data-sfilter]").forEach((x) => x.classList.toggle("active", x.getAttribute("data-sfilter") === "active"));
      applyFilters();
    });
    document.getElementById("kpi-cards").addEventListener("click", () => {
      if (firstActiveId) openWorkspace(firstActiveId, "preview");
    });
    if (firstActiveId) {
      document.getElementById("kpi-visitors").addEventListener("click", () => openWorkspace(firstActiveId, "activity"));
      document.getElementById("kpi-leads").addEventListener("click", () => openWorkspace(firstActiveId, "leads"));
    }

    document.getElementById("client-search").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      applyFilters();
    });
    document.getElementById("client-sort").addEventListener("change", (e) => {
      sortBy = e.target.value;
      applyFilters();
    });
    contentEl.querySelectorAll("[data-sfilter]").forEach((btn) => btn.addEventListener("click", () => {
      statusFilter = btn.getAttribute("data-sfilter");
      contentEl.querySelectorAll("[data-sfilter]").forEach((x) => x.classList.toggle("active", x === btn));
      applyFilters();
    }));
    contentEl.querySelectorAll("[data-cview]").forEach((btn) => btn.addEventListener("click", () => {
      viewMode = btn.getAttribute("data-cview");
      localStorage.setItem("dct_clients_view", viewMode);
      contentEl.querySelectorAll("[data-cview]").forEach((x) => x.classList.toggle("active", x === btn));
      applyFilters();
    }));
    document.getElementById("clients-bulk-clear").addEventListener("click", () => {
      selectedIds.clear();
      applyFilters();
    });
    document.getElementById("clients-bulk-archive").addEventListener("click", async () => {
      const ids = Array.from(selectedIds);
      if (!ids.length) return;
      const ok = await confirmDialog("Archive Selected Clients", `Archive ${ids.length} selected client(s)?`, "Archive Selected");
      if (!ok) return;
      await Promise.all(ids.map((id) => api("clients.php?id=" + id, { method: "DELETE" })));
      toast(`${ids.length} client(s) archived`);
      renderClients();
    });
    document.getElementById("btn-add-client").addEventListener("click", () => openAddClientWizard());
  }

  async function openAddClientWizard(preselectedTplId = null) {
    const { templates } = await api("templates.php");
    const m = openModal("Add New Client", `<div id="wiz-mount"></div>`);
    const mount = m.querySelector("#wiz-mount");
    let step = 1;
    const formState = {
      name: "", category: "", contact_person: "", email: "", phone: "", website: "",
      logo_url: "", template_id: preselectedTplId != null ? String(preselectedTplId) : (templates[0] ? String(templates[0].id) : ""), card_slug: "",
    };

    function slugifyLocal(s) {
      return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function renderStep() {
      const stepsHtml = `
        <div class="stepper-head">
          <div class="stepper-step ${step === 1 ? "active" : "done"}"><span class="stepper-num">1</span> Business details</div>
          <div class="stepper-step ${step === 2 ? "active" : (step > 2 ? "done" : "")}"><span class="stepper-num">2</span> Pick template</div>
          <div class="stepper-step ${step === 3 ? "active" : ""}"><span class="stepper-num">3</span> Create card</div>
        </div>`;

      if (step === 1) {
        mount.innerHTML = `${stepsHtml}
          <form id="wiz-step1">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div class="field"><label>Business Name *</label><input class="input" name="name" required placeholder="e.g. Stelanore Global" value="${esc(formState.name)}"></div>
              <div class="field"><label>Category</label><input class="input" name="category" placeholder="e.g. Beauty & Wellness" value="${esc(formState.category)}"></div>
              <div class="field"><label>Contact Person</label><input class="input" name="contact_person" placeholder="Full name" value="${esc(formState.contact_person)}"></div>
              <div class="field"><label>Email</label><input class="input" type="email" name="email" placeholder="e.g. info@company.com" value="${esc(formState.email)}"></div>
              <div class="field"><label>Phone</label><input class="input" name="phone" placeholder="+91 98765 43210" value="${esc(formState.phone)}"></div>
              <div class="field"><label>Website</label><input class="input" name="website" placeholder="https://company.com" value="${esc(formState.website)}"></div>
            </div>
            <div class="field"><label>Client Logo</label>
              <div style="display:flex;gap:8px;align-items:center;">
                <input class="input mono" name="logo_url" id="wiz-logo-inp" placeholder="Optional logo path" value="${esc(formState.logo_url)}">
                <button type="button" class="btn btn-ghost btn-sm" id="wiz-upload-logo">Upload</button>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
              <button type="button" class="btn btn-ghost btn-sm" id="wiz-cancel">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">Next: Pick Template <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button>
            </div>
          </form>`;
        mount.querySelector("#wiz-cancel").addEventListener("click", () => m.remove());
        mount.querySelector("#wiz-upload-logo").addEventListener("click", () => {
          const inp = document.createElement("input");
          inp.type = "file";
          inp.accept = "image/*";
          inp.onchange = async () => {
            if (!inp.files || !inp.files[0]) return;
            const fd = new FormData();
            fd.append("file", inp.files[0]);
            const r = await fetch(baseUrl + "/api/media.php", { method: "POST", headers: { "X-CSRF-Token": csrf }, body: fd });
            const j = await r.json();
            if (j.ok) {
              formState.logo_url = j.asset.file_path;
              mount.querySelector("#wiz-logo-inp").value = formState.logo_url;
              toast("Logo uploaded");
            }
          };
          inp.click();
        });
        mount.querySelector("#wiz-step1").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          Object.assign(formState, fd);
          if (!formState.card_slug) formState.card_slug = slugifyLocal(formState.name);
          step = 2;
          renderStep();
        });
      } else if (step === 2) {
        mount.innerHTML = `${stepsHtml}
          <div class="tpl-pick-grid">
            ${templates.map((t) => `
              <button type="button" class="tpl-pick-card ${String(formState.template_id) === String(t.id) ? "selected" : ""}" data-pick-tpl="${t.id}">
                <b style="font-size:13.5px;color:var(--ink);">${esc(t.name)}</b>
                <span style="font-size:12px;color:var(--muted);">${esc(t.category || "General")} · v${esc(t.current_version)}</span>
              </button>`).join("")}
            <button type="button" class="tpl-pick-card ${formState.template_id === "" ? "selected" : ""}" data-pick-tpl="">
              <b style="font-size:13.5px;color:var(--ink);">Skip for now</b>
              <span style="font-size:12px;color:var(--muted);">Assign a template later</span>
            </button>
          </div>
          <div class="field"><label>Public Card Slug</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix">/card/</span>
              <input id="wiz-slug-inp" value="${esc(formState.card_slug)}" placeholder="client-card-slug">
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">
            <button type="button" class="btn btn-ghost btn-sm" id="wiz-back"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg> Back</button>
            <button type="button" class="btn btn-primary btn-sm" id="wiz-next">Next: Review &amp; Create <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button>
          </div>`;
        mount.querySelectorAll("[data-pick-tpl]").forEach((b) => b.addEventListener("click", () => {
          formState.template_id = b.getAttribute("data-pick-tpl");
          mount.querySelectorAll("[data-pick-tpl]").forEach((x) => x.classList.toggle("selected", x === b));
        }));
        mount.querySelector("#wiz-back").addEventListener("click", () => { step = 1; renderStep(); });
        mount.querySelector("#wiz-next").addEventListener("click", () => {
          formState.card_slug = mount.querySelector("#wiz-slug-inp").value.trim();
          step = 3;
          renderStep();
        });
      } else {
        const pickedTpl = templates.find((t) => String(t.id) === String(formState.template_id));
        mount.innerHTML = `${stepsHtml}
          <div class="card card-pad" style="background:var(--surface-alt);margin-bottom:14px;">
            <div style="font-size:13px;font-weight:700;color:var(--ink);margin-bottom:6px;">${esc(formState.name)}</div>
            <div style="font-size:12.5px;color:var(--muted);line-height:1.6;">
              Category: <b>${esc(formState.category || "General")}</b><br>
              Template: <b>${esc(pickedTpl ? pickedTpl.name : "None (assign later)")}</b><br>
              Public URL: <span class="mono">/card/${esc(formState.card_slug || slugifyLocal(formState.name) || "auto")}</span>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="wiz-back2"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg> Back</button>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="wiz-create-only">Create Client</button>
              <button type="button" class="btn btn-primary btn-sm" id="wiz-create-open">Create &amp; Open Design</button>
            </div>
          </div>`;
        mount.querySelector("#wiz-back2").addEventListener("click", () => { step = 2; renderStep(); });
        async function submitWizard(openDesign) {
          const btnOnly = mount.querySelector("#wiz-create-only");
          const btnOpen = mount.querySelector("#wiz-create-open");
          btnOnly.disabled = true;
          btnOpen.disabled = true;
          try {
            const payload = { ...formState, status: "active", slug: formState.card_slug, create_card: !!formState.template_id };
            const res = await api("clients.php", { method: "POST", body: payload });
            m.remove();
            toast("Client created");
            if (openDesign && res.card_id) openWorkspace(res.id, "design", res.card_id);
            else openWorkspace(res.id, "overview", res.card_id || null);
          } catch (err) {
            btnOnly.disabled = false;
            btnOpen.disabled = false;
            toast(err.message || "Failed to create client");
          }
        }
        mount.querySelector("#wiz-create-only").addEventListener("click", () => submitWizard(false));
        mount.querySelector("#wiz-create-open").addEventListener("click", () => submitWizard(true));
      }
    }

    renderStep();
  }

  async function renderAddClientPage() {
    openAddClientWizard();
    renderClients();
  }

  // ================= CLIENT WORKSPACE =================
  async function openWorkspace(clientId, page = "overview", cardId = null) {
    state.mode = "workspace";
    state.clientId = clientId;
    state.wsPage = page;
    state.isDirty = false;
    state.editorCtrl = null;
    state.pendingSaveFn = null;

    state.wsData = await api("clients.php?id=" + clientId);
    const cards = state.wsData.cards || [];
    state.cardId = cardId && cards.some((x) => Number(x.id) === Number(cardId))
      ? Number(cardId)
      : (cards[0] ? Number(cards[0].id) : null);

    loadWorkspacePage(state.wsPage);
  }

  async function openNewCardModal(client) {
    const { templates } = await api("templates.php");
    const m = openModal("Create Digital Card", `
      <form id="new-card-form">
        <div class="field"><label>Card Name *</label><input class="input" name="name" required value="${esc(client.name)} Card"></div>
        <div class="field"><label>URL Slug</label><input class="input mono" name="slug" placeholder="auto-generated-if-empty"></div>
        <div class="field"><label>Master Template</label>
          <select class="select" name="template_id">
            ${templates.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}
          </select>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Create Card</button>
      </form>`);
    m.querySelector("#new-card-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target).entries());
      const res = await api("cards.php", { method: "POST", body: { client_id: state.clientId, ...fd } });
      m.remove();
      toast("Digital card created");
      openWorkspace(state.clientId, "design", res.id);
    });
  }

  function enterDesignFocusMode() {
    document.body.classList.add("design-focus-mode");
    sidebarEl.classList.add("is-collapsed");
    document.body.classList.add("sidebar-is-collapsed");
  }

  function exitDesignFocusMode() {
    if (state.editorCtrl && state.editorCtrl.destroy) {
      state.editorCtrl.destroy();
    }
    state.editorCtrl = null;
    document.body.classList.remove("design-focus-mode");
    const savedCollapsed = localStorage.getItem("dct_sidebar_collapsed") === "1";
    sidebarEl.classList.toggle("is-collapsed", savedCollapsed);
    document.body.classList.toggle("sidebar-is-collapsed", savedCollapsed);
  }

  async function loadWorkspacePage(page) {
    if (state.isDirty && page !== state.wsPage) {
      const ok = await confirmDialog("Unsaved Changes", "You have unsaved changes on this page. Leave without saving?", "Leave Page");
      if (!ok) return;
    }
    exitDesignFocusMode();
    if (document.activeElement && document.activeElement.closest(".sidebar")) {
      document.activeElement.blur();
    }
    state.wsPage = page;
    setDirty(false, null, null);
    syncUrl();
    renderWorkspaceSidebar();

    const cards = state.wsData.cards || [];
    const activeCard = cards.find((x) => Number(x.id) === Number(state.cardId)) || null;
    const liveBtn = activeCard
      ? `<button type="button" class="btn btn-ghost btn-sm" id="tb-live-preview">${SVG.preview} Live Preview</button>`
      : "";

    const bindLiveBtn = () => {
      const b = document.getElementById("tb-live-preview");
      if (b) b.addEventListener("click", () => loadWorkspacePage("preview"));
    };

    if (page === "overview") {
      setTopbar("Overview", activeCard, liveBtn);
      bindLiveBtn();
      await renderOverviewPage(activeCard);
    } else if (page === "activity") {
      setTopbar("Activity & Actions", activeCard, `${liveBtn}`);
      bindLiveBtn();
      await renderActivityPage(activeCard);
    } else if (page === "leads") {
      setTopbar("Leads & Forms", activeCard, `${liveBtn}`);
      bindLiveBtn();
      await renderLeadsPage(activeCard);
    } else if (page === "design") {
      setTopbar("Design", activeCard, `${liveBtn}`);
      bindLiveBtn();
      await renderDesignPage(activeCard);
    } else if (page === "preview") {
      setTopbar("Preview & Share", activeCard, "");
      await renderPreviewPage(activeCard);
    } else if (page === "profile") {
      setTopbar("Client Profile", activeCard, `${liveBtn}`);
      bindLiveBtn();
      renderProfilePage();
    } else if (page === "form-fields") {
      setTopbar("Form Fields", activeCard, `${liveBtn}`);
      bindLiveBtn();
      await renderFormFieldsPage(activeCard);
    } else if (page === "permissions") {
      setTopbar("Permissions & Access", activeCard, `${liveBtn}`);
      bindLiveBtn();
      renderPermissionsPage();
    }
  }

  let ovAutoRefreshTimer = null;
  let ovAutoRefreshOn = localStorage.getItem("dct_ov_autorefresh") === "1";

  async function renderOverviewPage(card, chartDays = 7) {
    if (ovAutoRefreshTimer) {
      clearInterval(ovAutoRefreshTimer);
      ovAutoRefreshTimer = null;
    }
    contentEl.innerHTML = skeletonHtml("cards");
    const q = `client_id=${state.clientId}${card ? `&card_id=${card.id}` : ""}&days=${chartDays}`;
    const data = await api("analytics.php?" + q);
    const trends = data.trends || {};
    const series = data.daily_series || [];
    const actions = data.action_breakdown || [];
    const recentLeads = data.recent_leads || [];
    const publicUrl = card ? `${window.location.origin}${baseUrl}/card/${card.slug}` : "";
    const qrUrl = publicUrl ? `${publicUrl}?qr=1` : "";

    function trendHtml(val) {
      if (!val || val === "-" || val === "—") {
        return `<span class="ov-kpi-trend is-flat">0% vs prev ${chartDays}d</span>`;
      }
      const isNeg = String(val).startsWith("-");
      return `<span class="ov-kpi-trend ${isNeg ? "is-neg" : ""}">${esc(val)} vs prev ${chartDays}d</span>`;
    }

    function sparklineSvg(vals) {
      const nums = vals.length ? vals.map((v) => Number(v || 0)) : [0, 0, 0, 0, 0, 0, 0];
      const max = Math.max(1, ...nums);
      const w = 68, h = 24, pad = 2;
      const pts = nums.map((v, i) => {
        const x = nums.length === 1 ? w / 2 : pad + (i / (nums.length - 1)) * (w - pad * 2);
        const y = h - pad - ((v / max) * (h - pad * 2));
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      return `<svg class="ov-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true">
        <polyline fill="none" stroke="var(--brand)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
      </svg>`;
    }

    const viewSeries = series.map((s) => Number(s.views || 0));
    const visSeries = series.map((s) => Number(s.visitors || 0));
    const clickSeries = series.map((s) => Number(s.clicks || s.views || 0));
    const leadSeries = series.map((s) => Number(s.leads || 0));

    const maxViews = Math.max(1, ...viewSeries);
    const totalSeriesViews = viewSeries.reduce((sum, v) => sum + v, 0);

    const chartBody = totalSeriesViews > 0
      ? `<div class="ov-chart-bars" role="img" aria-label="Visitor traffic chart">
          ${series.map((s) => {
            const v = Number(s.views || 0);
            const pct = Math.max(4, Math.round((v / maxViews) * 100));
            return `<div class="ov-bar-col" title="${esc(s.date)}: ${v} view(s), ${Number(s.visitors || 0)} unique">
              <div class="ov-bar ${v === 0 ? "is-zero" : ""}" style="height:${v === 0 ? 4 : pct}%;"></div>
              <span class="ov-bar-lbl">${esc(s.label)}</span>
            </div>`;
          }).join("")}
        </div>`
      : `<div style="display:flex;align-items:center;justify-content:center;gap:20px;padding:22px 16px;flex-wrap:wrap;">
          ${qrUrl && window.CardQR ? `<div style="padding:8px;background:#fff;border:1px solid var(--border);border-radius:10px;box-shadow:var(--shadow-1);">${window.CardQR.toSvg(qrUrl, 98)}</div>` : ""}
          <div style="max-width:260px;">
            <div style="font-size:14px;font-weight:700;color:var(--ink);margin-bottom:4px;">No visitor traffic yet</div>
            <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;line-height:1.45;">Share your card link or scan this QR code to start recording visitor trends.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="ov-zero-copy" ${publicUrl ? "" : "disabled"}>Copy Link</button>
              <button type="button" class="btn btn-ghost btn-sm" id="ov-zero-share">Preview &amp; Share</button>
            </div>
          </div>
        </div>`;

    function channelIcon(label) {
      const l = String(label || "").toLowerCase();
      if (l.includes("whatsapp")) return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
      if (l.includes("call") || l.includes("phone")) return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
      if (l.includes("email") || l.includes("mail")) return SVG.leads;
      if (l.includes("website")) return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
      if (l.includes("vcf") || l.includes("save")) return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
      return SVG.activity;
    }

    const maxActionClicks = Math.max(1, ...actions.map((a) => Number(a.clicks || 0)));

    const clientObj = state.wsData?.client || {};
    const hasLogo = !!clientObj.logo_url;
    const isPublished = !!(card && card.status === "published");
    const hasTraffic = Number(data.kpis?.page_views || 0) > 0;
    const checklistItems = [
      { label: "Upload logo", done: hasLogo, page: "profile" },
      { label: "Add executives", done: !!card, page: "design" },
      { label: "Configure form", done: !!card, page: "form-fields" },
      { label: "Publish card", done: isPublished, page: "preview" },
      { label: "Share QR", done: hasTraffic, page: "preview" },
    ];
    const doneCount = checklistItems.filter((x) => x.done).length;
    const showChecklist = doneCount < checklistItems.length;

    contentEl.innerHTML = `
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">
        <div class="kpi-card">
          <div class="ov-kpi-top"><span class="kpi-label">Unique Visitors</span>${trendHtml(trends.unique_visitors)}</div>
          <div class="ov-kpi-row"><div class="kpi-val">${Number(data.kpis.unique_visitors || 0)}</div>${sparklineSvg(visSeries)}</div>
        </div>
        <div class="kpi-card">
          <div class="ov-kpi-top"><span class="kpi-label">Card Views</span>${trendHtml(trends.page_views)}</div>
          <div class="ov-kpi-row"><div class="kpi-val">${Number(data.kpis.page_views || 0)}</div>${sparklineSvg(viewSeries)}</div>
        </div>
        <div class="kpi-card">
          <div class="ov-kpi-top"><span class="kpi-label">Element Clicks</span>${trendHtml(trends.total_clicks)}</div>
          <div class="ov-kpi-row"><div class="kpi-val">${Number(data.kpis.total_clicks || 0)}</div>${sparklineSvg(clickSeries)}</div>
        </div>
        <div class="kpi-card">
          <div class="ov-kpi-top"><span class="kpi-label">Leads</span>${trendHtml(trends.total_leads)}</div>
          <div class="ov-kpi-row"><div class="kpi-val">${Number(data.kpis.total_leads || 0)}</div>${sparklineSvg(leadSeries)}</div>
        </div>
      </div>

      <div class="ov-main-grid">
        <div class="card card-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:15px;">Visitor Traffic</h3>
              <span style="font-size:12px;color:var(--muted);">Daily card views over the selected window</span>
            </div>
            <div class="seg-filter" role="tablist" aria-label="Traffic range">
              <button type="button" class="seg-filter-btn ${chartDays === 7 ? "active" : ""}" data-ov-days="7">Last 7 Days</button>
              <button type="button" class="seg-filter-btn ${chartDays === 30 ? "active" : ""}" data-ov-days="30">30 Days</button>
            </div>
          </div>
          ${chartBody}
        </div>

        <div class="card card-pad">
          <h3 style="font-size:15px;margin-bottom:4px;">Top Actions</h3>
          <p style="font-size:12px;color:var(--muted);margin:0 0 12px;">Ranked visitor interactions across contact channels</p>
          <div class="ov-action-list">
            ${actions.map((a) => {
              const cnt = Number(a.clicks || 0);
              const pct = cnt > 0 ? Math.max(8, Math.round((cnt / maxActionClicks) * 100)) : 0;
              return `
              <div class="ov-action-row">
                <div class="ov-action-head">
                  <span class="ov-action-name">${channelIcon(a.label)} ${esc(a.label)}</span>
                  <span class="mono" style="font-size:12px;font-weight:700;color:var(--ink);">${cnt}</span>
                </div>
                <div class="ov-action-bar-bg"><div class="ov-action-bar-fill" style="width:${pct}%;"></div></div>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="ov-bottom-grid">
        <div class="card">
          <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
            <div>
              <h3 style="font-size:15px;">Recent Leads</h3>
              <span style="font-size:12px;color:var(--muted);">Latest 5 form submissions</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="ov-view-all-leads">View all leads <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button>
          </div>
          <div class="table-wrap">
            <table class="saas-table">
              <thead><tr><th>Name</th><th>Form / Interest</th><th>Status</th><th class="is-right">Date</th></tr></thead>
              <tbody>
                ${recentLeads.length ? recentLeads.map((l) => `
                  <tr class="is-clickable" data-ov-lead="${l.id}">
                    <td><b>${esc(l.name || "Visitor")}</b></td>
                    <td style="font-size:12.5px;color:var(--muted);">${esc(l.interested_in || l.form_id || "Enquiry Form")}</td>
                    <td><span class="badge ${l.status === "new" ? "badge-green" : "badge-slate"}">${esc(l.status)}</span></td>
                    <td class="mono is-right" style="font-size:12px;color:var(--muted);">${esc((l.created_at || "").slice(0, 10))}</td>
                  </tr>`).join("") : `<tr><td colspan="4">${emptyStateHtml("No leads submitted yet", "Recent enquiries from your digital card will appear here.", "ov-lead-form-btn", "Configure Form Fields")}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card card-pad" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <h3 style="font-size:15px;margin-bottom:4px;">Quick Actions</h3>
            <p style="font-size:12px;color:var(--muted);margin:0 0 12px;">Jump directly to common card management tasks</p>
            <div class="ov-quick-grid">
              <button type="button" class="ov-quick-tile" id="ov-go-design">${SVG.design}<span>Edit Design</span></button>
              <button type="button" class="ov-quick-tile" id="ov-go-preview">${SVG.preview}<span>Preview &amp; Share</span></button>
              <button type="button" class="ov-quick-tile" id="ov-copy-link" ${publicUrl ? "" : "disabled"}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                <span>Copy Card Link</span>
              </button>
              <button type="button" class="ov-quick-tile" id="ov-go-forms">${SVG.forms}<span>Form Fields</span></button>
            </div>
          </div>
          <div class="ov-sync-bar">
            <span style="display:inline-flex;align-items:center;gap:6px;">
              Last synced: <span class="mono">${esc(data.synced_at || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</span>
              <button type="button" class="copy-icon-btn" id="ov-refresh-btn" title="Refresh overview" aria-label="Refresh overview">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </button>
            </span>
            <label class="switch" title="Auto-refresh every 30s">
              <input type="checkbox" id="ov-auto-refresh" ${ovAutoRefreshOn ? "checked" : ""}>
              <span class="switch-track"></span>
              <span>Auto</span>
            </label>
          </div>
        </div>
      </div>

      ${showChecklist ? `
        <div class="card card-pad ov-checklist">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <h3 style="font-size:15px;">Setup Checklist</h3>
              <span style="font-size:12px;color:var(--muted);">Complete these steps to launch your client's digital card</span>
            </div>
            <span class="badge badge-green">${doneCount} / ${checklistItems.length} complete</span>
          </div>
          <div class="ov-check-progress"><div class="ov-check-progress-fill" style="width:${Math.round((doneCount / checklistItems.length) * 100)}%;"></div></div>
          <div class="ov-check-list">
            ${checklistItems.map((it) => `
              <button type="button" class="ov-check-item ${it.done ? "done" : ""}" data-chk-page="${it.page}">
                <span style="display:inline-flex;align-items:center;">${it.done ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'}</span>
                <span>${esc(it.label)}</span>
              </button>`).join("")}
          </div>
        </div>` : ""}`;

    contentEl.querySelectorAll("[data-ov-days]").forEach((btn) => btn.addEventListener("click", () => {
      renderOverviewPage(card, Number(btn.getAttribute("data-ov-days")));
    }));
    const zc = document.getElementById("ov-zero-copy");
    if (zc) zc.addEventListener("click", () => {
      if (!publicUrl) return;
      navigator.clipboard.writeText(publicUrl);
      toast("Card link copied");
    });
    const zs = document.getElementById("ov-zero-share");
    if (zs) zs.addEventListener("click", () => loadWorkspacePage("preview"));
    const lfb = document.getElementById("ov-lead-form-btn");
    if (lfb) lfb.addEventListener("click", () => loadWorkspacePage("form-fields"));
    document.getElementById("ov-view-all-leads").addEventListener("click", () => loadWorkspacePage("leads"));
    document.getElementById("ov-go-design").addEventListener("click", () => loadWorkspacePage("design"));
    document.getElementById("ov-go-preview").addEventListener("click", () => loadWorkspacePage("preview"));
    document.getElementById("ov-go-forms").addEventListener("click", () => loadWorkspacePage("form-fields"));
    document.getElementById("ov-copy-link").addEventListener("click", () => {
      if (!publicUrl) return;
      navigator.clipboard.writeText(publicUrl);
      toast("Card link copied");
    });
    document.getElementById("ov-refresh-btn").addEventListener("click", () => renderOverviewPage(card, chartDays));
    document.getElementById("ov-auto-refresh").addEventListener("change", (e) => {
      ovAutoRefreshOn = e.target.checked;
      localStorage.setItem("dct_ov_autorefresh", ovAutoRefreshOn ? "1" : "0");
      if (ovAutoRefreshOn) {
        ovAutoRefreshTimer = setInterval(() => {
          if (state.mode === "workspace" && state.wsPage === "overview") renderOverviewPage(card, chartDays);
        }, 30000);
        toast("Auto-refresh enabled (30s)");
      } else if (ovAutoRefreshTimer) {
        clearInterval(ovAutoRefreshTimer);
        ovAutoRefreshTimer = null;
        toast("Auto-refresh disabled");
      }
    });
    if (ovAutoRefreshOn) {
      ovAutoRefreshTimer = setInterval(() => {
        if (state.mode === "workspace" && state.wsPage === "overview") renderOverviewPage(card, chartDays);
      }, 30000);
    }

    contentEl.querySelectorAll("[data-chk-page]").forEach((b) => b.addEventListener("click", () => {
      loadWorkspacePage(b.getAttribute("data-chk-page"));
    }));

    contentEl.querySelectorAll("[data-ov-lead]").forEach((tr) => tr.addEventListener("click", () => {
      const lid = Number(tr.getAttribute("data-ov-lead"));
      const item = recentLeads.find((x) => Number(x.id) === lid);
      if (!item) return;
      const m = openModal(esc(item.name || `Lead #${item.id}`), `
        <div style="display:grid;gap:8px;font-size:13px;margin-bottom:14px;">
          <div><span style="color:var(--muted);">Phone:</span> <b>${esc(item.phone || "Not provided")}</b></div>
          <div><span style="color:var(--muted);">Email:</span> <b>${esc(item.email || "Not provided")}</b></div>
          <div><span style="color:var(--muted);">Interest:</span> ${esc(item.interested_in || item.form_id || "Enquiry Form")}</div>
          <div><span style="color:var(--muted);">Status:</span> <span class="badge ${item.status === "new" ? "badge-green" : "badge-slate"}">${esc(item.status)}</span></div>
          ${item.message ? `<div style="padding-top:8px;border-top:1px solid var(--border);"><span style="color:var(--muted);display:block;margin-bottom:4px;">Message:</span>${esc(item.message)}</div>` : ""}
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="ov-open-leads-tab">Manage in Leads &amp; Forms</button>
        </div>`);
      m.querySelector("#ov-open-leads-tab").addEventListener("click", () => {
        m.remove();
        loadWorkspacePage("leads");
      });
    }));
  }

  async function renderActivityPage(card) {
    const EVENT_OPTIONS = [
      { key: "card_view", label: "Card View" },
      { key: "whatsapp_click", label: "WhatsApp" },
      { key: "phone_click", label: "Phone" },
      { key: "email_click", label: "Email" },
      { key: "website_click", label: "Website" },
      { key: "social_click", label: "Social" },
      { key: "element_click", label: "CTA / Element" },
      { key: "qr_visit", label: "QR Visit" },
      { key: "form_view", label: "Form View" },
      { key: "form_start", label: "Form Start" },
      { key: "form_submit", label: "Form Submit" },
      { key: "form_abandon", label: "Form Abandon" },
    ];

    const urlParams = new URLSearchParams(window.location.search);
    const filters = {
      range: urlParams.get("range") || "all",
      from: urlParams.get("from") || "",
      to: urlParams.get("to") || "",
      events: (urlParams.get("events") || "").split(",").filter(Boolean),
      device: urlParams.get("device") || "",
      sid: urlParams.get("sid") || "",
    };

    function computeDateBounds() {
      const today = new Date().toISOString().slice(0, 10);
      if (filters.range === "today") return { from: today, to: today };
      if (filters.range === "7d") {
        const d = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
        return { from: d, to: today };
      }
      if (filters.range === "30d") {
        const d = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
        return { from: d, to: today };
      }
      if (filters.range === "custom") return { from: filters.from, to: filters.to };
      return { from: "", to: "" };
    }

    function persistFiltersInUrl() {
      const u = new URL(window.location.href);
      ["range", "from", "to", "events", "device", "sid"].forEach((k) => u.searchParams.delete(k));
      if (filters.range !== "all") u.searchParams.set("range", filters.range);
      if (filters.range === "custom" && filters.from) u.searchParams.set("from", filters.from);
      if (filters.range === "custom" && filters.to) u.searchParams.set("to", filters.to);
      if (filters.events.length) u.searchParams.set("events", filters.events.join(","));
      if (filters.device) u.searchParams.set("device", filters.device);
      if (filters.sid) u.searchParams.set("sid", filters.sid);
      window.history.replaceState({}, "", u.toString());
    }

    function buildQueryString(offset = 0) {
      const bounds = computeDateBounds();
      const p = new URLSearchParams();
      p.set("client_id", String(state.clientId));
      if (card) p.set("card_id", String(card.id));
      if (bounds.from) p.set("from", bounds.from);
      if (bounds.to) p.set("to", bounds.to);
      if (filters.events.length) p.set("event_types", filters.events.join(","));
      if (filters.device) p.set("device", filters.device);
      if (filters.sid) p.set("session_id", filters.sid);
      p.set("limit", "50");
      p.set("offset", String(offset));
      return p.toString();
    }

    function eventIcon(type) {
      if (type === "whatsapp_click") return window.CardRenderer.icon("wa");
      if (type === "phone_click") return window.CardRenderer.icon("phone");
      if (type === "email_click") return window.CardRenderer.icon("mail");
      if (type === "website_click") return window.CardRenderer.icon("globe");
      if (type === "vcf_download") return window.CardRenderer.icon("download");
      if (type && type.startsWith("form_")) return SVG.forms;
      return SVG.activity;
    }

    function formatEventLabel(type) {
      const found = EVENT_OPTIONS.find((x) => x.key === type);
      return found ? found.label : type;
    }

    function eventBadgeClass(type) {
      if (type === "whatsapp_click" || type === "form_submit") return "badge-green";
      if (type === "card_view" || type === "qr_visit") return "badge-blue";
      if (type === "form_abandon") return "badge-red";
      if (type === "phone_click" || type === "email_click" || type === "website_click") return "badge-amber";
      return "badge-slate";
    }

    function dayGroupLabel(dateStr) {
      const dStr = String(dateStr || "").slice(0, 10);
      if (!dStr) return "Earlier";
      const today = new Date().toISOString().slice(0, 10);
      const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (dStr === today) return "Today";
      if (dStr === yest) return "Yesterday";
      return dStr;
    }

    const publicUrl = card ? `${window.location.origin}${baseUrl}/card/${card.slug}` : "";
    let allSessions = [];
    let currentOffset = 0;
    let isLivePaused = false;
    let liveTimer = null;

    contentEl.innerHTML = `
      <div class="act-filter-bar" id="act-filter-bar">
        <div class="act-filter-group">
          <select class="select" id="act-range" style="width:auto;" aria-label="Date range">
            <option value="all" ${filters.range === "all" ? "selected" : ""}>All Time</option>
            <option value="today" ${filters.range === "today" ? "selected" : ""}>Today</option>
            <option value="7d" ${filters.range === "7d" ? "selected" : ""}>Last 7 Days</option>
            <option value="30d" ${filters.range === "30d" ? "selected" : ""}>Last 30 Days</option>
            <option value="custom" ${filters.range === "custom" ? "selected" : ""}>Custom Range</option>
          </select>

          <div id="act-custom-dates" style="display:${filters.range === "custom" ? "flex" : "none"};gap:6px;align-items:center;">
            <input type="date" class="input" id="act-from" value="${esc(filters.from)}" style="width:auto;" aria-label="From date">
            <span style="font-size:12px;color:var(--muted);">to</span>
            <input type="date" class="input" id="act-to" value="${esc(filters.to)}" style="width:auto;" aria-label="To date">
          </div>

          <div class="act-multi-wrap" id="act-multi-wrap">
            <button type="button" class="select-trigger" id="act-multi-btn" aria-haspopup="true" aria-expanded="false">
              <span>Event Types ${filters.events.length ? `(${filters.events.length})` : "(All)"}</span>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="act-multi-menu" id="act-multi-menu">
              ${EVENT_OPTIONS.map((opt) => `
                <label class="act-multi-opt">
                  <input type="checkbox" value="${esc(opt.key)}" ${filters.events.includes(opt.key) ? "checked" : ""}>
                  <span>${esc(opt.label)}</span>
                </label>`).join("")}
            </div>
          </div>

          <select class="select" id="act-device" style="width:auto;" aria-label="Device filter">
            <option value="" ${filters.device === "" ? "selected" : ""}>All Devices</option>
            <option value="mobile" ${filters.device === "mobile" ? "selected" : ""}>Mobile</option>
            <option value="desktop" ${filters.device === "desktop" ? "selected" : ""}>Desktop</option>
            <option value="tablet" ${filters.device === "tablet" ? "selected" : ""}>Tablet</option>
          </select>

          <input class="input" id="act-sid" placeholder="Search session ID..." value="${esc(filters.sid)}" style="width:190px;" aria-label="Search by session ID">
          <button type="button" class="btn btn-ghost btn-sm" id="act-clear-filters">Clear filters</button>
        </div>

        <div class="act-filter-group">
          <a class="btn btn-ghost btn-sm" id="act-export-btn" href="#">Export CSV</a>
        </div>
      </div>

      <div class="kpi-grid-5" id="act-kpis"></div>

      <div class="card">
        <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <strong>Visitor Activity Timeline</strong>
            <span style="font-size:12px;color:var(--muted);margin-left:8px;" id="act-sess-count"></span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-green" id="act-live-pill"><span class="live-dot"></span>Live</span>
            <button type="button" class="btn btn-ghost btn-sm" id="act-live-toggle">Pause</button>
          </div>
        </div>
        <div id="act-sessions-list"></div>
        <div id="act-load-more-wrap" style="padding:14px;text-align:center;border-top:1px solid var(--border);display:none;">
          <button type="button" class="btn btn-ghost btn-sm" id="act-load-more">Load more sessions</button>
        </div>
      </div>`;

    const kpiBox = document.getElementById("act-kpis");
    const listBox = document.getElementById("act-sessions-list");
    const countLbl = document.getElementById("act-sess-count");
    const moreWrap = document.getElementById("act-load-more-wrap");
    const exportBtn = document.getElementById("act-export-btn");
    let lastTotalSessions = 0;

    exportBtn.addEventListener("click", () => {
      toast(`Exported ${lastTotalSessions} session(s) to CSV`);
    });

    async function fetchAndRender(append = false) {
      persistFiltersInUrl();
      if (!append) {
        currentOffset = 0;
        allSessions = [];
        listBox.innerHTML = `<div class="card-pad">${skeletonHtml("table")}</div>`;
      }
      const qs = buildQueryString(currentOffset);
      exportBtn.href = `${baseUrl}/api/analytics.php?${qs}&action=export`;
      const data = await api("analytics.php?" + qs);

      kpiBox.innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Unique Visitors</div><div class="kpi-val">${Number(data.kpis.unique_visitors || 0)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Card Views</div><div class="kpi-val">${Number(data.kpis.page_views || 0)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Element Clicks</div><div class="kpi-val">${Number(data.kpis.total_clicks || 0)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Submitted Leads</div><div class="kpi-val">${Number(data.kpis.total_leads || 0)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Abandoned Forms</div><div class="kpi-val">${Number(data.kpis.abandoned_forms || 0)}</div></div>`;

      allSessions = append ? allSessions.concat(data.sessions || []) : (data.sessions || []);
      lastTotalSessions = Number(data.total_sessions || 0);
      countLbl.textContent = `${lastTotalSessions} session(s)`;
      moreWrap.style.display = data.has_more ? "block" : "none";

      if (!allSessions.length) {
        listBox.innerHTML = `<div class="empty-state">
          <div class="empty-icon">${SVG.empty}</div>
          <h3>No visitor activity recorded</h3>
          <p>Events appear automatically after the published card is opened and visitors interact with it.</p>
          ${publicUrl ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
              <button type="button" class="btn btn-primary btn-sm" id="act-copy-link">Copy Card Link</button>
              <a class="btn btn-ghost btn-sm" href="${esc(publicUrl)}" target="_blank" rel="noopener">Open card in new tab ${SVG.external}</a>
            </div>` : ""}
        </div>`;
        const cb = document.getElementById("act-copy-link");
        if (cb) cb.addEventListener("click", () => {
          navigator.clipboard.writeText(publicUrl);
          toast("Card link copied");
        });
        return;
      }

      let lastDay = null;
      listBox.innerHTML = allSessions.map((sess, idx) => {
        const dayLbl = dayGroupLabel(sess.first_seen);
        const dayHeader = dayLbl !== lastDay ? `<div class="act-day-header">${esc(dayLbl)}</div>` : "";
        lastDay = dayLbl;
        const shortId = (sess.session_id || "").slice(0, 14);
        const evs = sess.events || [];
        return `${dayHeader}
          <div class="act-sess-row">
            <button type="button" class="act-sess-head" data-sess-toggle="${idx}" aria-expanded="false">
              <div class="act-sess-meta">
                <span class="mono" style="font-size:12.5px;font-weight:700;color:var(--ink);">${esc(shortId)}</span>
                <span class="badge badge-slate">${esc(sess.device || "desktop")}</span>
                <span class="badge badge-blue">${esc(sess.source || "direct")}</span>
                <span style="font-size:12px;color:var(--muted);">First seen: <span class="mono">${esc(sess.first_seen)}</span></span>
              </div>
              <div class="act-sess-right">
                <span class="badge badge-green">${Number(sess.event_count)} event(s)</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </div>
            </button>
            <div class="act-timeline" id="act-tl-${idx}">
              ${evs.map((ev) => `
                <div class="act-tl-item">
                  <span class="act-tl-ico">${eventIcon(ev.event_type)}</span>
                  <div>
                    <span class="badge ${eventBadgeClass(ev.event_type)}">${esc(formatEventLabel(ev.event_type))}</span>
                    ${ev.element_label ? `<div style="font-size:12px;color:var(--muted);margin-top:3px;">${esc(ev.element_label)}</div>` : ""}
                  </div>
                  <span class="mono" style="font-size:11.5px;color:var(--muted);">${esc(ev.created_at)}</span>
                </div>`).join("")}
            </div>
          </div>`;
      }).join("");

      listBox.querySelectorAll("[data-sess-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = btn.getAttribute("data-sess-toggle");
          const tl = document.getElementById("act-tl-" + idx);
          const open = tl.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(open));
        });
      });
    }

    document.getElementById("act-clear-filters").addEventListener("click", () => {
      filters.range = "all";
      filters.from = "";
      filters.to = "";
      filters.events = [];
      filters.device = "";
      filters.sid = "";
      document.getElementById("act-range").value = "all";
      document.getElementById("act-custom-dates").style.display = "none";
      document.getElementById("act-device").value = "";
      document.getElementById("act-sid").value = "";
      document.querySelectorAll("#act-multi-menu input[type=checkbox]").forEach((cb) => { cb.checked = false; });
      const lblSpan = document.querySelector("#act-multi-btn span");
      if (lblSpan) lblSpan.textContent = "Event Types (All)";
      fetchAndRender(false);
    });

    const liveToggleBtn = document.getElementById("act-live-toggle");
    const livePillEl = document.getElementById("act-live-pill");
    function startLivePoll() {
      if (liveTimer) clearInterval(liveTimer);
      liveTimer = setInterval(() => {
        if (!isLivePaused && state.mode === "workspace" && state.wsPage === "activity") {
          fetchAndRender(false);
        } else if (state.wsPage !== "activity") {
          clearInterval(liveTimer);
        }
      }, 15000);
    }
    liveToggleBtn.addEventListener("click", () => {
      isLivePaused = !isLivePaused;
      liveToggleBtn.textContent = isLivePaused ? "Resume" : "Pause";
      livePillEl.className = isLivePaused ? "badge badge-slate" : "badge badge-green";
      livePillEl.innerHTML = isLivePaused ? "Paused" : '<span class="live-dot"></span>Live';
    });
    startLivePoll();

    const rangeEl = document.getElementById("act-range");
    const customBox = document.getElementById("act-custom-dates");
    rangeEl.addEventListener("change", () => {
      filters.range = rangeEl.value;
      customBox.style.display = filters.range === "custom" ? "flex" : "none";
      if (filters.range !== "custom") fetchAndRender(false);
    });
    document.getElementById("act-from").addEventListener("change", (e) => { filters.from = e.target.value; fetchAndRender(false); });
    document.getElementById("act-to").addEventListener("change", (e) => { filters.to = e.target.value; fetchAndRender(false); });
    document.getElementById("act-device").addEventListener("change", (e) => { filters.device = e.target.value; fetchAndRender(false); });

    let sidTimer = null;
    document.getElementById("act-sid").addEventListener("input", (e) => {
      filters.sid = e.target.value.trim();
      clearTimeout(sidTimer);
      sidTimer = setTimeout(() => fetchAndRender(false), 300);
    });

    const multiBtn = document.getElementById("act-multi-btn");
    const multiMenu = document.getElementById("act-multi-menu");
    multiBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = multiMenu.classList.toggle("open");
      multiBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#act-multi-wrap")) {
        multiMenu.classList.remove("open");
        multiBtn.setAttribute("aria-expanded", "false");
      }
    });
    multiMenu.querySelectorAll("input[type=checkbox]").forEach((cb) => {
      cb.addEventListener("change", () => {
        filters.events = Array.from(multiMenu.querySelectorAll("input:checked")).map((x) => x.value);
        const lblSpan = multiBtn.querySelector("span");
        if (lblSpan) lblSpan.textContent = `Event Types ${filters.events.length ? `(${filters.events.length})` : "(All)"}`;
        fetchAndRender(false);
      });
    });

    document.getElementById("act-load-more").addEventListener("click", () => {
      currentOffset += 50;
      fetchAndRender(true);
    });

    await fetchAndRender(false);
  }

  async function renderLeadsPage(card) {
    contentEl.innerHTML = skeletonHtml("table");
    const q = `client_id=${state.clientId}${card ? `&card_id=${card.id}` : ""}`;
    const [subRes, abRes] = await Promise.all([
      api("leads.php?" + q + "&view=submitted"),
      api("leads.php?" + q + "&view=abandoned"),
    ]);

    const LEAD_STATUSES = ["new", "contacted", "qualified", "lost"];
    let activeTab = "all"; // all | submitted | abandoned
    let searchQ = "";
    let statusFilter = "";
    let sortCol = "date"; // name | status | date
    let sortDir = "desc";
    const selectedLeadIds = new Set();
    const canExport = Number(state.wsData?.permissions?.can_export_leads ?? 1) === 1;
    const publicUrl = card ? `${window.location.origin}${baseUrl}/card/${card.slug}` : "";

    function statusBadgeClass(st) {
      if (st === "new") return "badge-green";
      if (st === "contacted") return "badge-blue";
      if (st === "qualified") return "badge-amber";
      if (st === "lost") return "badge-red";
      return "badge-slate";
    }

    function statusSelectStyle(st) {
      if (st === "new") return "background:var(--success-bg);color:var(--success-text);border-color:var(--success-border);";
      if (st === "contacted") return "background:var(--info-bg);color:var(--info-text);border-color:var(--info-border);";
      if (st === "qualified") return "background:var(--warning-bg);color:var(--warning-text);border-color:var(--warning-border);";
      if (st === "lost") return "background:var(--danger-bg);color:var(--danger-text);border-color:var(--danger-border);";
      return "";
    }

    function formatDuration(startStr, endStr) {
      if (!startStr || !endStr) return "N/A";
      const diffSec = Math.max(0, Math.round((new Date(endStr.replace(" ", "T")) - new Date(startStr.replace(" ", "T"))) / 1000));
      if (diffSec < 60) return diffSec + "s";
      const m = Math.floor(diffSec / 60);
      const s = diffSec % 60;
      return `${m}m ${s}s`;
    }

    async function openLeadDrawer(kind, item) {
      const ov = document.createElement("div");
      ov.className = "drawer-overlay";
      let historyHtml = `<div style="font-size:12.5px;color:var(--muted);">No visitor session linked.</div>`;
      const telClean = String(item.phone || "").replace(/[^0-9]/g, "");

      ov.innerHTML = `
        <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Lead details">
          <div class="drawer-head">
            <div>
              <h3 style="font-size:16px;">${kind === "submitted" ? esc(item.name || "Lead #" + item.id) : "Abandoned Form Session"}</h3>
              <span class="mono" style="font-size:11.5px;color:var(--muted);">${kind === "submitted" ? `#${item.id} · ${esc(item.created_at)}` : esc(item.visitor_session_id)}</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="dr-close">Close</button>
          </div>
          <div class="drawer-body">
            ${kind === "submitted" ? `
              <div class="drawer-section" style="display:flex;gap:8px;flex-wrap:wrap;">
                ${telClean ? `<a class="btn btn-primary btn-sm" href="https://wa.me/${esc(telClean)}" target="_blank" rel="noopener">WhatsApp</a>` : `<button type="button" class="btn btn-ghost btn-sm" disabled>WhatsApp</button>`}
                ${item.phone ? `<a class="btn btn-ghost btn-sm" href="tel:${esc(item.phone)}">Call</a>` : `<button type="button" class="btn btn-ghost btn-sm" disabled>Call</button>`}
                ${item.email ? `<a class="btn btn-ghost btn-sm" href="mailto:${esc(item.email)}">Email</a>` : `<button type="button" class="btn btn-ghost btn-sm" disabled>Email</button>`}
                <button type="button" class="btn btn-ghost btn-sm" id="dr-copy-contact">Copy</button>
              </div>
              <div class="drawer-section">
                <h4>Submission Details</h4>
                <div style="display:grid;gap:8px;font-size:13px;">
                  <div><span style="color:var(--muted);">Phone:</span> <b>${esc(item.phone || "Not provided")}</b></div>
                  <div><span style="color:var(--muted);">Email:</span> <b>${esc(item.email || "Not provided")}</b></div>
                  <div><span style="color:var(--muted);">Form:</span> ${esc(item.form_id || "Enquiry Form")}</div>
                  <div><span style="color:var(--muted);">Interest:</span> ${esc(item.interested_in || "General")}</div>
                  ${item.message ? `<div style="padding-top:6px;border-top:1px solid var(--border);"><span style="color:var(--muted);display:block;margin-bottom:4px;">Message:</span>${esc(item.message)}</div>` : ""}
                </div>
              </div>
              <form id="dr-lead-form" class="drawer-section" style="display:flex;flex-direction:column;gap:10px;">
                <h4>Status &amp; Internal Notes</h4>
                <div class="field" style="margin:0;">
                  <label>Lead Status</label>
                  <select class="select" name="status">
                    ${LEAD_STATUSES.map((s) => `<option value="${s}" ${item.status === s ? "selected" : ""}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join("")}
                  </select>
                </div>
                <div class="field" style="margin:0;">
                  <label>Internal Notes</label>
                  <textarea class="textarea" rows="3" name="notes" placeholder="Add follow-up notes...">${esc(item.notes || "")}</textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Save Changes</button>
              </form>` : `
              <div class="drawer-section">
                <h4>Abandoned Session Summary</h4>
                <div style="display:grid;gap:8px;font-size:13px;">
                  <div><span style="color:var(--muted);">Form:</span> <b>${esc(item.form_name)}</b></div>
                  <div><span style="color:var(--muted);">Started at:</span> <span class="mono">${esc(item.started_at)}</span></div>
                  <div><span style="color:var(--muted);">Last activity:</span> <span class="mono">${esc(item.last_activity_at)}</span></div>
                  <div><span style="color:var(--muted);">Time to abandon:</span> <b>${formatDuration(item.started_at, item.abandoned_at || item.last_activity_at)}</b></div>
                  <div><span style="color:var(--muted);">Fields touched:</span> <span class="mono">${esc(item.fields_interacted_json || "[]")}</span></div>
                </div>
              </div>`}

            <div class="drawer-section">
              <h4>Visitor Interaction History</h4>
              <div id="dr-history">${item.visitor_session_id ? `<span style="font-size:12.5px;color:var(--muted);">Loading session timeline...</span>` : historyHtml}</div>
            </div>
          </div>
        </div>`;

      ov.addEventListener("click", (e) => {
        if (e.target === ov || e.target.id === "dr-close") ov.remove();
      });
      document.body.appendChild(ov);

      const copyBtn = ov.querySelector("#dr-copy-contact");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          const summary = [item.name, item.phone, item.email, item.interested_in].filter(Boolean).join(" | ");
          navigator.clipboard.writeText(summary);
          toast("Contact details copied");
        });
      }

      const drForm = ov.querySelector("#dr-lead-form");
      if (drForm) {
        drForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(drForm).entries());
          await api(`leads.php?client_id=${state.clientId}&id=${item.id}`, { method: "PUT", body: fd });
          toast("Lead updated");
          ov.remove();
          await refreshWorkspaceMeta();
          renderLeadsPage(card);
        });
      }

      if (item.visitor_session_id) {
        try {
          const hist = await api(`analytics.php?client_id=${state.clientId}&session_id=${encodeURIComponent(item.visitor_session_id)}&limit=50`);
          const evs = (hist.sessions && hist.sessions[0] && hist.sessions[0].events) || hist.events || [];
          const box = ov.querySelector("#dr-history");
          if (box) {
            box.innerHTML = evs.length
              ? evs.map((ev) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid var(--border);">
                  <span><b>${esc(ev.event_type)}</b> ${ev.element_label ? "· " + esc(ev.element_label) : ""}</span>
                  <span class="mono" style="color:var(--muted);">${esc((ev.created_at || "").slice(11, 19))}</span>
                </div>`).join("")
              : `<span style="font-size:12.5px;color:var(--muted);">No events recorded for this session.</span>`;
          }
        } catch (_) {}
      }
    }

    contentEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
        <div class="seg-filter" role="tablist" aria-label="Leads view">
          <button type="button" class="seg-filter-btn active" data-ltab="all">All <span class="badge badge-slate">${subRes.leads.length + abRes.abandoned.length}</span></button>
          <button type="button" class="seg-filter-btn" data-ltab="submitted">Submitted <span class="badge badge-green">${subRes.leads.length}</span></button>
          <button type="button" class="seg-filter-btn" data-ltab="abandoned">Abandoned <span class="badge badge-amber">${abRes.abandoned.length}</span></button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:nowrap;">
          <input class="input" id="ld-search" placeholder="Search leads" style="width:190px;" aria-label="Search leads">
          <select class="select" id="ld-status-filter" style="width:auto;" aria-label="Filter by lead status">
            <option value="">All Statuses</option>
            ${LEAD_STATUSES.map((s) => `<option value="${s}">${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join("")}
          </select>
          ${canExport
            ? `<a class="btn btn-ghost btn-sm" id="ld-export-btn" href="${baseUrl}/api/leads.php?${q}&view=export">Export CSV</a>`
            : `<button type="button" class="btn btn-ghost btn-sm" disabled title="Export leads permission is disabled for this client">Export CSV</button>`}
        </div>
      </div>
      <div class="card">
        <div class="bulk-bar" id="leads-bulk-bar">
          <span id="leads-bulk-count">0 selected</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select class="select" id="leads-bulk-status" style="width:auto;height:32px;padding:4px 8px;font-size:12px;" aria-label="Bulk change status">
              <option value="">Change status...</option>
              ${LEAD_STATUSES.map((s) => `<option value="${s}">${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join("")}
            </select>
            ${canExport ? `<button type="button" class="btn btn-ghost btn-sm" id="leads-bulk-export">Export Selected</button>` : ""}
            <button type="button" class="btn btn-danger btn-sm" id="leads-bulk-delete">Delete</button>
          </div>
        </div>
        <div id="leads-table-card"></div>
      </div>`;

    const tblCard = document.getElementById("leads-table-card");
    const bulkBar = document.getElementById("leads-bulk-bar");
    const bulkCount = document.getElementById("leads-bulk-count");

    function updateBulkBar() {
      bulkBar.classList.toggle("is-visible", selectedLeadIds.size > 0);
      bulkCount.textContent = `${selectedLeadIds.size} selected`;
    }

    function leadsEmptyHtml(title, desc) {
      return `<div style="padding:28px 20px;">
        <div style="opacity:0.45;pointer-events:none;border:1px dashed var(--border-strong);border-radius:var(--radius-md);padding:10px 14px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;background:var(--surface-alt);">
          <span><b>Sample Lead</b> · +91 98765 43210</span>
          <span>Official Brochure</span>
          <span class="badge badge-green">New</span>
          <span>Just now</span>
        </div>
        <div class="empty-state" style="padding:16px 12px;">
          <div class="empty-icon">${SVG.empty}</div>
          <h3>${esc(title)}</h3>
          <p>${esc(desc)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
            ${publicUrl ? `<a class="btn btn-primary btn-sm" href="${esc(publicUrl)}" target="_blank" rel="noopener">Test your form ${SVG.external}</a>` : ""}
            <button type="button" class="btn btn-ghost btn-sm" id="ld-form-btn">Configure Form Fields</button>
          </div>
        </div>
      </div>`;
    }

    function drawTable() {
      const ql = searchQ.toLowerCase();
      const filteredSub = subRes.leads.filter((l) => {
        if (statusFilter && l.status !== statusFilter) return false;
        if (ql && !((l.name || "") + " " + (l.phone || "") + " " + (l.email || "") + " " + (l.interested_in || "")).toLowerCase().includes(ql)) return false;
        return true;
      });
      const filteredAb = abRes.abandoned.filter((a) => {
        if (ql && !((a.visitor_session_id || "") + " " + (a.form_name || "")).toLowerCase().includes(ql)) return false;
        return true;
      });

      const dir = sortDir === "asc" ? 1 : -1;
      const sortArrow = (col) => sortCol === col ? (sortDir === "asc" ? "↑" : "↓") : "";

      if (activeTab === "submitted") {
        filteredSub.sort((a, b) => {
          if (sortCol === "name") return String(a.name || "").localeCompare(String(b.name || "")) * dir;
          if (sortCol === "status") return String(a.status || "").localeCompare(String(b.status || "")) * dir;
          return String(a.created_at || "").localeCompare(String(b.created_at || "")) * dir;
        });
        const allChk = filteredSub.length > 0 && filteredSub.every((l) => selectedLeadIds.has(Number(l.id)));
        tblCard.innerHTML = `<div class="table-wrap"><table class="saas-table">
          <thead><tr>
            <th style="width:34px;"><input type="checkbox" id="ld-sel-all" aria-label="Select all leads" ${allChk ? "checked" : ""}></th>
            <th><button type="button" class="th-sort" data-lsort="name">Name ${sortArrow("name")}</button></th>
            <th>Contact</th><th>Interest</th>
            <th><button type="button" class="th-sort" data-lsort="status">Status ${sortArrow("status")}</button></th>
            <th><button type="button" class="th-sort" data-lsort="date">Date ${sortArrow("date")}</button></th>
            <th class="is-right">Actions</th>
          </tr></thead>
          <tbody>
            ${filteredSub.length ? filteredSub.map((l) => `
              <tr class="is-clickable" data-sub-row="${l.id}">
                <td><input type="checkbox" class="ld-row-chk" data-ld-chk="${l.id}" aria-label="Select lead" ${selectedLeadIds.has(Number(l.id)) ? "checked" : ""}></td>
                <td><b>${esc(l.name || "Visitor")}</b> <span class="mono" style="font-size:11.5px;color:var(--muted);">#${l.id}</span></td>
                <td><div>${esc(l.phone || "")}</div><div style="font-size:12px;color:var(--muted);">${esc(l.email || "")}</div></td>
                <td>${esc(l.interested_in || l.form_id || "Enquiry")}</td>
                <td>
                  <select class="select" data-inline-status="${l.id}" style="width:auto;height:28px;padding:2px 8px;font-size:12px;font-weight:600;border-radius:999px;${statusSelectStyle(l.status)}">
                    ${LEAD_STATUSES.map((s) => `<option value="${s}" ${l.status === s ? "selected" : ""}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join("")}
                  </select>
                </td>
                <td style="font-size:12px;color:var(--muted);" title="${esc(l.created_at)}">${esc(relativeTime(l.created_at).replace("Updated ", ""))}</td>
                <td class="is-right">
                  <button type="button" class="btn btn-danger btn-sm" data-del-lead="${l.id}">Delete</button>
                </td>
              </tr>`).join("") : `<tr><td colspan="7">${leadsEmptyHtml("No submitted leads yet", "Enquiries submitted through your digital card will appear here.")}</td></tr>`}
          </tbody></table></div>`;
      } else if (activeTab === "abandoned") {
        tblCard.innerHTML = `<div class="table-wrap"><table class="saas-table">
          <thead><tr><th>Session ID</th><th>Form</th><th>Started at</th><th>Last activity</th><th>Fields touched</th><th>Time to abandon</th><th class="is-right">Status</th></tr></thead>
          <tbody>
            ${filteredAb.length ? filteredAb.map((a) => `
              <tr class="is-clickable" data-ab-row="${a.id}">
                <td class="mono" style="font-size:12px;">${esc(a.visitor_session_id)}</td>
                <td>${esc(a.form_name)}</td>
                <td class="mono" style="font-size:12px;">${esc(a.started_at)}</td>
                <td class="mono" style="font-size:12px;">${esc(a.last_activity_at)}</td>
                <td class="mono" style="font-size:12px;">${esc(a.fields_interacted_json || "[]")}</td>
                <td class="mono" style="font-size:12px;">${formatDuration(a.started_at, a.abandoned_at || a.last_activity_at)}</td>
                <td class="is-right"><span class="badge badge-amber">Abandoned</span></td>
              </tr>`).join("") : `<tr><td colspan="7">${leadsEmptyHtml("No abandoned forms", "Visitors who start filling a form and leave without submitting appear here.")}</td></tr>`}
          </tbody></table></div>`;
      } else {
        const combined = [
          ...filteredSub.map((l) => ({ kind: "submitted", ts: l.created_at, item: l })),
          ...filteredAb.map((a) => ({ kind: "abandoned", ts: a.abandoned_at || a.last_activity_at, item: a })),
        ].sort((a, b) => {
          if (sortCol === "name") return String(a.item.name || a.item.visitor_session_id || "").localeCompare(String(b.item.name || b.item.visitor_session_id || "")) * dir;
          if (sortCol === "status") return String(a.item.status || "abandoned").localeCompare(String(b.item.status || "abandoned")) * dir;
          return String(a.ts || "").localeCompare(String(b.ts || "")) * dir;
        });

        const allChk = filteredSub.length > 0 && filteredSub.every((l) => selectedLeadIds.has(Number(l.id)));
        tblCard.innerHTML = `<div class="table-wrap"><table class="saas-table">
          <thead><tr>
            <th style="width:34px;"><input type="checkbox" id="ld-sel-all" aria-label="Select all submitted leads" ${allChk ? "checked" : ""}></th>
            <th>Type</th>
            <th><button type="button" class="th-sort" data-lsort="name">Name / Session ${sortArrow("name")}</button></th>
            <th>Contact / Fields</th><th>Form</th>
            <th><button type="button" class="th-sort" data-lsort="status">Status ${sortArrow("status")}</button></th>
            <th class="is-right"><button type="button" class="th-sort" data-lsort="date">Date ${sortArrow("date")}</button></th>
          </tr></thead>
          <tbody>
            ${combined.length ? combined.map((row) => {
              if (row.kind === "submitted") {
                const l = row.item;
                return `<tr class="is-clickable" data-sub-row="${l.id}">
                  <td><input type="checkbox" class="ld-row-chk" data-ld-chk="${l.id}" aria-label="Select lead" ${selectedLeadIds.has(Number(l.id)) ? "checked" : ""}></td>
                  <td><span class="badge badge-green">Submitted</span></td>
                  <td><b>${esc(l.name || "Visitor")}</b> <span class="mono" style="font-size:11px;color:var(--muted);">#${l.id}</span></td>
                  <td style="font-size:12.5px;">${esc(l.phone || l.email || "Not provided")}</td>
                  <td>${esc(l.form_id || "Enquiry")}</td>
                  <td>
                    <select class="select" data-inline-status="${l.id}" style="width:auto;height:28px;padding:2px 8px;font-size:12px;font-weight:600;border-radius:999px;${statusSelectStyle(l.status)}">
                      ${LEAD_STATUSES.map((s) => `<option value="${s}" ${l.status === s ? "selected" : ""}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join("")}
                    </select>
                  </td>
                  <td class="is-right" style="font-size:12px;color:var(--muted);" title="${esc(l.created_at)}">${esc(relativeTime(l.created_at).replace("Updated ", ""))}</td>
                </tr>`;
              }
              const a = row.item;
              return `<tr class="is-clickable" data-ab-row="${a.id}">
                <td></td>
                <td><span class="badge badge-amber">Abandoned</span></td>
                <td class="mono" style="font-size:12px;">${esc(a.visitor_session_id)}</td>
                <td class="mono" style="font-size:12px;">${esc(a.fields_interacted_json || "[]")}</td>
                <td>${esc(a.form_name)}</td>
                <td><span class="badge badge-amber">Abandoned</span></td>
                <td class="is-right" style="font-size:12px;color:var(--muted);" title="${esc(a.abandoned_at || a.last_activity_at)}">${esc(relativeTime(a.abandoned_at || a.last_activity_at).replace("Updated ", ""))}</td>
              </tr>`;
            }).join("") : `<tr><td colspan="7">${leadsEmptyHtml("No leads or abandoned sessions", "Share your digital card to start capturing enquiries.")}</td></tr>`}
          </tbody></table></div>`;
      }

      const fb = document.getElementById("ld-form-btn");
      if (fb) fb.addEventListener("click", () => loadWorkspacePage("form-fields"));

      tblCard.querySelectorAll("[data-lsort]").forEach((b) => b.addEventListener("click", () => {
        const col = b.getAttribute("data-lsort");
        if (sortCol === col) sortDir = sortDir === "asc" ? "desc" : "asc";
        else { sortCol = col; sortDir = col === "name" ? "asc" : "desc"; }
        drawTable();
      }));

      const selAll = document.getElementById("ld-sel-all");
      if (selAll) {
        selAll.addEventListener("change", () => {
          filteredSub.forEach((l) => selAll.checked ? selectedLeadIds.add(Number(l.id)) : selectedLeadIds.delete(Number(l.id)));
          updateBulkBar();
          drawTable();
        });
      }
      tblCard.querySelectorAll(".ld-row-chk").forEach((chk) => chk.addEventListener("change", () => {
        const lid = Number(chk.getAttribute("data-ld-chk"));
        if (chk.checked) selectedLeadIds.add(lid);
        else selectedLeadIds.delete(lid);
        updateBulkBar();
      }));

      tblCard.querySelectorAll("[data-sub-row]").forEach((tr) => tr.addEventListener("click", (e) => {
        if (e.target.closest("button, select, input")) return;
        const lead = subRes.leads.find((x) => Number(x.id) === Number(tr.getAttribute("data-sub-row")));
        if (lead) openLeadDrawer("submitted", lead);
      }));
      tblCard.querySelectorAll("[data-ab-row]").forEach((tr) => tr.addEventListener("click", () => {
        const ab = abRes.abandoned.find((x) => Number(x.id) === Number(tr.getAttribute("data-ab-row")));
        if (ab) openLeadDrawer("abandoned", ab);
      }));
      tblCard.querySelectorAll("[data-inline-status]").forEach((sel) => sel.addEventListener("change", async () => {
        const id = Number(sel.getAttribute("data-inline-status"));
        const lead = subRes.leads.find((x) => Number(x.id) === id);
        if (!lead) return;
        await api(`leads.php?client_id=${state.clientId}&id=${id}`, { method: "PUT", body: { status: sel.value, notes: lead.notes || "" } });
        lead.status = sel.value;
        sel.setAttribute("style", `width:auto;height:28px;padding:2px 8px;font-size:12px;font-weight:600;border-radius:999px;${statusSelectStyle(sel.value)}`);
        toast("Status updated");
        await refreshWorkspaceMeta();
      }));
      tblCard.querySelectorAll("[data-del-lead]").forEach((b) => b.addEventListener("click", async () => {
        const ok = await confirmDialog("Delete Lead", "Permanently delete this lead record?", "Delete Lead");
        if (!ok) return;
        await api(`leads.php?client_id=${state.clientId}&id=${b.getAttribute("data-del-lead")}`, { method: "DELETE" });
        toast("Lead deleted");
        await refreshWorkspaceMeta();
        renderLeadsPage(card);
      }));
      updateBulkBar();
    }

    document.getElementById("leads-bulk-status").addEventListener("change", async (e) => {
      const nextStatus = e.target.value;
      const ids = Array.from(selectedLeadIds);
      if (!nextStatus || !ids.length) return;
      await Promise.all(ids.map((id) => {
        const lead = subRes.leads.find((x) => Number(x.id) === id);
        return api(`leads.php?client_id=${state.clientId}&id=${id}`, { method: "PUT", body: { status: nextStatus, notes: lead?.notes || "" } });
      }));
      toast(`Updated ${ids.length} lead(s) to ${nextStatus}`);
      renderLeadsPage(card);
    });

    const bulkExp = document.getElementById("leads-bulk-export");
    if (bulkExp) {
      bulkExp.addEventListener("click", () => {
        const rows = subRes.leads.filter((l) => selectedLeadIds.has(Number(l.id)));
        if (!rows.length) return;
        const csv = [["ID", "Name", "Phone", "Email", "Interest", "Status", "Created"].join(",")]
          .concat(rows.map((l) => [l.id, l.name, l.phone, l.email, l.interested_in, l.status, l.created_at].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(",")))
          .join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        a.download = `selected-leads-${rows.length}.csv`;
        a.click();
        toast(`Exported ${rows.length} lead(s)`);
      });
    }

    document.getElementById("leads-bulk-delete").addEventListener("click", async () => {
      const ids = Array.from(selectedLeadIds);
      if (!ids.length) return;
      const ok = await confirmDialog("Delete Selected Leads", `Permanently delete ${ids.length} selected lead(s)?`, "Delete Selected");
      if (!ok) return;
      await Promise.all(ids.map((id) => api(`leads.php?client_id=${state.clientId}&id=${id}`, { method: "DELETE" })));
      toast(`Deleted ${ids.length} lead(s)`);
      await refreshWorkspaceMeta();
      renderLeadsPage(card);
    });

    contentEl.querySelectorAll("[data-ltab]").forEach((b) => b.addEventListener("click", () => {
      activeTab = b.getAttribute("data-ltab");
      contentEl.querySelectorAll("[data-ltab]").forEach((x) => x.classList.toggle("active", x === b));
      document.getElementById("ld-status-filter").style.display = activeTab === "abandoned" ? "none" : "inline-block";
      drawTable();
    }));
    document.getElementById("ld-search").addEventListener("input", (e) => { searchQ = e.target.value; drawTable(); });
    document.getElementById("ld-status-filter").addEventListener("change", (e) => { statusFilter = e.target.value; drawTable(); });

    drawTable();
  }

  async function renderDesignPage(card) {
    if (!card) {
      contentEl.innerHTML = `<div class="card card-pad">${emptyStateHtml("No Digital Card Yet", "Create a digital card for this client to launch the visual editor.", "des-new-card", "+ New Card")}</div>`;
      document.getElementById("des-new-card").addEventListener("click", () => openNewCardModal(state.wsData.client));
      return;
    }
    enterDesignFocusMode();
    const res = await api("cards.php?id=" + card.id);
    state.editorCtrl = window.CardEditor.mount(contentEl, {
      title: res.card.name,
      slug: res.card.slug,
      config: res.card.draft,
      templateId: res.card.template_id,
      templateKey: res.card.template_key,
      templateSchema: res.card.template_schema,
      masterConfig: res.card.master_config,
      baseUrl,
      csrf,
      clientId: state.clientId,
      cardId: card.id,
      isAdmin: true,
      onDirtyChange(dirty) {
        state.isDirty = dirty;
        const sb = document.getElementById("sb-save-draft");
        if (sb) {
          sb.disabled = !dirty;
          sb.title = dirty ? "" : "No unsaved changes";
        }
        const pb = document.getElementById("sb-publish-btn");
        if (pb) pb.disabled = false;
      },
      async onSave(updatedConfig) {
        await api("cards.php?id=" + card.id, { method: "PUT", body: { draft: updatedConfig } });
        toast("Draft saved");
        await refreshWorkspaceMeta();
        return true;
      },
      async onPublish(updatedConfig) {
        await api("cards.php?id=" + card.id, { method: "PUT", body: { draft: updatedConfig } });
        const pub = await api("cards.php?id=" + card.id + "&action=publish", { method: "POST", body: {} });
        toast("Published v" + pub.published_version);
        await refreshWorkspaceMeta();
        return true;
      },
    });
  }

  async function renderPreviewPage(card) {
    if (!card) {
      contentEl.innerHTML = `<div class="card card-pad">${emptyStateHtml("No Digital Card Yet", "Create a digital card first to preview and share it.", "prv-new-card", "+ New Card")}</div>`;
      document.getElementById("prv-new-card").addEventListener("click", () => openNewCardModal(state.wsData.client));
      return;
    }
    const res = await api("cards.php?id=" + card.id);
    const fullCard = res.card;
    const versions = res.versions || [];
    const publicUrl = `${window.location.origin}${baseUrl}/card/${fullCard.slug}`;
    const qrUrl = `${publicUrl}?qr=1`;
    let previewViewport = "mobile"; // mobile | tablet | desktop
    let fitScale = true;

    // Build VCF test link from card's primary executive or client profile
    const wsClient = state.wsData.client || {};
    const clientLogoFull = wsClient.logo_url ? `${baseUrl}/${wsClient.logo_url.replace(/^\//, "")}` : `${baseUrl}/logo.png`;
    let vcfParams = `name=${encodeURIComponent(wsClient.name || fullCard.name)}&org=${encodeURIComponent(wsClient.name || "")}&tel=${encodeURIComponent(wsClient.phone || "")}&email=${encodeURIComponent(wsClient.email || "")}&url=${encodeURIComponent(publicUrl)}`;
    (fullCard.draft?.layout?.sections || []).forEach((s) => {
      (s.elements || []).forEach((el) => {
        if (el.type === "executive_switcher" && el.content?.executives?.[0]) {
          const ex = el.content.executives[0];
          vcfParams = `name=${encodeURIComponent((ex.first || "") + " " + (ex.last || ""))}&org=${encodeURIComponent(wsClient.name || "")}&title=${encodeURIComponent(ex.role || "")}&tel=${encodeURIComponent(ex.tel || "")}&email=${encodeURIComponent(ex.email || "")}&url=${encodeURIComponent(publicUrl)}`;
        }
      });
    });
    const vcfTestUrl = `${baseUrl}/api/public.php?action=vcf&${vcfParams}`;
    const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`Check out our digital business card: ${publicUrl}`)}`;
    const mailShareUrl = `mailto:?subject=${encodeURIComponent(fullCard.name || "Digital Business Card")}&body=${encodeURIComponent(`View our digital business card: ${publicUrl}`)}`;

    const isPublished = fullCard.status === "published";
    const nextVer = Number(fullCard.published_version || 0) + 1;
    const hasChanges = !!fullCard.has_newer_draft;
    const statusPill = isPublished
      ? `<span class="badge badge-green">Published v${fullCard.published_version}</span>`
      : `<span class="badge badge-amber">Draft</span>`;

    let qrSize = 180;
    let qrColor = "#0F172A";
    let qrWithLogo = false;

    contentEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1.2fr 400px;gap:20px;align-items:start;">
        <!-- Left: Device Preview -->
        <div class="card" style="overflow:hidden;">
          <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="seg-filter" role="group" aria-label="Preview viewport">
              <button type="button" class="seg-filter-btn active" data-prv-vp="mobile">Mobile</button>
              <button type="button" class="seg-filter-btn" data-prv-vp="tablet">Tablet</button>
              <button type="button" class="seg-filter-btn" data-prv-vp="desktop">Desktop</button>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="btn btn-secondary btn-sm" id="prv-fit-btn" aria-pressed="true">Fit: On</button>
              <button type="button" class="btn btn-ghost btn-sm" id="prv-refresh" aria-label="Refresh preview">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                Refresh
              </button>
            </div>
          </div>

          ${hasChanges ? `
            <div style="padding:10px 16px;background:var(--warning-bg);border-bottom:1px solid var(--warning-border);display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:var(--warning-text);">
              <span><strong>Unpublished draft changes</strong> — ready to publish as v${nextVer}.</span>
              <button type="button" class="btn btn-primary btn-sm" id="prv-banner-pub">Publish v${nextVer}</button>
            </div>` : ""}

          <div id="preview-stage" style="padding:20px 16px;display:flex;justify-content:center;background:#EEF2F6;overflow:auto;">
            <div class="ed-device-frame" id="preview-mount" style="transform-origin:top center;"></div>
          </div>
        </div>

        <!-- Right: Stacked Cards -->
        <div style="display:flex;flex-direction:column;gap:16px;">
          <!-- 1. Publishing -->
          <div class="card card-pad" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="font-size:15px;">Publishing</h3>
              ${statusPill}
            </div>
            <div class="field" style="margin:0;">
              <label>Public Card URL</label>
              <input class="input mono" readonly value="${esc(publicUrl)}" style="font-size:12px;">
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-ghost btn-sm" id="copy-pub-url" style="flex:1;">Copy Link</button>
              <a class="btn btn-ghost btn-sm" href="${esc(publicUrl)}" target="_blank" rel="noopener" style="flex:1;">Open Card ${SVG.external}</a>
            </div>
            ${hasChanges ? `
              <div class="field" style="margin:0;">
                <label>Release Note (Optional)</label>
                <input class="input" id="pub-note-inp" placeholder="e.g. Updated team phone numbers">
              </div>
              <button type="button" class="btn btn-primary" id="btn-pub-now">Publish v${nextVer}</button>
            ` : `
              <button type="button" class="btn btn-secondary" id="btn-pub-now" disabled title="Draft matches the live published card">Up to date (v${fullCard.published_version})</button>
            `}
          </div>

          <!-- 2. QR Code -->
          <div class="card card-pad" style="display:flex;flex-direction:column;gap:12px;">
            <div style="width:100%;display:flex;justify-content:space-between;align-items:center;">
              <h3 style="font-size:15px;">QR Code</h3>
              <span class="badge badge-blue" title="Appends ?qr=1 to track QR code scans">?qr=1 · Tracks QR scans</span>
            </div>
            <div style="display:flex;justify-content:center;">
              <div id="prv-qr-box" style="padding:10px;background:#fff;border:1px solid var(--border);border-radius:12px;"></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;">
              <select class="select" id="qr-size-sel" aria-label="QR size">
                <option value="160">Size: Small</option>
                <option value="180" selected>Size: Medium</option>
                <option value="220">Size: Large</option>
              </select>
              <input type="color" id="qr-color-inp" value="#0F172A" title="QR color" aria-label="QR color" style="width:38px;height:38px;padding:2px;border:1px solid var(--border);border-radius:6px;cursor:pointer;">
              <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;white-space:nowrap;">
                <input type="checkbox" id="qr-logo-chk"> Logo
              </label>
            </div>
            <div class="mono" style="font-size:11px;color:var(--muted);word-break:break-all;background:var(--surface-alt);padding:6px 8px;border-radius:6px;border:1px solid var(--border);">${esc(qrUrl)}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-ghost btn-sm" id="prv-qr-png">PNG</button>
              <button type="button" class="btn btn-ghost btn-sm" id="prv-qr-svg">SVG</button>
              <button type="button" class="btn btn-ghost btn-sm" id="prv-qr-print">Print / PDF</button>
            </div>
          </div>

          <!-- 3. Share & Test -->
          <div class="card card-pad" style="display:flex;flex-direction:column;gap:8px;">
            <h3 style="font-size:15px;margin-bottom:2px;">Share &amp; Test</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <a class="btn btn-ghost btn-sm" href="${esc(waShareUrl)}" target="_blank" rel="noopener">WhatsApp ${SVG.external}</a>
              <a class="btn btn-ghost btn-sm" href="${esc(mailShareUrl)}">Email Share</a>
            </div>
            <a class="btn btn-ghost btn-sm" href="${esc(vcfTestUrl)}">Save Contact (VCF) Test</a>
            <div style="font-size:11.5px;color:var(--muted);background:var(--surface-alt);border:1px solid var(--border);border-radius:8px;padding:8px 10px;">
              <b>NFC / Tap Hint:</b> Write <span class="mono">/card/${esc(fullCard.slug)}</span> to any NTAG215 chip for instant tap-to-open.
            </div>
          </div>

          <!-- 4. Version History -->
          <div class="card card-pad">
            <h3 style="font-size:15px;margin-bottom:10px;">Version History</h3>
            ${versions.length ? versions.map((v) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid var(--border);font-size:12px;">
                <div style="min-width:0;">
                  <div><b class="mono">v${v.version_number}</b> · <span style="color:var(--muted);">${esc(v.published_by || "Admin")}</span></div>
                  <div class="mono" style="font-size:11px;color:var(--muted);">${esc(v.created_at)}</div>
                  ${v.notes ? `<div style="font-size:11.5px;color:var(--body);margin-top:2px;">${esc(v.notes)}</div>` : ""}
                </div>
                <div style="display:inline-flex;gap:6px;flex-shrink:0;">
                  <button type="button" class="btn btn-ghost btn-sm" data-view-ver="${v.version_number}">View</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-restore-ver="${v.version_number}">Restore</button>
                </div>
              </div>`).join("") : `<span style="font-size:12.5px;color:var(--muted);">No published versions yet.</span>`}
          </div>
        </div>
      </div>`;

    const mountEl = document.getElementById("preview-mount");
    const stageEl = document.getElementById("preview-stage");
    function drawPreview() {
      mountEl.classList.toggle("is-desktop", previewViewport === "desktop");
      mountEl.style.width = previewViewport === "tablet" ? "540px" : (previewViewport === "desktop" ? "680px" : "395px");
      const availW = (stageEl.clientWidth || 500) - 36;
      const targetW = previewViewport === "tablet" ? 540 : (previewViewport === "desktop" ? 680 : 395);
      const scale = fitScale ? Math.min(1, availW / targetW) : 1;
      mountEl.style.transform = `scale(${scale.toFixed(3)})`;
      window.CardRenderer.render(mountEl, fullCard.draft, { baseUrl, isEditor: false, viewport: previewViewport === "desktop" ? "desktop" : "mobile" });
    }
    drawPreview();

    function drawQr() {
      const box = document.getElementById("prv-qr-box");
      if (!box) return;
      box.innerHTML = window.CardQR.toSvg(qrUrl, qrSize, { fgColor: qrColor, logoUrl: qrWithLogo ? clientLogoFull : "" });
    }
    drawQr();

    contentEl.querySelectorAll("[data-prv-vp]").forEach((b) => b.addEventListener("click", () => {
      previewViewport = b.getAttribute("data-prv-vp");
      contentEl.querySelectorAll("[data-prv-vp]").forEach((x) => x.classList.toggle("active", x === b));
      drawPreview();
    }));

    const fitBtn = document.getElementById("prv-fit-btn");
    fitBtn.addEventListener("click", () => {
      fitScale = !fitScale;
      fitBtn.textContent = fitScale ? "Fit: On" : "Fit: Off";
      fitBtn.setAttribute("aria-pressed", String(fitScale));
      drawPreview();
    });

    document.getElementById("prv-refresh").addEventListener("click", () => renderPreviewPage(card));

    document.getElementById("copy-pub-url").addEventListener("click", () => {
      navigator.clipboard.writeText(publicUrl);
      toast("Public URL copied");
    });

    async function doPublish() {
      const note = (document.getElementById("pub-note-inp")?.value || "").trim();
      const ok = await confirmDialog("Publish Latest Draft", `Publish the current draft of "${fullCard.name}" as v${nextVer} to /card/${fullCard.slug}?`, `Publish v${nextVer}`, false);
      if (!ok) return;
      const pub = await api("cards.php?id=" + fullCard.id + "&action=publish", { method: "POST", body: { note } });
      toast("Published v" + pub.published_version);
      await refreshWorkspaceMeta();
      loadWorkspacePage("preview");
    }
    const pubNowBtn = document.getElementById("btn-pub-now");
    if (pubNowBtn && !pubNowBtn.disabled) pubNowBtn.addEventListener("click", doPublish);
    const bp = document.getElementById("prv-banner-pub");
    if (bp) bp.addEventListener("click", doPublish);

    document.getElementById("qr-size-sel").addEventListener("change", (e) => { qrSize = Number(e.target.value); drawQr(); });
    document.getElementById("qr-color-inp").addEventListener("input", (e) => { qrColor = e.target.value; drawQr(); });
    document.getElementById("qr-logo-chk").addEventListener("change", (e) => { qrWithLogo = e.target.checked; drawQr(); });

    document.getElementById("prv-qr-png").addEventListener("click", () => window.CardQR.downloadPng(qrUrl, `${fullCard.slug}-qr.png`, 512, { fgColor: qrColor, logoUrl: qrWithLogo ? clientLogoFull : "" }));
    document.getElementById("prv-qr-svg").addEventListener("click", () => window.CardQR.downloadSvg(qrUrl, `${fullCard.slug}-qr.svg`, { fgColor: qrColor, logoUrl: qrWithLogo ? clientLogoFull : "" }));
    document.getElementById("prv-qr-print").addEventListener("click", () => window.CardQR.printSheet(qrUrl, fullCard.name, { fgColor: qrColor, logoUrl: qrWithLogo ? clientLogoFull : "" }));

    contentEl.querySelectorAll("[data-view-ver]").forEach((b) => b.addEventListener("click", () => {
      const verNum = Number(b.getAttribute("data-view-ver"));
      const v = versions.find((x) => Number(x.version_number) === verNum);
      if (!v || !v.config_json) return;
      const m = openModal(`Published Snapshot v${verNum}`, `<div id="ver-snap-mount" style="max-height:70vh;overflow:auto;border:1px solid var(--border);border-radius:12px;"></div>`);
      window.CardRenderer.render(m.querySelector("#ver-snap-mount"), JSON.parse(v.config_json), { baseUrl, isEditor: false });
    }));

    contentEl.querySelectorAll("[data-restore-ver]").forEach((b) => b.addEventListener("click", async () => {
      const ver = Number(b.getAttribute("data-restore-ver"));
      const ok = await confirmDialog("Restore Version", `Restore snapshot v${ver} and publish as a new version (v${nextVer})?`, `Restore as v${nextVer}`, false);
      if (!ok) return;
      await api("cards.php?id=" + fullCard.id + "&action=restore", { method: "POST", body: { version_number: ver } });
      const pub = await api("cards.php?id=" + fullCard.id + "&action=publish", { method: "POST", body: { note: `Restored from v${ver}` } });
      toast(`Restored v${ver} as v${pub.published_version}`);
      await refreshWorkspaceMeta();
      loadWorkspacePage("preview");
    }));
  }

  function renderProfilePage() {
    const c = state.wsData.client;
    const rawPhone = String(c.phone || "").trim();
    const CODES = ["+91", "+1", "+44", "+971", "+65"];
    let matchedCode = "";
    let phoneBody = rawPhone;
    for (const code of CODES) {
      if (rawPhone.startsWith(code)) {
        matchedCode = code;
        phoneBody = rawPhone.slice(code.length).trim();
        break;
      }
    }
    let currentLogo = c.logo_url || "";
    const logoPreviewSrc = (p) => p ? `${baseUrl}/${p.replace(/^\//, "")}` : `${baseUrl}/logo.png`;

    contentEl.innerHTML = `
      <form id="client-profile-form" novalidate>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:18px;align-items:start;">
          <!-- Left Card: Business Details + Logo -->
          <div class="card card-pad" style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <h3 style="font-size:15.5px;">Business Details</h3>
              <p style="margin:2px 0 0;font-size:12px;color:var(--muted);">Core brand identity and admin notes</p>
            </div>
            <div class="field" style="margin:0;"><label for="prof-name">Business Name *</label><input class="input" id="prof-name" name="name" required value="${esc(c.name)}"></div>
            <div class="field" style="margin:0;"><label for="prof-cat">Category</label><input class="input" id="prof-cat" name="category" placeholder="e.g. Beauty & Wellness" value="${esc(c.category || "")}"></div>

            <div class="field" style="margin:0;">
              <label>Brand Logo</label>
              <div id="prof-logo-drop" style="border:1.5px dashed var(--border-strong);border-radius:var(--radius-md);padding:12px;background:var(--surface-alt);display:flex;align-items:center;gap:12px;cursor:pointer;">
                <img id="prof-logo-img" class="client-card-logo" src="${esc(logoPreviewSrc(currentLogo))}" alt="Client logo" style="width:56px;height:56px;">
                <div style="flex:1;min-width:0;">
                  <div style="font-size:12.5px;font-weight:600;color:var(--ink);">Drag &amp; drop logo or click to upload</div>
                  <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">PNG, JPG, WebP or SVG · Max 25 MB</div>
                  <div style="display:flex;gap:8px;margin-top:8px;">
                    <button type="button" class="btn btn-ghost btn-sm" id="prof-logo-replace">Replace</button>
                    <button type="button" class="btn btn-ghost btn-sm" id="prof-logo-remove" ${currentLogo ? "" : "disabled"}>Remove</button>
                  </div>
                </div>
              </div>
              <input type="hidden" name="logo_url" id="prof-logo-val" value="${esc(currentLogo)}">
            </div>

            <div class="field" style="margin:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <label for="prof-notes" style="margin:0;">Internal Notes</label>
                <span class="badge badge-slate" title="Private to platform admins">
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Only visible to admins
                </span>
              </div>
              <textarea class="textarea" id="prof-notes" rows="3" name="notes" placeholder="Private account notes...">${esc(c.notes || "")}</textarea>
            </div>
          </div>

          <!-- Right Card: Contact Information -->
          <div class="card card-pad" style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <h3 style="font-size:15.5px;">Contact Information</h3>
              <p style="margin:2px 0 0;font-size:12px;color:var(--muted);">Primary point of contact and address</p>
            </div>
            <div class="field" style="margin:0;"><label for="prof-person">Contact Person</label><input class="input" id="prof-person" name="contact_person" placeholder="Full name" value="${esc(c.contact_person || "")}"></div>

            <div class="field" style="margin:0;">
              <label for="prof-email">Email</label>
              <input class="input" id="prof-email" type="email" name="email" placeholder="e.g. contact@company.com" value="${esc(c.email || "")}">
              <small id="prof-email-err" style="display:none;color:var(--danger-text);font-size:11.5px;margin-top:3px;"></small>
            </div>

            <div class="field" style="margin:0;">
              <label for="prof-phone-num">Phone</label>
              <div style="display:flex;gap:8px;">
                <select class="select" id="prof-phone-code" style="width:105px;flex-shrink:0;" aria-label="Country code">
                  ${CODES.map((cd) => `<option value="${cd}" ${matchedCode === cd ? "selected" : ""}>${cd}</option>`).join("")}
                  <option value="" ${!matchedCode ? "selected" : ""}>Other</option>
                </select>
                <input class="input" id="prof-phone-num" placeholder="98765 43210" value="${esc(phoneBody)}">
              </div>
              <small id="prof-phone-err" style="display:none;color:var(--danger-text);font-size:11.5px;margin-top:3px;"></small>
            </div>

            <div class="field" style="margin:0;">
              <label for="prof-web">Website</label>
              <input class="input" id="prof-web" type="url" name="website" placeholder="https://company.com" value="${esc(c.website || "")}">
              <small id="prof-web-err" style="display:none;color:var(--danger-text);font-size:11.5px;margin-top:3px;"></small>
            </div>

            <div class="field" style="margin:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label for="prof-addr">Address</label>
                <span id="prof-addr-count" style="font-size:11px;color:var(--muted);">${(c.address || "").length} chars</span>
              </div>
              <textarea class="textarea" id="prof-addr" rows="3" name="address" maxlength="400" placeholder="Street, city, state, postal code...">${esc(c.address || "")}</textarea>
            </div>
          </div>
        </div>

        <!-- Sticky Bottom Save Bar (visible only when dirty) -->
        <div id="prof-sticky-bar" style="display:none;position:sticky;bottom:14px;margin-top:18px;padding:12px 16px;background:var(--surface);border:1px solid var(--border-strong);border-radius:var(--radius-md);box-shadow:var(--shadow-2);align-items:center;justify-content:space-between;gap:12px;z-index:25;">
          <span style="font-size:13px;font-weight:600;color:var(--ink);">Unsaved changes in Client Profile</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="prof-discard">Discard</button>
            <button type="submit" class="btn btn-primary btn-sm">Save Client Profile</button>
          </div>
        </div>
      </form>

      <!-- Danger Zone Card -->
      <div class="card card-pad" style="margin-top:20px;border-color:var(--danger-border);background:var(--danger-bg);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
          <div>
            <h3 style="font-size:15px;color:var(--danger-text);">Danger Zone</h3>
            <p style="margin:4px 0 0;font-size:12.5px;color:var(--danger-text);opacity:0.9;">
              ${c.status === "archived"
                ? "This client is currently archived and hidden from the active list. Restoring reactivates their workspace."
                : "Archiving hides this client from the active list and disables public access to their digital cards. You can restore them anytime."}
            </p>
          </div>
          ${c.status === "archived"
            ? `<button type="button" class="btn btn-secondary btn-sm" id="prof-restore-btn">Restore Client</button>`
            : `<button type="button" class="btn btn-danger btn-sm" id="prof-archive-btn">Archive Client</button>`}
        </div>
      </div>`;

    const form = document.getElementById("client-profile-form");
    const stickyBar = document.getElementById("prof-sticky-bar");
    const emailInp = document.getElementById("prof-email");
    const webInp = document.getElementById("prof-web");
    const phoneNumInp = document.getElementById("prof-phone-num");
    const phoneCodeSel = document.getElementById("prof-phone-code");
    const addrInp = document.getElementById("prof-addr");

    function validateProfile() {
      let valid = true;
      const emailErr = document.getElementById("prof-email-err");
      const webErr = document.getElementById("prof-web-err");
      const phoneErr = document.getElementById("prof-phone-err");

      const em = emailInp.value.trim();
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
        emailErr.textContent = "Enter a valid email address.";
        emailErr.style.display = "block";
        valid = false;
      } else {
        emailErr.style.display = "none";
      }

      const wb = webInp.value.trim();
      if (wb && !/^https?:\/\/.+\..+/i.test(wb)) {
        webErr.textContent = "Website must start with http:// or https://";
        webErr.style.display = "block";
        valid = false;
      } else {
        webErr.style.display = "none";
      }

      const ph = phoneNumInp.value.trim();
      if (ph && ph.replace(/[^0-9]/g, "").length < 6) {
        phoneErr.textContent = "Enter at least 6 digits.";
        phoneErr.style.display = "block";
        valid = false;
      } else {
        phoneErr.style.display = "none";
      }
      return valid;
    }

    function markProfileDirty() {
      stickyBar.style.display = "flex";
      setDirty(true, saveFn, () => loadWorkspacePage("profile"));
    }

    const saveFn = async () => {
      if (!validateProfile()) {
        toast("Please fix the highlighted fields");
        return;
      }
      const fd = Object.fromEntries(new FormData(form).entries());
      const code = phoneCodeSel.value;
      const num = phoneNumInp.value.trim();
      fd.phone = num ? (code ? `${code} ${num}` : num) : "";
      fd.status = c.status || "active";
      await api("clients.php?id=" + c.id, { method: "PUT", body: fd });
      toast("Client profile updated");
      stickyBar.style.display = "none";
      setDirty(false, null, null);
      await refreshWorkspaceMeta();
    };
    state.pendingSaveFn = saveFn;

    form.addEventListener("input", () => {
      document.getElementById("prof-addr-count").textContent = `${addrInp.value.length} chars`;
      validateProfile();
      markProfileDirty();
    });
    phoneCodeSel.addEventListener("change", markProfileDirty);
    document.getElementById("prof-discard").addEventListener("click", () => {
      setDirty(false, null, null);
      loadWorkspacePage("profile");
      toast("Changes discarded");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      await saveFn();
    });

    // Logo Uploader (drag-drop + click)
    const dropBox = document.getElementById("prof-logo-drop");
    const logoValInp = document.getElementById("prof-logo-val");
    const logoImg = document.getElementById("prof-logo-img");
    const removeLogoBtn = document.getElementById("prof-logo-remove");

    async function uploadLogoFile(file) {
      if (!file) return;
      const fd = new FormData();
      fd.append("file", file);
      fd.append("client_id", String(c.id));
      try {
        const res = await fetch(baseUrl + "/api/media.php", {
          method: "POST",
          headers: { "X-CSRF-Token": csrf },
          body: fd,
        });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || "Upload failed");
        logoValInp.value = json.asset.file_path;
        logoImg.src = logoPreviewSrc(json.asset.file_path);
        removeLogoBtn.disabled = false;
        markProfileDirty();
        toast("Logo uploaded — save profile to apply");
      } catch (err) {
        toast(err.message);
      }
    }

    function pickLogoFile() {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*,.svg";
      inp.onchange = () => uploadLogoFile(inp.files && inp.files[0]);
      inp.click();
    }

    dropBox.addEventListener("click", (e) => {
      if (e.target.closest("#prof-logo-remove")) return;
      pickLogoFile();
    });
    dropBox.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropBox.style.borderColor = "var(--brand)";
    });
    dropBox.addEventListener("dragleave", () => {
      dropBox.style.borderColor = "var(--border-strong)";
    });
    dropBox.addEventListener("drop", (e) => {
      e.preventDefault();
      dropBox.style.borderColor = "var(--border-strong)";
      if (e.dataTransfer?.files?.[0]) uploadLogoFile(e.dataTransfer.files[0]);
    });
    removeLogoBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      logoValInp.value = "";
      logoImg.src = logoPreviewSrc("");
      removeLogoBtn.disabled = true;
      markProfileDirty();
    });

    const archBtn = document.getElementById("prof-archive-btn");
    if (archBtn) {
      archBtn.addEventListener("click", async () => {
        const ok = await confirmDialog("Archive Client", `Archive "${c.name}"? Their public digital cards will be hidden and inaccessible until restored.`, "Archive Client");
        if (!ok) return;
        await api("clients.php?id=" + c.id, { method: "DELETE" });
        setDirty(false, null, null);
        toast("Client archived");
        renderClients();
      });
    }
    const restBtn = document.getElementById("prof-restore-btn");
    if (restBtn) {
      restBtn.addEventListener("click", async () => {
        const ok = await confirmDialog("Restore Client", `Restore "${c.name}" back to Active?`, "Restore Client", false);
        if (!ok) return;
        await api("clients.php?id=" + c.id, { method: "PUT", body: { status: "active" } });
        setDirty(false, null, null);
        toast("Client restored");
        await refreshWorkspaceMeta();
        loadWorkspacePage("profile");
      });
    }
  }

  async function renderFormFieldsPage(card) {
    if (!card) {
      contentEl.innerHTML = `<div class="card card-pad">${emptyStateHtml("No Digital Card Yet", "Create a digital card first to configure its enquiry form.", "ff-new-card", "+ New Card")}</div>`;
      document.getElementById("ff-new-card").addEventListener("click", () => openNewCardModal(state.wsData.client));
      return;
    }
    const res = await api("cards.php?id=" + card.id);
    const draft = res.card.draft || {};
    const formEls = [];
    (draft.layout?.sections || []).forEach((s) => {
      (s.elements || []).forEach((el) => {
        if (el.type === "form") formEls.push(el);
      });
    });

    if (!formEls.length) {
      contentEl.innerHTML = `<div class="card card-pad">${emptyStateHtml("No Enquiry Form on This Card", "Add an Enquiry Form element in the Design builder to customize its fields here.", "ff-go-design", "Open Design Builder")}</div>`;
      document.getElementById("ff-go-design").addEventListener("click", () => loadWorkspacePage("design"));
      return;
    }

    let activeFormIdx = 0;

    function ensureFields(fc) {
      if (Array.isArray(fc.fields) && fc.fields.length) return fc.fields;
      return [
        { id: "name", name: "name", label: "Your Full Name", type: "text", enabled: true, required: true, placeholder: "Your name" },
        { id: "phone", name: "phone", label: "Phone / WhatsApp", type: "phone", enabled: true, required: true, placeholder: "+91 98765 43210" },
        { id: "email", name: "email", label: "Email Address", type: "email", enabled: true, required: false, placeholder: "you@company.com" },
        { id: "interested_in", name: "interested_in", label: "Interested in", type: "dropdown", enabled: true, required: false, options: fc.interests || ["General Enquiry"] },
        { id: "message", name: "message", label: "Message", type: "textarea", enabled: true, required: false, placeholder: "Your message..." },
      ];
    }

    const expandedAdv = new Set();

    function saveFormFn(fcRef) {
      return async () => {
        const notifyInp = document.getElementById("ff-set-notify");
        const notifyErr = document.getElementById("ff-notify-err");
        const em = notifyInp ? notifyInp.value.trim() : "";
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
          if (notifyErr) { notifyErr.textContent = "Enter a valid notification email."; notifyErr.style.display = "block"; }
          toast("Invalid notification email");
          return;
        }
        if (notifyErr) notifyErr.style.display = "none";
        await api("cards.php?id=" + card.id, { method: "PUT", body: { draft } });
        toast("Form preferences saved");
        setDirty(false, null, null);
        await refreshWorkspaceMeta();
        drawFormEditor();
      };
    }

    function drawFormEditor() {
      const formEl = formEls[activeFormIdx];
      const fc = formEl.content = formEl.content || {};
      const fields = fc.fields = ensureFields(fc);
      const defaultThreshold = Number(fc.abandonmentThresholdSec || settings.abandonment_inactivity_sec || 45);
      const saveFn = saveFormFn(fc);
      state.pendingSaveFn = saveFn;

      function markDirty() {
        setDirty(true, saveFn, () => loadWorkspacePage("form-fields"));
        const b = document.getElementById("ff-dirty-badge");
        if (b) b.style.display = "inline-flex";
        updateLivePreview();
      }

      const dotsSvg = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';

      contentEl.innerHTML = `
        <div class="card card-pad" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
          <div>
            <h3 style="font-size:17px;">Dynamic Form Fields Configuration</h3>
            <p style="margin:3px 0 0;font-size:13px;color:var(--muted);">Toggle fields, edit dropdown chips, or drag rows to reorder.</p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="badge badge-amber" id="ff-dirty-badge" style="display:${state.isDirty ? "inline-flex" : "none"};">Unsaved changes</span>
            <button type="button" class="btn btn-primary btn-sm" id="ff-save-btn">Save Form Preferences</button>
          </div>
        </div>

        ${formEls.length > 1 ? `
          <div class="seg-filter" style="margin-bottom:14px;">
            ${formEls.map((fe, idx) => `<button type="button" class="seg-filter-btn ${idx === activeFormIdx ? "active" : ""}" data-ff-tab="${idx}">${esc((fe.content && fe.content.title) || fe.name || "Form " + (idx + 1))}</button>`).join("")}
          </div>` : ""}

        <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:18px;align-items:start;">
          <!-- Left: Field List -->
          <div class="card card-pad">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <strong>${esc(fc.title || "Enquiry Form")} Fields</strong>
              <button type="button" class="btn btn-ghost btn-sm" id="ff-add-custom">+ Add custom field</button>
            </div>
            <div class="ff-list" id="ff-fields-list">
              ${fields.map((f, idx) => {
                const isAdv = expandedAdv.has(idx);
                const opts = Array.isArray(f.options) ? f.options : [];
                return `
                <div class="ff-row" draggable="true" data-ff-idx="${idx}" style="flex-direction:column;align-items:stretch;gap:8px;">
                  <div style="display:flex;align-items:center;gap:10px;width:100%;">
                    <span class="ff-drag-handle" title="Drag to reorder" aria-label="Drag to reorder">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>
                    </span>
                    <label class="switch" title="Show/hide field">
                      <input type="checkbox" data-ff-en="${idx}" ${f.enabled !== false ? "checked" : ""}>
                      <span class="switch-track"></span>
                    </label>
                    <input class="input" style="flex:1;min-width:0;height:34px;font-size:13px;font-weight:600;" data-ff-lbl="${idx}" value="${esc(f.label)}" aria-label="Field label">
                    <span class="badge badge-slate mono">${esc(f.type)}</span>
                    <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;">
                      <input type="checkbox" data-ff-req="${idx}" ${f.required ? "checked" : ""}> Required
                    </label>
                    <div class="menu-wrap">
                      <button type="button" class="menu-btn" data-ff-menu-btn="${idx}" aria-label="Field options" aria-haspopup="true">${dotsSvg}</button>
                      <div class="menu-dropdown" role="menu">
                        <button type="button" class="menu-item" role="menuitem" data-ff-adv="${idx}">${isAdv ? "Hide" : "Edit"} Options &amp; Placeholder</button>
                        <button type="button" class="menu-item" role="menuitem" data-ff-dup="${idx}">Duplicate Field</button>
                        <button type="button" class="menu-item is-danger" role="menuitem" data-ff-del="${idx}">Delete Field</button>
                      </div>
                    </div>
                  </div>
                  ${isAdv ? `
                    <div style="padding:10px 12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:var(--radius-sm);display:flex;flex-direction:column;gap:8px;">
                      <div class="field" style="margin:0;">
                        <label>Placeholder</label>
                        <input class="input" style="height:32px;font-size:12px;" data-ff-ph="${idx}" value="${esc(f.placeholder || "")}" placeholder="Enter placeholder text...">
                      </div>
                      ${f.type === "dropdown" ? `
                        <div class="field" style="margin:0;">
                          <label>Dropdown Options</label>
                          <div class="chip-input-box" style="gap:6px;">
                            ${opts.map((op, oi) => `
                              <span class="mime-chip">
                                ${oi > 0 ? `<button type="button" data-opt-move="${idx}:${oi}:-1" title="Move left" aria-label="Move left">‹</button>` : ""}
                                <span>${esc(op)}</span>
                                ${oi < opts.length - 1 ? `<button type="button" data-opt-move="${idx}:${oi}:1" title="Move right" aria-label="Move right">›</button>` : ""}
                                <button type="button" data-opt-del="${idx}:${oi}" title="Remove option" aria-label="Remove option">×</button>
                              </span>`).join("")}
                          </div>
                          <div style="display:flex;gap:6px;margin-top:6px;">
                            <input class="input" style="height:32px;font-size:12px;" id="ff-opt-add-inp-${idx}" placeholder="Add option...">
                            <button type="button" class="btn btn-ghost btn-sm" data-opt-add="${idx}">Add</button>
                          </div>
                        </div>` : ""}
                    </div>` : ""}
                </div>`;
              }).join("")}
            </div>
          </div>

          <!-- Right: Form Settings + Live Preview -->
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="card card-pad">
              <h3 style="font-size:15px;margin-bottom:12px;">Form Settings</h3>
              <div class="field"><label>Form Title</label><input class="input" id="ff-set-title" value="${esc(fc.title || "Send an enquiry")}"></div>
              <div class="field"><label>Submit Button Text</label><input class="input" id="ff-set-submit" value="${esc(fc.submitText || "Submit")}"></div>
              <div class="field"><label>Success Message</label><input class="input" id="ff-set-success" value="${esc(fc.successMessage || "Thank you! Your enquiry has been sent.")}"></div>
              <div class="field">
                <label>Notification Email</label>
                <div style="display:flex;gap:8px;">
                  <input class="input" type="email" id="ff-set-notify" placeholder="e.g. alerts@company.com" value="${esc(fc.notificationEmail || "")}">
                  <button type="button" class="btn btn-ghost btn-sm" id="ff-send-test" style="white-space:nowrap;">Send test enquiry</button>
                </div>
                <small style="font-size:11.5px;color:var(--muted);">Leave empty to disable email alerts.</small>
                <small id="ff-notify-err" style="display:none;color:var(--danger-text);font-size:11.5px;"></small>
              </div>
              <div class="field" style="margin-bottom:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <label>Abandonment Threshold</label>
                  <span class="badge badge-slate mono" id="ff-abandon-val">${defaultThreshold}s</span>
                </div>
                <input type="range" min="10" max="300" step="5" id="ff-set-abandon" value="${defaultThreshold}" style="width:100%;accent-color:var(--brand);margin:6px 0;">
                <small id="ff-abandon-hint" style="font-size:11.5px;color:var(--muted);">Capture partial submissions after ${defaultThreshold}s of inactivity.</small>
              </div>
            </div>

            <div class="card card-pad">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <h3 style="font-size:15px;">Live Form Preview</h3>
                <span class="badge badge-slate">Real-time</span>
              </div>
              <div id="ff-live-preview" style="border:1px solid var(--border);border-radius:var(--radius-md);padding:14px;background:var(--surface-alt);"></div>
            </div>
          </div>
        </div>`;

      function updateLivePreview() {
        const box = document.getElementById("ff-live-preview");
        if (!box) return;
        const enabledFields = fields.filter((f) => f.enabled !== false);
        box.innerHTML = `
          <div style="font-size:15px;font-weight:700;color:var(--ink);margin-bottom:10px;">${esc(fc.title || "Send an enquiry")}</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${enabledFields.map((f) => {
              const reqMark = f.required ? " *" : "";
              if (f.type === "textarea") {
                return `<div><div style="font-size:11.5px;font-weight:600;margin-bottom:3px;">${esc(f.label)}${reqMark}</div><textarea class="textarea" rows="2" disabled placeholder="${esc(f.placeholder || "")}"></textarea></div>`;
              }
              if (f.type === "dropdown") {
                return `<div><div style="font-size:11.5px;font-weight:600;margin-bottom:3px;">${esc(f.label)}${reqMark}</div><select class="select" disabled>${(f.options || ["Option 1"]).map((o) => `<option>${esc(o)}</option>`).join("")}</select></div>`;
              }
              if (f.type === "checkbox") {
                return `<label style="display:flex;align-items:center;gap:6px;font-size:12px;"><input type="checkbox" disabled> ${esc(f.label)}${reqMark}</label>`;
              }
              return `<div><div style="font-size:11.5px;font-weight:600;margin-bottom:3px;">${esc(f.label)}${reqMark}</div><input class="input" style="height:34px;" disabled placeholder="${esc(f.placeholder || "")}"></div>`;
            }).join("")}
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:4px;" disabled>${esc(fc.submitText || "Submit")}</button>
          </div>`;
      }
      updateLivePreview();

      contentEl.querySelectorAll("[data-ff-tab]").forEach((b) => b.addEventListener("click", () => {
        activeFormIdx = Number(b.getAttribute("data-ff-tab"));
        drawFormEditor();
      }));

      contentEl.querySelectorAll("[data-ff-en]").forEach((cb) => cb.addEventListener("change", () => {
        fields[Number(cb.getAttribute("data-ff-en"))].enabled = cb.checked;
        markDirty();
      }));
      contentEl.querySelectorAll("[data-ff-lbl]").forEach((inp) => inp.addEventListener("input", () => {
        fields[Number(inp.getAttribute("data-ff-lbl"))].label = inp.value;
        markDirty();
      }));
      contentEl.querySelectorAll("[data-ff-ph]").forEach((inp) => inp.addEventListener("input", () => {
        fields[Number(inp.getAttribute("data-ff-ph"))].placeholder = inp.value;
        markDirty();
      }));
      contentEl.querySelectorAll("[data-ff-req]").forEach((cb) => cb.addEventListener("change", () => {
        fields[Number(cb.getAttribute("data-ff-req"))].required = cb.checked;
        markDirty();
      }));

      contentEl.querySelectorAll("[data-ff-menu-btn]").forEach((b) => b.addEventListener("click", (e) => {
        e.stopPropagation();
        const menu = b.closest(".menu-wrap").querySelector(".menu-dropdown");
        const isOpen = menu.classList.contains("open");
        contentEl.querySelectorAll(".menu-dropdown.open").forEach((m) => m.classList.remove("open"));
        if (!isOpen) menu.classList.add("open");
      }));
      contentEl.querySelectorAll("[data-ff-adv]").forEach((b) => b.addEventListener("click", () => {
        const idx = Number(b.getAttribute("data-ff-adv"));
        if (expandedAdv.has(idx)) expandedAdv.delete(idx);
        else expandedAdv.add(idx);
        drawFormEditor();
      }));
      contentEl.querySelectorAll("[data-ff-dup]").forEach((b) => b.addEventListener("click", () => {
        const idx = Number(b.getAttribute("data-ff-dup"));
        const copy = JSON.parse(JSON.stringify(fields[idx]));
        copy.id = copy.name + "_" + Date.now();
        copy.name = copy.name + "_copy";
        copy.label = copy.label + " (Copy)";
        fields.splice(idx + 1, 0, copy);
        markDirty();
        drawFormEditor();
      }));
      contentEl.querySelectorAll("[data-ff-del]").forEach((b) => b.addEventListener("click", async () => {
        const idx = Number(b.getAttribute("data-ff-del"));
        const ok = await confirmDialog("Delete Field", `Remove "${fields[idx].label}" from the form?`, "Delete Field");
        if (!ok) return;
        fields.splice(idx, 1);
        expandedAdv.delete(idx);
        markDirty();
        drawFormEditor();
      }));

      // Dropdown option chip actions
      contentEl.querySelectorAll("[data-opt-add]").forEach((b) => b.addEventListener("click", () => {
        const idx = Number(b.getAttribute("data-opt-add"));
        const inp = document.getElementById(`ff-opt-add-inp-${idx}`);
        const val = (inp?.value || "").trim();
        if (!val) return;
        fields[idx].options = fields[idx].options || [];
        fields[idx].options.push(val);
        if (fields[idx].name === "interested_in") fc.interests = fields[idx].options;
        markDirty();
        drawFormEditor();
      }));
      contentEl.querySelectorAll("[data-opt-del]").forEach((b) => b.addEventListener("click", () => {
        const [fi, oi] = b.getAttribute("data-opt-del").split(":").map(Number);
        fields[fi].options.splice(oi, 1);
        if (fields[fi].name === "interested_in") fc.interests = fields[fi].options;
        markDirty();
        drawFormEditor();
      }));
      contentEl.querySelectorAll("[data-opt-move]").forEach((b) => b.addEventListener("click", () => {
        const [fi, oi, delta] = b.getAttribute("data-opt-move").split(":").map(Number);
        const opts = fields[fi].options;
        const [item] = opts.splice(oi, 1);
        opts.splice(oi + delta, 0, item);
        if (fields[fi].name === "interested_in") fc.interests = opts;
        markDirty();
        drawFormEditor();
      }));

      // Drag to reorder
      let dragIdx = null;
      contentEl.querySelectorAll(".ff-row").forEach((row) => {
        row.addEventListener("dragstart", () => {
          dragIdx = Number(row.getAttribute("data-ff-idx"));
          row.classList.add("is-dragging");
        });
        row.addEventListener("dragend", () => row.classList.remove("is-dragging"));
        row.addEventListener("dragover", (e) => e.preventDefault());
        row.addEventListener("drop", () => {
          const dropIdx = Number(row.getAttribute("data-ff-idx"));
          if (dragIdx === null || dragIdx === dropIdx) return;
          const [moved] = fields.splice(dragIdx, 1);
          fields.splice(dropIdx, 0, moved);
          markDirty();
          drawFormEditor();
        });
      });

      document.getElementById("ff-set-title").addEventListener("input", (e) => { fc.title = e.target.value; markDirty(); });
      document.getElementById("ff-set-submit").addEventListener("input", (e) => { fc.submitText = e.target.value; markDirty(); });
      document.getElementById("ff-set-success").addEventListener("input", (e) => { fc.successMessage = e.target.value; markDirty(); });
      document.getElementById("ff-set-notify").addEventListener("input", (e) => { fc.notificationEmail = e.target.value; markDirty(); });
      document.getElementById("ff-set-abandon").addEventListener("input", (e) => {
        const v = Number(e.target.value || 45);
        fc.abandonmentThresholdSec = v;
        document.getElementById("ff-abandon-val").textContent = `${v}s`;
        document.getElementById("ff-abandon-hint").textContent = `Capture partial submissions after ${v}s of inactivity.`;
        markDirty();
      });
      document.getElementById("ff-send-test").addEventListener("click", () => {
        const em = document.getElementById("ff-set-notify").value.trim();
        if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
          toast("Enter a valid notification email first");
          return;
        }
        toast(`Test enquiry preview queued for ${em}`);
      });

      // Add Custom Field Type Picker Modal
      document.getElementById("ff-add-custom").addEventListener("click", () => {
        const TYPES = [
          ["text", "Short Text"], ["phone", "Phone"], ["email", "Email"],
          ["dropdown", "Dropdown"], ["textarea", "Long Text"], ["checkbox", "Checkbox"], ["date", "Date"],
        ];
        let pickedType = "text";
        const m = openModal("Add Custom Field", `
          <form id="add-cf-form">
            <div class="field"><label>Choose Field Type</label>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;">
                ${TYPES.map(([k, lbl], i) => `<button type="button" class="tpl-pick-card ${i === 0 ? "selected" : ""}" data-cf-type="${k}" style="padding:8px 10px;"><b style="font-size:12.5px;">${lbl}</b><span class="mono" style="font-size:10.5px;color:var(--muted);">${k}</span></button>`).join("")}
              </div>
            </div>
            <div class="field"><label>Field Label *</label><input class="input" name="label" required placeholder="e.g., Company Name"></div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:14px;">
              <input type="checkbox" name="required"> Required field
            </label>
            <button type="submit" class="btn btn-primary" style="width:100%;">Add Field</button>
          </form>`);
        m.querySelectorAll("[data-cf-type]").forEach((b) => b.addEventListener("click", () => {
          pickedType = b.getAttribute("data-cf-type");
          m.querySelectorAll("[data-cf-type]").forEach((x) => x.classList.toggle("selected", x === b));
        }));
        m.querySelector("#add-cf-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          const key = fd.label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || ("field_" + Date.now());
          fields.push({
            id: key + "_" + Date.now(),
            name: key,
            label: fd.label,
            type: pickedType,
            enabled: true,
            required: !!fd.required,
            options: pickedType === "dropdown" ? ["Option 1", "Option 2"] : undefined,
          });
          if (pickedType === "dropdown") expandedAdv.add(fields.length - 1);
          m.remove();
          markDirty();
          drawFormEditor();
        });
      });

      document.getElementById("ff-save-btn").addEventListener("click", saveFn);
    }

    drawFormEditor();
  }

  function renderPermissionsPage() {
    const ws = state.wsData;
    const p = ws.permissions || {};
    const portalUsers = ws.portal_users || [];

    const PRESETS = [
      { key: "view", label: "View only", vals: { can_edit_content: 0, can_add_elements: 0, can_delete_sections: 0, can_edit_design: 0, can_upload_media: 0, can_publish: 0, can_export_leads: 0 } },
      { key: "editor", label: "Editor", vals: { can_edit_content: 1, can_add_elements: 1, can_delete_sections: 0, can_edit_design: 1, can_upload_media: 1, can_publish: 0, can_export_leads: 1 } },
      { key: "editor_pub", label: "Editor + Publisher", vals: { can_edit_content: 1, can_add_elements: 1, can_delete_sections: 0, can_edit_design: 1, can_upload_media: 1, can_publish: 1, can_export_leads: 1 } },
      { key: "full", label: "Full access", vals: { can_edit_content: 1, can_add_elements: 1, can_delete_sections: 1, can_edit_design: 1, can_upload_media: 1, can_publish: 1, can_export_leads: 1 } },
    ];

    const GROUPS = [
      {
        title: "Content",
        items: [
          ["can_edit_content", "Edit card content", "Modify text, headings, contact info, and links."],
          ["can_add_elements", "Add new elements", "Insert new supported blocks into sections."],
          ["can_delete_sections", "Delete sections", "Remove entire sections from the card layout."],
        ],
      },
      {
        title: "Design",
        items: [
          ["can_edit_design", "Colors & styling", "Customize predefined brand colors and font pairings."],
          ["can_upload_media", "Upload images & PDFs", "Upload logos, executive photos, and brochures."],
        ],
      },
      {
        title: "Publishing",
        items: [
          ["can_publish", "Publish directly", "Push draft changes live without admin approval."],
        ],
      },
      {
        title: "Data",
        items: [
          ["can_export_leads", "Export leads CSV", "Download submitted enquiries and lead records."],
        ],
      },
    ];

    const dotsSvg = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';

    contentEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:18px;align-items:start;">
        <!-- Left: Grouped Permissions & Role Presets -->
        <div class="card card-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:15.5px;">Client Editing &amp; Publishing Permissions</h3>
              <p style="margin:2px 0 0;font-size:12px;color:var(--muted);">Control what this client can modify in their portal.</p>
            </div>
            <span class="badge badge-slate" id="perm-preset-badge">Custom</span>
          </div>

          <div class="seg-filter" role="group" aria-label="Role presets" style="margin-bottom:16px;flex-wrap:wrap;">
            ${PRESETS.map((pr) => `<button type="button" class="seg-filter-btn" data-perm-preset="${pr.key}">${esc(pr.label)}</button>`).join("")}
          </div>

          <form id="perm-form" style="display:flex;flex-direction:column;gap:14px;">
            ${GROUPS.map((g) => `
              <div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:12px 14px;background:var(--surface-alt);">
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-bottom:8px;">${esc(g.title)}</div>
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${g.items.map(([k, lbl, desc]) => `
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                      <div style="min-width:0;">
                        <div style="font-size:13px;font-weight:600;color:var(--ink);">${esc(lbl)}</div>
                        <div style="font-size:12px;color:var(--muted);">${esc(desc)}</div>
                      </div>
                      <label class="switch" aria-label="${esc(lbl)}">
                        <input type="checkbox" name="${k}" ${Number(p[k]) ? "checked" : ""}>
                        <span class="switch-track"></span>
                      </label>
                    </div>`).join("")}
                </div>
              </div>`).join("")}
            <div>
              <button type="submit" class="btn btn-primary btn-sm">Save Permissions</button>
            </div>
          </form>
        </div>

        <!-- Right: Client Portal Users Table -->
        <div class="card">
          <div style="padding:16px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:15.5px;">Client Portal Users</h3>
              <span style="font-size:12px;color:var(--muted);">Manage client logins for the isolated portal</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-add-portal-user">+ Add Portal Login</button>
          </div>
          ${portalUsers.length ? `
            <div class="table-wrap">
              <table class="saas-table">
                <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Last Login</th><th class="is-right">Actions</th></tr></thead>
                <tbody>
                  ${portalUsers.map((u) => `
                    <tr>
                      <td><b>${esc(u.name)}</b></td>
                      <td style="font-size:12.5px;color:var(--muted);">${esc(u.email)}</td>
                      <td><span class="badge ${u.status === "active" ? "badge-green" : "badge-slate"}">${esc(u.status)}</span></td>
                      <td style="font-size:12px;color:var(--muted);" title="${esc(u.last_login_at || "Never signed in")}">${u.last_login_at ? esc(relativeTime(u.last_login_at).replace("Updated ", "")) : "Never"}</td>
                      <td class="is-right">
                        <div class="menu-wrap">
                          <button type="button" class="menu-btn" data-pu-menu="${u.id}" aria-label="User actions" aria-haspopup="true">${dotsSvg}</button>
                          <div class="menu-dropdown" role="menu">
                            <button type="button" class="menu-item" role="menuitem" data-pu-edit="${u.id}">Edit Credential</button>
                            <button type="button" class="menu-item" role="menuitem" data-pu-toggle="${u.id}">${u.status === "active" ? "Deactivate" : "Activate"}</button>
                            <button type="button" class="menu-item is-danger" role="menuitem" data-pu-del="${u.id}">Delete User</button>
                          </div>
                        </div>
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>` : `
            <div class="empty-state" style="padding:32px 20px;">
              <div class="empty-icon">${SVG.profile}</div>
              <h3>No portal logins yet</h3>
              <p>Create a login so the client can view analytics, leads, and permitted card edits.</p>
              <button type="button" class="btn btn-primary btn-sm" id="empty-add-pu">+ Add Portal Login</button>
            </div>`}
        </div>
      </div>`;

    const permForm = document.getElementById("perm-form");
    const presetBadge = document.getElementById("perm-preset-badge");

    function readCurrentPermMap() {
      const m = {};
      permForm.querySelectorAll("input[type=checkbox]").forEach((cb) => { m[cb.name] = cb.checked ? 1 : 0; });
      return m;
    }

    function syncPresetIndicator() {
      const cur = readCurrentPermMap();
      const matched = PRESETS.find((pr) => Object.keys(pr.vals).every((k) => Number(cur[k]) === Number(pr.vals[k])));
      contentEl.querySelectorAll("[data-perm-preset]").forEach((b) => b.classList.toggle("active", matched && b.getAttribute("data-perm-preset") === matched.key));
      presetBadge.textContent = matched ? matched.label : "Custom";
      presetBadge.className = "badge " + (matched ? "badge-green" : "badge-amber");
    }
    syncPresetIndicator();

    const savePermsFn = async () => {
      const body = readCurrentPermMap();
      await api("clients.php?id=" + ws.client.id + "&action=permissions", { method: "POST", body });
      toast("Permissions saved");
      setDirty(false, null, null);
      await refreshWorkspaceMeta();
    };

    contentEl.querySelectorAll("[data-perm-preset]").forEach((btn) => btn.addEventListener("click", () => {
      const pr = PRESETS.find((x) => x.key === btn.getAttribute("data-perm-preset"));
      if (!pr) return;
      Object.entries(pr.vals).forEach(([k, v]) => {
        const cb = permForm.querySelector(`input[name="${k}"]`);
        if (cb) cb.checked = !!v;
      });
      syncPresetIndicator();
      setDirty(true, savePermsFn, () => loadWorkspacePage("permissions"));
    }));

    permForm.addEventListener("change", () => {
      syncPresetIndicator();
      setDirty(true, savePermsFn, () => loadWorkspacePage("permissions"));
    });
    permForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await savePermsFn();
    });

    function openAddPortalModal() {
      const m = openModal("Add Portal Login", `
        <form id="portal-user-modal-form">
          <div class="field"><label>Name *</label><input class="input" name="name" required placeholder="Full name"></div>
          <div class="field"><label>Email *</label><input class="input" type="email" name="email" required placeholder="e.g. team@company.com"></div>
          <div class="field">
            <label>Password (min 6 chars) *</label>
            <div style="display:flex;gap:6px;">
              <input class="input" type="password" name="password" id="pu-pass-inp" required minlength="6" placeholder="Min 6 characters">
              <button type="button" class="btn btn-ghost btn-sm" id="pu-pass-toggle">Show</button>
            </div>
            <small id="pu-pass-strength" style="font-size:11.5px;color:var(--muted);margin-top:3px;">Enter at least 6 characters.</small>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:14px;">
            <input type="checkbox" name="send_invite" checked> Send invite email with login details
          </label>
          <button type="submit" class="btn btn-primary" style="width:100%;">Create Portal User</button>
        </form>`);
      const pInp = m.querySelector("#pu-pass-inp");
      const pTog = m.querySelector("#pu-pass-toggle");
      const pStr = m.querySelector("#pu-pass-strength");
      pTog.addEventListener("click", () => {
        const show = pInp.type === "password";
        pInp.type = show ? "text" : "password";
        pTog.textContent = show ? "Hide" : "Show";
      });
      pInp.addEventListener("input", () => {
        const v = pInp.value;
        if (v.length < 6) { pStr.textContent = "Too short (min 6 characters)"; pStr.style.color = "var(--danger-text)"; }
        else if (v.length >= 10 && /[0-9]/.test(v) && /[^a-zA-Z0-9]/.test(v)) { pStr.textContent = "Strength: Strong"; pStr.style.color = "var(--success-text)"; }
        else { pStr.textContent = "Strength: Fair (add numbers or symbols for stronger security)"; pStr.style.color = "var(--warning-text)"; }
      });
      m.querySelector("#portal-user-modal-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target).entries());
        await api("clients.php?id=" + ws.client.id + "&action=create_portal_user", { method: "POST", body: fd });
        m.remove();
        toast(fd.send_invite ? "Portal user created & invite queued" : "Portal user created");
        await refreshWorkspaceMeta();
        renderPermissionsPage();
      });
    }

    document.getElementById("btn-add-portal-user").addEventListener("click", openAddPortalModal);
    const empBtn = document.getElementById("empty-add-pu");
    if (empBtn) empBtn.addEventListener("click", openAddPortalModal);

    contentEl.querySelectorAll("[data-pu-menu]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const menu = b.closest(".menu-wrap").querySelector(".menu-dropdown");
      const isOpen = menu.classList.contains("open");
      contentEl.querySelectorAll(".menu-dropdown.open").forEach((m) => m.classList.remove("open"));
      if (!isOpen) menu.classList.add("open");
    }));

    contentEl.querySelectorAll("[data-pu-edit]").forEach((b) => b.addEventListener("click", () => {
      const pu = portalUsers.find((x) => Number(x.id) === Number(b.getAttribute("data-pu-edit")));
      if (!pu) return;
      const m = openModal("Edit Portal Credential", `
        <form id="pu-edit-form">
          <div class="field"><label>Name *</label><input class="input" name="name" required value="${esc(pu.name)}"></div>
          <div class="field"><label>Email *</label><input class="input" type="email" name="email" required value="${esc(pu.email)}"></div>
          <div class="field"><label>New Password (leave blank to keep current)</label>
            <div style="display:flex;gap:6px;">
              <input class="input" type="password" name="password" id="pu-edit-pass" minlength="6" placeholder="Min 6 characters">
              <button type="button" class="btn btn-ghost btn-sm" id="pu-edit-ptog">Show</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Save Changes</button>
        </form>`);
      m.querySelector("#pu-edit-ptog").addEventListener("click", () => {
        const inp = m.querySelector("#pu-edit-pass");
        const show = inp.type === "password";
        inp.type = show ? "text" : "password";
        m.querySelector("#pu-edit-ptog").textContent = show ? "Hide" : "Show";
      });
      m.querySelector("#pu-edit-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target).entries());
        await api("clients.php?id=" + ws.client.id + "&action=update_portal_user", {
          method: "POST",
          body: { user_id: pu.id, ...fd },
        });
        m.remove();
        toast("Credential updated");
        await refreshWorkspaceMeta();
        renderPermissionsPage();
      });
    }));

    contentEl.querySelectorAll("[data-pu-toggle]").forEach((b) => b.addEventListener("click", async () => {
      const pu = portalUsers.find((x) => Number(x.id) === Number(b.getAttribute("data-pu-toggle")));
      if (!pu) return;
      if (pu.status === "active") {
        const ok = await confirmDialog("Deactivate Credential", `Deactivate login for "${pu.email}"? They will no longer be able to sign in.`, "Deactivate");
        if (!ok) return;
      }
      await api("clients.php?id=" + ws.client.id + "&action=toggle_portal_user", {
        method: "POST",
        body: { user_id: pu.id },
      });
      toast(pu.status === "active" ? "Credential deactivated" : "Credential activated");
      await refreshWorkspaceMeta();
      renderPermissionsPage();
    }));

    contentEl.querySelectorAll("[data-pu-del]").forEach((b) => b.addEventListener("click", async () => {
      const pu = portalUsers.find((x) => Number(x.id) === Number(b.getAttribute("data-pu-del")));
      if (!pu) return;
      const ok = await confirmDialog("Delete Credential", `Permanently delete portal login "${pu.email}"? This cannot be undone.`, "Delete Credential");
      if (!ok) return;
      await api("clients.php?id=" + ws.client.id + "&action=delete_portal_user", {
        method: "POST",
        body: { user_id: pu.id },
      });
      toast("Credential deleted");
      await refreshWorkspaceMeta();
      renderPermissionsPage();
    }));
  }

  // ================= GLOBAL: TEMPLATES =================
  async function renderTemplates() {
    exitDesignFocusMode();
    state.mode = "global";
    state.globalNav = "templates";
    state.editorCtrl = null;
    setDirty(false, null, null);
    syncUrl();
    renderGlobalSidebar();
    setTopbar("Templates", null, `
      <span class="badge badge-green">3 Master Templates</span>`);
    contentEl.innerHTML = skeletonHtml("cards");

    const { templates } = await api("templates.php");
    const categories = Array.from(new Set(templates.map((t) => t.category).filter(Boolean))).sort();
    let searchQ = "";
    let catFilter = "";
    let sortBy = "recent";
    let viewMode = localStorage.getItem("dct_tpl_view") || "grid"; // grid | list
    const tplConfigCache = new Map();

    async function getTemplateConfig(tplId) {
      if (tplConfigCache.has(tplId)) return tplConfigCache.get(tplId);
      const res = await api("templates.php?id=" + tplId);
      const cfg = res.config || null;
      tplConfigCache.set(tplId, cfg);
      return cfg;
    }

    function cardCountLabel(n) {
      return n === 1 ? "1 card" : `${n} cards`;
    }

    function highlightMatch(text, query) {
      const str = String(text || "");
      const q = String(query || "").trim();
      if (!q) return esc(str);
      const lower = str.toLowerCase();
      const ql = q.toLowerCase();
      let out = "";
      let idx = 0;
      let pos = lower.indexOf(ql, idx);
      while (pos !== -1) {
        out += esc(str.slice(idx, pos)) + `<mark class="hl-match">${esc(str.slice(pos, pos + q.length))}</mark>`;
        idx = pos + q.length;
        pos = lower.indexOf(ql, idx);
      }
      out += esc(str.slice(idx));
      return out;
    }

    function openUsedByClients(tpl) {
      const ids = String(tpl.used_by_client_ids || "").split(",").map((x) => Number(x.trim())).filter(Boolean);
      const names = String(tpl.used_by_clients || "").split(",").map((x) => x.trim()).filter(Boolean);
      if (ids.length === 1) {
        openWorkspace(ids[0], "overview");
        return;
      }
      if (!ids.length) {
        renderClients();
        return;
      }
      const m = openModal(`Clients Using "${tpl.name}"`, `
        <p style="font-size:13px;color:var(--muted);margin:0 0 12px;">Select a client workspace to view or manage their card:</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ids.map((cid, i) => `
            <button type="button" class="btn btn-ghost" style="justify-content:space-between;width:100%;" data-jump-client="${cid}">
              <span>${esc(names[i] || ("Client #" + cid))}</span>
              <span style="font-size:12px;color:var(--muted);">Open Workspace &#8594;</span>
            </button>`).join("")}
        </div>`);
      m.querySelectorAll("[data-jump-client]").forEach((b) => b.addEventListener("click", () => {
        const cid = Number(b.getAttribute("data-jump-client"));
        m.remove();
        openWorkspace(cid, "overview");
      }));
    }

    async function openTemplatePreview(tpl) {
      let deviceMode = "mobile";
      const m = openModal(`${tpl.name} — Live Preview`, `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;">
          <div class="seg-filter" role="group" aria-label="Preview device">
            <button type="button" class="seg-filter-btn active" data-prev-dev="mobile">Mobile</button>
            <button type="button" class="seg-filter-btn" data-prev-dev="desktop">Desktop</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="tpl-prev-use">Use for new client</button>
          </div>
        </div>
        <div id="tpl-modal-preview" style="display:flex;justify-content:center;padding:4px 0;">
          <div style="color:var(--muted);font-size:13px;padding:32px;">Loading preview...</div>
        </div>`, { wide: true });

      const cfg = await getTemplateConfig(Number(tpl.id));
      const host = m.querySelector("#tpl-modal-preview");

      function renderPreviewFrame() {
        if (!cfg) {
          host.innerHTML = `<p style="color:var(--muted);font-size:13px;">No preview available for this template yet.</p>`;
          return;
        }
        if (deviceMode === "mobile") {
          host.innerHTML = `<div style="width:395px;max-width:100%;height:600px;max-height:66vh;border-radius:28px;overflow:hidden;border:5px solid #1E293B;box-shadow:0 16px 36px rgba(15,23,42,0.18);background:#fff;"><div id="tpl-modal-mount" style="height:100%;overflow-y:auto;"></div></div>`;
        } else {
          host.innerHTML = `<div class="is-desktop" style="width:100%;max-width:820px;height:600px;max-height:66vh;border-radius:14px;overflow:hidden;border:1px solid var(--border-strong);box-shadow:0 12px 28px rgba(15,23,42,0.12);background:#fff;"><div id="tpl-modal-mount" style="height:100%;overflow-y:auto;"></div></div>`;
        }
        window.CardRenderer.render(host.querySelector("#tpl-modal-mount"), cfg, { baseUrl, viewport: deviceMode });
      }

      renderPreviewFrame();

      m.querySelectorAll("[data-prev-dev]").forEach((b) => b.addEventListener("click", () => {
        deviceMode = b.getAttribute("data-prev-dev");
        m.querySelectorAll("[data-prev-dev]").forEach((x) => x.classList.toggle("active", x === b));
        renderPreviewFrame();
      }));

      m.querySelector("#tpl-prev-use").addEventListener("click", () => {
        m.remove();
        openAddClientWizard(Number(tpl.id));
      });
    }

    contentEl.innerHTML = `
      <div class="card card-pad" style="margin-bottom:16px;padding:12px 16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;flex:1;min-width:240px;">
            <input class="input" id="tpl-search" placeholder="Search templates..." style="max-width:280px;">
            <select class="select" id="tpl-sort" style="width:auto;" aria-label="Sort templates">
              <option value="recent">Sort: Recently Updated</option>
              <option value="az">Sort: Name (A–Z)</option>
              <option value="used">Sort: Most Used</option>
              <option value="version">Sort: Version</option>
            </select>
          </div>
          <div class="seg-filter" role="group" aria-label="View mode">
            <button type="button" class="seg-filter-btn ${viewMode === "list" ? "active" : ""}" data-tpl-view="list">List</button>
            <button type="button" class="seg-filter-btn ${viewMode === "grid" ? "active" : ""}" data-tpl-view="grid">Grid</button>
          </div>
        </div>
        <div class="tpl-cat-chips" id="tpl-cat-chips" role="group" aria-label="Filter by category">
          <button type="button" class="tpl-chip active" data-cat-chip="">All (${templates.length})</button>
          ${categories.map((c) => {
            const cnt = templates.filter((t) => t.category === c).length;
            return `<button type="button" class="tpl-chip" data-cat-chip="${esc(c)}">${esc(c)} (${cnt})</button>`;
          }).join("")}
        </div>
      </div>
      <div id="tpl-body"></div>`;

    const bodyEl = document.getElementById("tpl-body");

    async function openVersionHistoryDrawer(tpl) {
      const res = await api("templates.php?id=" + tpl.id);
      const versions = res.versions || [];
      const ov = document.createElement("div");
      ov.className = "drawer-overlay";
      ov.innerHTML = `
        <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Template Version History">
          <div class="drawer-head">
            <div>
              <h3 style="font-size:16px;">Version History</h3>
              <span style="font-size:12px;color:var(--muted);">${esc(tpl.name)} · Current v${esc(tpl.current_version)}</span>
            </div>
            <button type="button" class="ed-icon-btn" id="tvh-close" aria-label="Close" title="Close">${SVG.close}</button>
          </div>
          <div class="drawer-body">
            ${versions.length ? versions.map((v) => `
              <div class="drawer-section" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <div>
                  <div><b class="mono">v${esc(v.version)}</b></div>
                  <div class="mono" style="font-size:11.5px;color:var(--muted);">${esc(v.created_at)}</div>
                  ${v.notes ? `<div style="font-size:12px;color:var(--body);margin-top:4px;">${esc(v.notes)}</div>` : ""}
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-tvh-restore="${v.id}" data-tvh-ver="${esc(v.version)}">Restore as new version</button>
              </div>`).join("") : `<p style="font-size:13px;color:var(--muted);">No versions found.</p>`}
          </div>
        </div>`;
      ov.addEventListener("click", (e) => {
        if (e.target === ov || e.target.closest("#tvh-close")) ov.remove();
      });
      ov.querySelectorAll("[data-tvh-restore]").forEach((b) => b.addEventListener("click", async () => {
        const ver = b.getAttribute("data-tvh-ver");
        const ok = await confirmDialog("Restore Template Version", `Create a new version of "${tpl.name}" from v${ver}?`, "Restore as New Version", false);
        if (!ok) return;
        const r = await api(`templates.php?id=${tpl.id}&action=restore_version`, {
          method: "POST",
          body: { version_id: Number(b.getAttribute("data-tvh-restore")) },
        });
        toast("Restored as v" + r.version);
        ov.remove();
        renderTemplates();
      }));
      document.body.appendChild(ov);
    }

    async function handleEditTemplate(tpl) {
      const count = Number(tpl.cards_using || 0);
      if (count > 0) {
        const m = openModal("Template Used by Live Cards", `
          <p style="font-size:13.5px;color:var(--body);margin:0 0 10px;">
            Changes affect <strong>${cardCountLabel(count)}</strong>${tpl.used_by_clients ? ` (${esc(tpl.used_by_clients)})` : ""}. Create a new version?
          </p>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 16px;">
            Saving in the editor creates a new version of this template, or you can duplicate it into an independent copy first.
          </p>
          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="t-warn-cancel">Cancel</button>
            <button type="button" class="btn btn-ghost btn-sm" id="t-warn-dup">Duplicate as Copy</button>
            <button type="button" class="btn btn-primary btn-sm" id="t-warn-ver">Create New Version</button>
          </div>`);
        m.querySelector("#t-warn-cancel").addEventListener("click", () => m.remove());
        m.querySelector("#t-warn-dup").addEventListener("click", async () => {
          const dup = await api("templates.php?id=" + tpl.id + "&action=duplicate", { method: "POST", body: {} });
          m.remove();
          toast("Duplicated as copy");
          editTemplate(Number(dup.id));
        });
        m.querySelector("#t-warn-ver").addEventListener("click", () => {
          m.remove();
          editTemplate(Number(tpl.id));
        });
        return;
      }
      editTemplate(Number(tpl.id));
    }

    function menuIconSvg() {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`;
    }

    function drawTemplates() {
      const ql = searchQ.trim().toLowerCase();
      const filtered = templates
        .filter((t) => {
          if (catFilter && t.category !== catFilter) return false;
          if (ql && !(t.name + " " + (t.category || "")).toLowerCase().includes(ql)) return false;
          return true;
        })
        .sort((a, b) => {
          if (sortBy === "az") return String(a.name || "").localeCompare(String(b.name || ""));
          if (sortBy === "used") return Number(b.cards_using || 0) - Number(a.cards_using || 0);
          if (sortBy === "version") return String(b.current_version || "").localeCompare(String(a.current_version || ""), undefined, { numeric: true });
          return String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || ""));
        });

      if (!filtered.length) {
        bodyEl.innerHTML = `<div class="card card-pad">${emptyStateHtml(
          "No templates found",
          templates.length ? "Try clearing your search or category filter." : "Create a reusable master template for client digital cards.",
          "empty-new-tpl",
          "+ New Template"
        )}</div>`;
        const et = document.getElementById("empty-new-tpl");
        if (et) et.addEventListener("click", openNewTpl);
        return;
      }

      if (viewMode === "grid") {
        bodyEl.innerHTML = `
          <div class="tpl-grid">
            ${filtered.map((t) => {
              const count = Number(t.cards_using || 0);
              const tip = count > 0 && t.used_by_clients ? `Open client(s): ${t.used_by_clients}` : "Not assigned to any card yet";
              const usedHtml = count > 0
                ? `<button type="button" class="tpl-used-link" data-used-tpl="${t.id}" title="${esc(tip)}">Used by ${cardCountLabel(count)}</button>`
                : `<span class="badge badge-slate" title="${esc(tip)}">Used by ${cardCountLabel(count)}</span>`;
              const starterHtml = Number(t.is_starter) === 1 ? `<span class="tpl-starter-tag">Starter</span>` : "";
              return `
              <div class="tpl-card">
                <div class="tpl-preview-stage" data-prev-tpl="${t.id}" title="Click for interactive preview">
                  <div class="tpl-preview-phone" id="tpl-thumb-${t.id}">
                    <div style="display:flex;align-items:center;justify-content:center;height:100%;color:#64748B;font-size:20px;">Loading preview...</div>
                  </div>
                  <span class="tpl-preview-badge">Interactive Preview</span>
                </div>
                <div class="card-pad" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;margin-bottom:6px;">
                      <strong style="font-size:15px;">${highlightMatch(t.name, searchQ)}</strong>
                      <span class="badge badge-slate mono">v${esc(t.current_version)}</span>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                      ${starterHtml}
                      <span class="badge badge-slate">${highlightMatch(t.category, searchQ)}</span>
                      ${usedHtml}
                    </div>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid var(--border);padding-top:10px;">
                    <div style="display:flex;gap:6px;align-items:center;">
                      <button type="button" class="btn btn-primary btn-sm" data-use-tpl="${t.id}">${SVG.plus}<span>Use Template</span></button>
                      <button type="button" class="btn btn-ghost btn-sm" data-prev-tpl="${t.id}">${SVG.eye}<span>Preview</span></button>
                    </div>
                    <div class="menu-wrap">
                      <button type="button" class="menu-btn" data-tpl-menu="${t.id}" aria-label="More actions">${menuIconSvg()}</button>
                      <div class="menu-dropdown">
                        <button type="button" class="menu-item" data-dup-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.copy}<span>Duplicate</span></button>
                        <button type="button" class="menu-item" data-exp-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.download}<span>Export JSON</span></button>
                        <button type="button" class="menu-item" data-hist-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.history}<span>Version History</span></button>
                        <button type="button" class="menu-item is-danger" data-del-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.trash}<span>Delete</span></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>`;
            }).join("")}
          </div>`;
        filtered.forEach(async (t) => {
          const cfg = await getTemplateConfig(Number(t.id));
          const mountEl = document.getElementById(`tpl-thumb-${t.id}`);
          if (mountEl && cfg) {
            mountEl.innerHTML = "";
            window.CardRenderer.render(mountEl, cfg, { baseUrl, viewport: "mobile" });
          }
        });
      } else {
        bodyEl.innerHTML = `
          <div class="card"><div class="table-wrap"><table class="saas-table">
            <thead><tr><th>Template</th><th>Category</th><th>Version</th><th>Cards Using</th><th>Modified</th><th class="is-right">Actions</th></tr></thead>
            <tbody>
              ${filtered.map((t) => {
                const count = Number(t.cards_using || 0);
                const tip = count > 0 && t.used_by_clients ? `Open client(s): ${t.used_by_clients}` : "Not assigned to any card yet";
                const usedHtml = count > 0
                  ? `<button type="button" class="tpl-used-link" data-used-tpl="${t.id}" title="${esc(tip)}">Used by ${cardCountLabel(count)}</button>`
                  : `<span class="badge badge-slate" title="${esc(tip)}">Used by ${cardCountLabel(count)}</span>`;
                return `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <b>${highlightMatch(t.name, searchQ)}</b>
                      ${Number(t.is_starter) === 1 ? `<span class="tpl-starter-tag">Starter</span>` : ""}
                    </div>
                  </td>
                  <td><span class="badge badge-slate">${highlightMatch(t.category, searchQ)}</span></td>
                  <td class="mono">v${esc(t.current_version)}</td>
                  <td>${usedHtml}</td>
                  <td class="mono" style="font-size:12px;">${esc((t.updated_at || "").slice(0, 10))}</td>
                  <td class="is-right">
                    <div style="display:inline-flex;gap:6px;align-items:center;">
                      <button type="button" class="btn btn-primary btn-sm" data-use-tpl="${t.id}">${SVG.plus}<span>Use Template</span></button>
                      <button type="button" class="btn btn-ghost btn-sm" data-prev-tpl="${t.id}">${SVG.eye}<span>Preview</span></button>
                      <div class="menu-wrap">
                        <button type="button" class="menu-btn" data-tpl-menu="${t.id}" aria-label="More actions">${menuIconSvg()}</button>
                        <div class="menu-dropdown">
                          <button type="button" class="menu-item" data-dup-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.copy}<span>Duplicate</span></button>
                          <button type="button" class="menu-item" data-exp-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.download}<span>Export JSON</span></button>
                          <button type="button" class="menu-item" data-hist-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.history}<span>Version History</span></button>
                          <button type="button" class="menu-item is-danger" data-del-tpl="${t.id}" style="display:flex;align-items:center;gap:8px;">${SVG.trash}<span>Delete</span></button>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>`;
              }).join("")}
            </tbody>
          </table></div></div>`;
      }

      bodyEl.querySelectorAll("[data-tpl-menu]").forEach((b) => b.addEventListener("click", (e) => {
        e.stopPropagation();
        const dd = b.closest(".menu-wrap").querySelector(".menu-dropdown");
        const isOpen = dd.classList.contains("open");
        document.querySelectorAll(".menu-dropdown.open").forEach((x) => x.classList.remove("open"));
        if (!isOpen) dd.classList.add("open");
      }));

      bodyEl.querySelectorAll("[data-used-tpl]").forEach((b) => b.addEventListener("click", () => {
        const tpl = templates.find((x) => Number(x.id) === Number(b.getAttribute("data-used-tpl")));
        if (tpl) openUsedByClients(tpl);
      }));

      bodyEl.querySelectorAll("[data-prev-tpl]").forEach((b) => b.addEventListener("click", () => {
        const tpl = templates.find((x) => Number(x.id) === Number(b.getAttribute("data-prev-tpl")));
        if (tpl) openTemplatePreview(tpl);
      }));

      bodyEl.querySelectorAll("[data-use-tpl]").forEach((b) => b.addEventListener("click", () => {
        openAddClientWizard(Number(b.getAttribute("data-use-tpl")));
      }));

      bodyEl.querySelectorAll("[data-edit-tpl]").forEach((b) => b.addEventListener("click", () => {
        const tpl = templates.find((x) => Number(x.id) === Number(b.getAttribute("data-edit-tpl")));
        if (tpl) handleEditTemplate(tpl);
      }));
      bodyEl.querySelectorAll("[data-dup-tpl]").forEach((b) => b.addEventListener("click", async () => {
        await api("templates.php?id=" + b.getAttribute("data-dup-tpl") + "&action=duplicate", { method: "POST", body: {} });
        toast("Template duplicated");
        renderTemplates();
      }));
      bodyEl.querySelectorAll("[data-exp-tpl]").forEach((b) => b.addEventListener("click", async () => {
        const res = await api("templates.php?id=" + b.getAttribute("data-exp-tpl") + "&action=export");
        const blob = new Blob([JSON.stringify(res.export, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `template_${b.getAttribute("data-exp-tpl")}.json`;
        a.click();
      }));
      bodyEl.querySelectorAll("[data-hist-tpl]").forEach((b) => b.addEventListener("click", () => {
        const tpl = templates.find((x) => Number(x.id) === Number(b.getAttribute("data-hist-tpl")));
        if (tpl) openVersionHistoryDrawer(tpl);
      }));
      bodyEl.querySelectorAll("[data-del-tpl]").forEach((b) => b.addEventListener("click", async () => {
        const tpl = templates.find((x) => Number(x.id) === Number(b.getAttribute("data-del-tpl")));
        if (!tpl) return;
        const count = Number(tpl.cards_using || 0);
        const msg = count > 0
          ? `"${tpl.name}" is used by ${cardCountLabel(count)}. Archiving will remove it from the template gallery without breaking existing cards.`
          : `Delete "${tpl.name}"? It will be archived and removed from the template gallery.`;
        const ok = await confirmDialog("Delete Template", msg, "Delete Template");
        if (!ok) return;
        await api("templates.php?id=" + tpl.id, { method: "DELETE" });
        toast("Template deleted");
        renderTemplates();
      }));
    }

    const openNewTpl = () => {
      const m = openModal("Create Master Template", `
        <form id="new-tpl-form">
          <div class="field"><label>Template Name *</label><input class="input" name="name" required></div>
          <div class="field"><label>Category</label>
            <select class="select" name="category">
              ${["Professional", "Corporate", "Personal Branding", "Healthcare", "Real Estate", "Beauty & Wellness", "Business Services"].map((c) => `<option>${c}</option>`).join("")}
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Create &amp; Open Builder</button>
        </form>`);
      m.querySelector("#new-tpl-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target).entries());
        const res = await api("templates.php", { method: "POST", body: fd });
        m.remove();
        editTemplate(res.id);
      });
    };

    function openImportTemplateModal() {
      let validPayload = null;
      const m = openModal("Import Template JSON", `
        <div class="tpl-dropzone" id="tpl-dropzone" tabindex="0" role="button" aria-label="Drop JSON file or click to browse">
          <div style="font-weight:700;font-size:14px;color:var(--ink);margin-bottom:4px;">Drop template .json file here, or click to browse</div>
          <div style="font-size:12px;color:var(--muted);">Supports exported CardCraft template JSON files with layout &amp; theme schema.</div>
          <input type="file" id="tpl-import-file" accept=".json,application/json" style="display:none;">
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
          <span id="tpl-import-filename" class="mono" style="font-size:12px;color:var(--muted);">No file selected</span>
          <button type="button" class="btn btn-ghost btn-sm" id="tpl-toggle-paste">Paste JSON instead</button>
        </div>
        <div id="tpl-paste-wrap" style="display:none;margin-top:10px;">
          <textarea class="textarea mono" id="tpl-paste-area" rows="7" placeholder='{"template":{"name":"My Template"},"config":{"layout":{"sections":[]}}}' style="font-size:12px;"></textarea>
        </div>
        <div id="tpl-import-feedback"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
          <button type="button" class="btn btn-ghost btn-sm" id="tpl-import-cancel">Cancel</button>
          <button type="button" class="btn btn-primary btn-sm" id="tpl-import-submit" disabled>Import Template</button>
        </div>`);

      const dropzone = m.querySelector("#tpl-dropzone");
      const fileInput = m.querySelector("#tpl-import-file");
      const nameLabel = m.querySelector("#tpl-import-filename");
      const pasteWrap = m.querySelector("#tpl-paste-wrap");
      const pasteArea = m.querySelector("#tpl-paste-area");
      const feedback = m.querySelector("#tpl-import-feedback");
      const submitBtn = m.querySelector("#tpl-import-submit");

      function findKeyLine(lines, keyRegex) {
        for (let i = 0; i < lines.length; i++) {
          if (keyRegex.test(lines[i])) return i + 1;
        }
        return null;
      }

      function validateRawJson(rawText) {
        validPayload = null;
        submitBtn.disabled = true;
        if (!rawText || !rawText.trim()) {
          feedback.innerHTML = "";
          return;
        }
        const lines = rawText.split(/\r?\n/);
        const errors = [];
        let parsed = null;
        try {
          parsed = JSON.parse(rawText);
        } catch (err) {
          let lineNum = 1;
          const posMatch = String(err.message).match(/position\s+(\d+)/i);
          const lineMatch = String(err.message).match(/line\s+(\d+)/i);
          if (lineMatch) {
            lineNum = Number(lineMatch[1]);
          } else if (posMatch) {
            const pos = Number(posMatch[1]);
            lineNum = rawText.slice(0, pos).split(/\r?\n/).length;
          }
          errors.push(`Line ${lineNum}: Invalid JSON syntax (${err.message})`);
        }

        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const cfg = parsed.config || parsed;
          if (!cfg.layout || typeof cfg.layout !== "object") {
            const ln = findKeyLine(lines, /"config"/) || 1;
            errors.push(`Line ${ln}: Missing required "layout" object.`);
          } else if (!Array.isArray(cfg.layout.sections)) {
            const ln = findKeyLine(lines, /"layout"/) || 1;
            errors.push(`Line ${ln}: "layout.sections" must be an array.`);
          } else {
            cfg.layout.sections.forEach((sec, idx) => {
              if (!sec || typeof sec !== "object") {
                const ln = findKeyLine(lines, /"sections"/) || 1;
                errors.push(`Line ${ln}: Section #${idx + 1} must be an object.`);
              } else if (!Array.isArray(sec.elements)) {
                const ln = findKeyLine(lines, new RegExp(`"${String(sec.id || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`)) || findKeyLine(lines, /"sections"/) || 1;
                errors.push(`Line ${ln}: Section "${sec.name || sec.id || idx + 1}" is missing an "elements" array.`);
              }
            });
          }
          lines.forEach((line, idx) => {
            if (/<\s*script\b/i.test(line) || /<\?php/i.test(line)) {
              errors.push(`Line ${idx + 1}: Unsafe <script> or PHP tags are not allowed.`);
            }
          });
        } else if (!errors.length) {
          errors.push("Line 1: Root JSON value must be an object.");
        }

        if (errors.length) {
          feedback.innerHTML = `<ul class="tpl-err-list">${errors.map((er) => `<li>${esc(er)}</li>`).join("")}</ul>`;
          return;
        }

        const cfg = parsed.config || parsed;
        const tplName = (parsed.template && parsed.template.name) || parsed.name || "Imported Template";
        const secCount = (cfg.layout && Array.isArray(cfg.layout.sections)) ? cfg.layout.sections.length : 0;
        validPayload = parsed;
        submitBtn.disabled = false;
        feedback.innerHTML = `
          <div style="margin-top:10px;padding:10px 12px;border-radius:var(--radius-sm);background:#DCFCE7;border:1px solid #BBF7D0;color:#166534;font-size:12.5px;">
            Schema valid · <strong>${esc(tplName)}</strong> · ${secCount} section${secCount === 1 ? "" : "s"} ready to import.
          </div>`;
      }

      async function handleFile(file) {
        if (!file) return;
        nameLabel.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
        const text = await file.text();
        pasteArea.value = text;
        validateRawJson(text);
      }

      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInput.click();
        }
      });
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        if (e.dataTransfer && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
      fileInput.addEventListener("change", () => {
        if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0]);
      });

      m.querySelector("#tpl-toggle-paste").addEventListener("click", () => {
        const show = pasteWrap.style.display === "none";
        pasteWrap.style.display = show ? "block" : "none";
      });
      pasteArea.addEventListener("input", () => validateRawJson(pasteArea.value));
      m.querySelector("#tpl-import-cancel").addEventListener("click", () => m.remove());
      submitBtn.addEventListener("click", async () => {
        if (!validPayload) return;
        submitBtn.disabled = true;
        try {
          await api("templates.php?action=import", { method: "POST", body: validPayload });
          toast("Template imported");
          m.remove();
          renderTemplates();
        } catch (apiErr) {
          submitBtn.disabled = false;
          feedback.innerHTML = `<ul class="tpl-err-list"><li>Server error: ${esc(apiErr.message)}</li></ul>`;
        }
      });
    }

    drawTemplates();

    document.getElementById("tpl-search").addEventListener("input", (e) => { searchQ = e.target.value; drawTemplates(); });
    document.getElementById("tpl-sort").addEventListener("change", (e) => { sortBy = e.target.value; drawTemplates(); });
    contentEl.querySelectorAll("[data-cat-chip]").forEach((b) => b.addEventListener("click", () => {
      catFilter = b.getAttribute("data-cat-chip");
      contentEl.querySelectorAll("[data-cat-chip]").forEach((x) => x.classList.toggle("active", x === b));
      drawTemplates();
    }));
    contentEl.querySelectorAll("[data-tpl-view]").forEach((b) => b.addEventListener("click", () => {
      viewMode = b.getAttribute("data-tpl-view");
      localStorage.setItem("dct_tpl_view", viewMode);
      contentEl.querySelectorAll("[data-tpl-view]").forEach((x) => x.classList.toggle("active", x === b));
      drawTemplates();
    }));

    document.getElementById("btn-new-tpl")?.addEventListener("click", openNewTpl);
    document.getElementById("btn-import-tpl")?.addEventListener("click", openImportTemplateModal);
  }

  async function editTemplate(tplId) {
    const res = await api("templates.php?id=" + tplId);
    enterDesignFocusMode();
    state.editorCtrl = window.CardEditor.mount(contentEl, {
      title: res.template.name + " (v" + res.template.current_version + ")",
      isTemplate: true,
      config: res.config,
      baseUrl,
      csrf,
      onBack: renderTemplates,
      async onSave(updated) {
        const saved = await api("templates.php?id=" + tplId, { method: "PUT", body: { config: updated } });
        toast("Saved Template v" + saved.version);
        return true;
      },
    });
  }

  // ================= GLOBAL: SETTINGS =================
  async function renderSettings(activeGroup = "general") {
    exitDesignFocusMode();
    state.mode = "global";
    state.globalNav = "settings";
    state.editorCtrl = null;
    setDirty(false, null, null);
    syncUrl();
    renderGlobalSidebar();
    setTopbar("Platform Settings");
    contentEl.innerHTML = skeletonHtml("form");

    const res = await api("settings.php");
    const s = res.settings;
    const usersList = res.users || [];
    let currentGroup = activeGroup;
    let groupDirty = false;

    const GROUPS = [
      { key: "general", label: "General" },
      { key: "users", label: "Users & Permissions" },
      { key: "media", label: "Media" },
      { key: "analytics", label: "Analytics" },
      { key: "forms", label: "Forms" },
    ];
    const SOON_GROUPS = ["Notifications", "Publishing", "Security"];

    contentEl.innerHTML = `
      <div class="set-layout">
        <nav class="set-nav" aria-label="Settings sections">
          ${GROUPS.map((g) => `
            <button type="button" class="set-nav-btn ${currentGroup === g.key ? "active" : ""}" data-sgroup="${g.key}">
              <span>${esc(g.label)}</span>
            </button>`).join("")}
          <details class="set-coming-soon">
            <summary>
              <span>Coming soon (${SOON_GROUPS.length})</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </summary>
            ${SOON_GROUPS.map((lbl) => `
              <div class="set-coming-soon-item" aria-disabled="true">
                <span>${esc(lbl)}</span>
                <span class="badge badge-slate" style="font-size:10px;">Soon</span>
              </div>`).join("")}
          </details>
        </nav>
        <div id="set-group-body"></div>
      </div>`;

    const groupBody = document.getElementById("set-group-body");

    function markGroupDirty() {
      groupDirty = true;
      setDirty(true, () => {
        const f = groupBody.querySelector("form");
        if (f) f.requestSubmit();
      }, () => {
        setDirty(false, null, null);
        drawGroup();
      });
      const b = document.getElementById("set-dirty-pill");
      if (b) b.style.display = "inline-flex";
    }

    function clearGroupDirty() {
      groupDirty = false;
      setDirty(false, null, null);
      const b = document.getElementById("set-dirty-pill");
      if (b) b.style.display = "none";
    }

    function bindUploadToField(btnId, label, onDone) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener("click", () => {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "image/*,.ico,.svg";
        inp.onchange = async () => {
          if (!inp.files || !inp.files[0]) return;
          const fd = new FormData();
          fd.append("file", inp.files[0]);
          btn.textContent = "Uploading...";
          try {
            const r = await fetch(baseUrl + "/api/media.php", {
              method: "POST",
              headers: { "X-CSRF-Token": csrf },
              body: fd,
            });
            const json = await r.json();
            if (!json.ok) throw new Error(json.error || "Upload failed");
            onDone(json.asset.file_path);
            markGroupDirty();
            toast(`${label} uploaded`);
          } catch (err) {
            toast(err.message);
          } finally {
            btn.textContent = "Upload";
          }
        };
        inp.click();
      });
    }

    function hexContrastOnWhite(hex) {
      const clean = String(hex || "").replace(/^#/, "");
      if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 7;
      const n = parseInt(clean, 16);
      const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      return (1.05) / (lum + 0.05);
    }

    function getRecentColors() {
      const defaults = ["#32B47C", "#0F766E", "#2563EB", "#7C3AED", "#DB2777", "#EA580C"];
      try {
        const stored = JSON.parse(localStorage.getItem("dct_recent_colors") || "[]");
        if (Array.isArray(stored) && stored.length) return stored.slice(0, 8);
      } catch {}
      return defaults;
    }

    function pushRecentColor(hex) {
      const upper = String(hex || "").toUpperCase();
      if (!/^#[0-9A-F]{6}$/.test(upper)) return;
      const list = [upper, ...getRecentColors().filter((c) => c.toUpperCase() !== upper)].slice(0, 8);
      localStorage.setItem("dct_recent_colors", JSON.stringify(list));
    }

    function bindStepper(wrapSelector, stepAmount) {
      groupBody.querySelectorAll(wrapSelector).forEach((wrap) => {
        const inp = wrap.querySelector("input[type='number']");
        if (!inp) return;
        const min = Number(inp.min || 0);
        const max = Number(inp.max || 999999);
        wrap.querySelector("[data-step='-1']")?.addEventListener("click", () => {
          const next = Math.max(min, (Number(inp.value) || 0) - stepAmount);
          inp.value = String(next);
          markGroupDirty();
        });
        wrap.querySelector("[data-step='1']")?.addEventListener("click", () => {
          const next = Math.min(max, (Number(inp.value) || 0) + stepAmount);
          inp.value = String(next);
          markGroupDirty();
        });
      });
    }

    function drawGroup() {
      clearGroupDirty();
      contentEl.querySelectorAll("[data-sgroup]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-sgroup") === currentGroup));

      if (currentGroup === "general") {
        const brandColor = s.primary_color || "#32B47C";
        const logoPreview = s.logo_url ? `${baseUrl}/${s.logo_url.replace(/^\//, "")}` : `${baseUrl}/logo.png`;
        const favPreview = s.favicon_url ? `${baseUrl}/${s.favicon_url.replace(/^\//, "")}` : `${baseUrl}/favicon.ico`;
        const recentColors = getRecentColors();
        const maxMb = esc(s.max_upload_mb || 5);

        groupBody.innerHTML = `
          <form class="card card-pad" id="set-general-form">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <div>
                <h3 style="font-size:16px;">General Branding</h3>
                <span style="font-size:12.5px;color:var(--muted);">Configure platform identity, logo, favicon, and primary accent colour.</span>
              </div>
              <span class="badge badge-amber" id="set-dirty-pill" style="display:none;">Unsaved changes</span>
            </div>

            <div class="field"><label>Platform Name</label><input class="input" name="platform_name" value="${esc(s.platform_name)}"></div>
            <div class="field"><label>Tagline</label><input class="input" name="platform_tagline" value="${esc(s.platform_tagline)}"></div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
              <div class="field">
                <label>Tool Logo</label>
                <div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-alt);">
                  <img id="set-logo-prev" src="${esc(logoPreview)}" alt="Logo" style="width:42px;height:42px;border-radius:9px;object-fit:contain;background:#fff;border:1px solid var(--border);padding:3px;">
                  <input type="hidden" name="logo_url" id="set-logo-val" value="${esc(s.logo_url)}">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-ghost btn-sm" id="set-logo-up">Upload</button>
                    <button type="button" class="btn btn-ghost btn-sm" id="set-logo-rm" ${s.logo_url ? "" : "disabled"}>Remove</button>
                  </div>
                </div>
                <small style="font-size:11.5px;color:var(--muted);display:block;margin-top:4px;">PNG, SVG, or WebP · recommended 256×256px · max ${maxMb} MB</small>
              </div>

              <div class="field">
                <label>Tool Favicon</label>
                <div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-alt);">
                  <img id="set-fav-prev" src="${esc(favPreview)}" alt="Favicon" style="width:32px;height:32px;border-radius:6px;object-fit:contain;background:#fff;border:1px solid var(--border);padding:3px;">
                  <input type="hidden" name="favicon_url" id="set-fav-val" value="${esc(s.favicon_url)}">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-ghost btn-sm" id="set-fav-up">Upload</button>
                    <button type="button" class="btn btn-ghost btn-sm" id="set-fav-rm" ${s.favicon_url ? "" : "disabled"}>Remove</button>
                  </div>
                </div>
                <small style="font-size:11.5px;color:var(--muted);display:block;margin-top:4px;">ICO, PNG, or SVG · 32×32px or 64×64px · max ${maxMb} MB</small>
              </div>
            </div>

            <div class="field">
              <label>Primary Brand Color</label>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <input type="color" class="color-swatch-input" id="set-color-picker" value="${esc(brandColor)}" aria-label="Pick brand color">
                <input class="input mono" id="set-color-hex" name="primary_color" value="${esc(brandColor)}" style="width:120px;" maxlength="7">
              </div>
              <div class="set-color-swatches" id="set-recent-swatches">
                <span style="font-size:11.5px;color:var(--muted);margin-right:2px;">Recent:</span>
                ${recentColors.map((c) => `<button type="button" class="set-swatch ${c.toUpperCase() === brandColor.toUpperCase() ? "active" : ""}" data-swatch="${esc(c)}" style="background:${esc(c)};" title="${esc(c)}" aria-label="Select ${esc(c)}"></button>`).join("")}
              </div>
              <div id="set-contrast-status"></div>
              <div class="set-brand-preview">
                <div class="set-brand-preview-side">
                  <div id="set-prev-nav-active" style="padding:7px 10px;border-radius:7px;font-size:12px;font-weight:600;background:${esc(brandColor)}26;color:${esc(brandColor)};border:1px solid ${esc(brandColor)}44;">Clients</div>
                  <div style="padding:7px 10px;border-radius:7px;font-size:12px;color:#94A3B8;">Templates</div>
                </div>
                <div class="set-brand-preview-main">
                  <button type="button" class="btn btn-sm" id="set-prev-btn" style="background:${esc(brandColor)};color:#fff;">Primary Button</button>
                  <span class="badge" id="set-prev-badge" style="background:${esc(brandColor)}22;color:${esc(brandColor)};">Active Pill</span>
                </div>
              </div>
            </div>
          </form>`;

        const picker = document.getElementById("set-color-picker");
        const hexInp = document.getElementById("set-color-hex");
        const prevBtn = document.getElementById("set-prev-btn");
        const prevBadge = document.getElementById("set-prev-badge");
        const prevNav = document.getElementById("set-prev-nav-active");
        const contrastEl = document.getElementById("set-contrast-status");

        function updateContrast(val) {
          const ratio = hexContrastOnWhite(val);
          const formatted = ratio.toFixed(2) + ":1";
          if (ratio >= 4.5) {
            contrastEl.innerHTML = `<span class="set-contrast-pill pass">WCAG AA Pass (${formatted} with white button text)</span>`;
          } else {
            contrastEl.innerHTML = `<span class="set-contrast-pill warn">Contrast warning: ${formatted} fails WCAG AA (4.5:1 min) for white text on primary buttons.</span>`;
          }
        }

        function syncColor(val) {
          if (!/^#[0-9A-Fa-f]{6}$/.test(val)) return;
          picker.value = val;
          hexInp.value = val.toUpperCase();
          prevBtn.style.background = val;
          prevBadge.style.background = val + "22";
          prevBadge.style.color = val;
          prevNav.style.background = val + "26";
          prevNav.style.color = val;
          prevNav.style.borderColor = val + "44";
          document.querySelectorAll("[data-swatch]").forEach((sw) => {
            sw.classList.toggle("active", sw.getAttribute("data-swatch").toUpperCase() === val.toUpperCase());
          });
          updateContrast(val);
        }
        updateContrast(brandColor);

        picker.addEventListener("input", () => { syncColor(picker.value); markGroupDirty(); });
        hexInp.addEventListener("input", () => { syncColor(hexInp.value); markGroupDirty(); });
        document.querySelectorAll("[data-swatch]").forEach((sw) => sw.addEventListener("click", () => {
          syncColor(sw.getAttribute("data-swatch"));
          markGroupDirty();
        }));

        bindUploadToField("set-logo-up", "Logo", (path) => {
          document.getElementById("set-logo-val").value = path;
          document.getElementById("set-logo-prev").src = baseUrl + "/" + path.replace(/^\//, "");
          document.getElementById("set-logo-rm").disabled = false;
        });
        bindUploadToField("set-fav-up", "Favicon", (path) => {
          document.getElementById("set-fav-val").value = path;
          document.getElementById("set-fav-prev").src = baseUrl + "/" + path.replace(/^\//, "");
          document.getElementById("set-fav-rm").disabled = false;
        });
        document.getElementById("set-logo-rm").addEventListener("click", () => {
          document.getElementById("set-logo-val").value = "";
          document.getElementById("set-logo-prev").src = baseUrl + "/logo.png";
          document.getElementById("set-logo-rm").disabled = true;
          markGroupDirty();
        });
        document.getElementById("set-fav-rm").addEventListener("click", () => {
          document.getElementById("set-fav-val").value = "";
          document.getElementById("set-fav-prev").src = baseUrl + "/favicon.ico";
          document.getElementById("set-fav-rm").disabled = true;
          markGroupDirty();
        });

        const form = document.getElementById("set-general-form");
        form.addEventListener("input", markGroupDirty);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(form).entries());
          pushRecentColor(body.primary_color);
          const saved = await api("settings.php", { method: "POST", body });
          Object.assign(s, saved.settings);
          clearGroupDirty();
          toast("General settings saved");
        });
      } else if (currentGroup === "users") {
        groupBody.innerHTML = `
          <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:16px;align-items:start;">
            <div class="card">
              <div style="padding:14px 18px;border-bottom:1px solid var(--border);"><strong>Platform Users (${usersList.length})</strong></div>
              <div class="table-wrap"><table class="saas-table">
                <thead><tr><th>User</th><th>Role</th><th>Status</th><th class="is-right">Last Login</th></tr></thead>
                <tbody>
                  ${usersList.map((u) => `
                    <tr>
                      <td><b>${esc(u.name)}</b><div style="font-size:12px;color:var(--muted);">${esc(u.email)}</div></td>
                      <td><span class="badge ${u.role === "admin" ? "badge-blue" : "badge-slate"}">${esc(u.role)}</span></td>
                      <td><span class="badge ${u.status === "active" ? "badge-green" : "badge-slate"}">${esc(u.status)}</span></td>
                      <td class="mono is-right" style="font-size:11.5px;color:var(--muted);">${esc((u.last_login_at || "Never").slice(0, 16))}</td>
                    </tr>`).join("")}
                </tbody>
              </table></div>
            </div>

            <div class="card card-pad">
              <h3 style="font-size:15px;margin-bottom:12px;">Create Platform User</h3>
              <form id="set-create-user">
                <div class="field"><label>Name</label><input class="input" name="name" required></div>
                <div class="field"><label>Email</label><input class="input" type="email" name="email" required></div>
                <div class="field"><label>Password (min 6 chars)</label><input class="input" type="password" name="password" required minlength="6"></div>
                <div class="field"><label>Role</label>
                  <select class="select" name="role"><option value="admin">Admin</option><option value="client">Client</option></select>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">Create User</button>
              </form>
            </div>
          </div>`;
        document.getElementById("set-create-user").addEventListener("submit", async (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          await api("settings.php?action=create_user", { method: "POST", body: fd });
          toast("User created");
          renderSettings("users");
        });
      } else if (currentGroup === "media") {
        let imgMimes = String(s.allowed_image_types || "").split(",").map((x) => x.trim()).filter(Boolean);
        let docMimes = String(s.allowed_doc_types || "").split(",").map((x) => x.trim()).filter(Boolean);

        groupBody.innerHTML = `
          <form class="card card-pad" id="set-media-form">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <div>
                <h3 style="font-size:16px;">Media &amp; Uploads</h3>
                <span style="font-size:12.5px;color:var(--muted);">Configure upload size limits and allowed file MIME types.</span>
              </div>
              <span class="badge badge-amber" id="set-dirty-pill" style="display:none;">Unsaved changes</span>
            </div>

            <div class="field">
              <label>Max Upload Size</label>
              <div class="set-stepper">
                <button type="button" class="set-stepper-btn" data-step="-1" aria-label="Decrease max upload size"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
                <input type="number" min="1" max="200" name="max_upload_mb" value="${esc(s.max_upload_mb || 5)}">
                <button type="button" class="set-stepper-btn" data-step="1" aria-label="Increase max upload size"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
                <span class="set-stepper-unit">MB</span>
              </div>
              <small style="font-size:11.5px;color:var(--muted);display:block;margin-top:4px;">Maximum file size permitted per uploaded image, logo, or PDF brochure (1–200 MB).</small>
            </div>

            <div class="field">
              <label>Allowed Image MIME Types</label>
              <div class="chip-input-box" id="img-mime-box"></div>
              <div style="display:flex;gap:8px;margin-top:6px;">
                <input class="input mono" id="img-mime-add" placeholder="e.g., image/avif" style="max-width:240px;font-size:12px;">
                <button type="button" class="btn btn-ghost btn-sm" id="img-mime-btn">+ Add</button>
              </div>
            </div>

            <div class="field">
              <label>Allowed Document MIME Types</label>
              <div class="chip-input-box" id="doc-mime-box"></div>
              <div style="display:flex;gap:8px;margin-top:6px;">
                <input class="input mono" id="doc-mime-add" placeholder="e.g., application/pdf" style="max-width:240px;font-size:12px;">
                <button type="button" class="btn btn-ghost btn-sm" id="doc-mime-btn">+ Add</button>
              </div>
            </div>
          </form>`;

        bindStepper("#set-media-form .set-stepper", 1);

        function drawMimeChips(boxId, list, onRemove) {
          const box = document.getElementById(boxId);
          box.innerHTML = list.length
            ? list.map((m, i) => `<span class="mime-chip">${esc(m)} <button type="button" data-rm="${i}" aria-label="Remove ${esc(m)}"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></span>`).join("")
            : `<span style="font-size:12px;color:var(--muted);">No MIME types configured.</span>`;
          box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => {
            onRemove(Number(b.getAttribute("data-rm")));
            markGroupDirty();
          }));
        }
        const renderImgChips = () => drawMimeChips("img-mime-box", imgMimes, (i) => { imgMimes.splice(i, 1); renderImgChips(); });
        const renderDocChips = () => drawMimeChips("doc-mime-box", docMimes, (i) => { docMimes.splice(i, 1); renderDocChips(); });
        renderImgChips();
        renderDocChips();

        document.getElementById("img-mime-btn").addEventListener("click", () => {
          const inp = document.getElementById("img-mime-add");
          const v = inp.value.trim();
          if (v && !imgMimes.includes(v)) { imgMimes.push(v); renderImgChips(); markGroupDirty(); }
          inp.value = "";
        });
        document.getElementById("doc-mime-btn").addEventListener("click", () => {
          const inp = document.getElementById("doc-mime-add");
          const v = inp.value.trim();
          if (v && !docMimes.includes(v)) { docMimes.push(v); renderDocChips(); markGroupDirty(); }
          inp.value = "";
        });

        const form = document.getElementById("set-media-form");
        form.addEventListener("input", markGroupDirty);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const body = {
            max_upload_mb: form.querySelector('[name="max_upload_mb"]').value,
            allowed_image_types: imgMimes.join(","),
            allowed_doc_types: docMimes.join(","),
          };
          const saved = await api("settings.php", { method: "POST", body });
          Object.assign(s, saved.settings);
          clearGroupDirty();
          toast("Media settings saved");
        });
      } else if (currentGroup === "analytics") {
        groupBody.innerHTML = `
          <form class="card card-pad" id="set-analytics-form">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <div>
                <h3 style="font-size:16px;">Analytics &amp; Retention</h3>
                <span style="font-size:12.5px;color:var(--muted);">Control how long visitor event history and session timelines are retained.</span>
              </div>
              <span class="badge badge-amber" id="set-dirty-pill" style="display:none;">Unsaved changes</span>
            </div>
            <div class="field">
              <label>Analytics Retention Period</label>
              <div class="set-stepper">
                <button type="button" class="set-stepper-btn" data-step="-1" aria-label="Decrease retention days"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
                <input type="number" min="7" max="3650" name="analytics_retention_days" value="${esc(s.analytics_retention_days || 180)}">
                <button type="button" class="set-stepper-btn" data-step="1" aria-label="Increase retention days"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
                <span class="set-stepper-unit">days</span>
              </div>
              <small style="font-size:11.5px;color:var(--muted);display:block;margin-top:4px;">Visitor events, clicks, and session timelines older than this window are eligible for pruning (7–3650 days).</small>
            </div>
          </form>`;
        bindStepper("#set-analytics-form .set-stepper", 15);
        const form = document.getElementById("set-analytics-form");
        form.addEventListener("input", markGroupDirty);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(form).entries());
          const saved = await api("settings.php", { method: "POST", body });
          Object.assign(s, saved.settings);
          clearGroupDirty();
          toast("Analytics settings saved");
        });
      } else if (currentGroup === "forms") {
        groupBody.innerHTML = `
          <form class="card card-pad" id="set-forms-form">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <div>
                <h3 style="font-size:16px;">Default Form Settings</h3>
                <span style="font-size:12.5px;color:var(--muted);">Platform-wide defaults applied to card enquiry forms.</span>
              </div>
              <span class="badge badge-amber" id="set-dirty-pill" style="display:none;">Unsaved changes</span>
            </div>
            <div class="field">
              <label>Abandonment Inactivity Threshold</label>
              <div class="set-stepper">
                <button type="button" class="set-stepper-btn" data-step="-1" aria-label="Decrease threshold seconds"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
                <input type="number" min="5" max="600" name="abandonment_inactivity_sec" value="${esc(s.abandonment_inactivity_sec || 45)}">
                <button type="button" class="set-stepper-btn" data-step="1" aria-label="Increase threshold seconds"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
                <span class="set-stepper-unit">seconds</span>
              </div>
              <small style="font-size:11.5px;color:var(--muted);display:block;margin-top:4px;">Default inactivity window before an incomplete form is captured as abandoned (5–600 seconds).</small>
            </div>
          </form>`;
        bindStepper("#set-forms-form .set-stepper", 5);
        const form = document.getElementById("set-forms-form");
        form.addEventListener("input", markGroupDirty);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(form).entries());
          const saved = await api("settings.php", { method: "POST", body });
          Object.assign(s, saved.settings);
          clearGroupDirty();
          toast("Form settings saved");
        });
      }
    }

    contentEl.querySelectorAll("[data-sgroup]").forEach((btn) => btn.addEventListener("click", async () => {
      const next = btn.getAttribute("data-sgroup");
      if (next === currentGroup) return;
      if (groupDirty) {
        const ok = await confirmDialog("Unsaved Changes", "You have unsaved changes in this settings group. Discard and switch?", "Discard Changes");
        if (!ok) return;
      }
      currentGroup = next;
      drawGroup();
    }));

    drawGroup();
  }

  // ================= CMD/CTRL+K COMMAND PALETTE =================
  let cmdkClientsCache = null;
  let cmdkTemplatesCache = null;

  async function openCommandPalette() {
    const existing = document.getElementById("cmdk-overlay");
    if (existing) { existing.remove(); return; }

    const ov = document.createElement("div");
    ov.className = "cmdk-overlay";
    ov.id = "cmdk-overlay";
    ov.innerHTML = `
      <div class="cmdk-box" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div class="cmdk-input-row">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" class="cmdk-input" id="cmdk-input" placeholder="Jump to client, page, template, or action..." autocomplete="off">
          <span class="cmdk-kbd">Esc</span>
        </div>
        <div class="cmdk-list" id="cmdk-list" role="listbox"></div>
      </div>`;
    document.body.appendChild(ov);

    const inp = ov.querySelector("#cmdk-input");
    const listEl = ov.querySelector("#cmdk-list");
    inp.focus();

    if (!cmdkClientsCache) {
      api("clients.php?status=all").then((r) => { cmdkClientsCache = r.clients || []; renderCmdk(); }).catch(() => {});
    }
    if (!cmdkTemplatesCache) {
      api("templates.php").then((r) => { cmdkTemplatesCache = r.templates || []; renderCmdk(); }).catch(() => {});
    }

    let activeIdx = 0;
    let currentItems = [];

    function buildCommands() {
      const cmds = [
        { group: "Navigation", label: "Clients", hint: "Global", run: () => renderClients() },
        { group: "Navigation", label: "Templates", hint: "Global", run: () => renderTemplates() },
        { group: "Actions", label: "Add New Client", hint: "Action", run: () => renderAddClientPage() },
        { group: "Actions", label: "Toggle Sidebar Collapse", hint: "Action", run: () => toggleRail() },
      ];
      if (state.mode === "workspace" && state.wsData) {
        const pages = [
          ["overview", "Overview"], ["activity", "Activity & Actions"], ["leads", "Leads & Forms"],
          ["design", "Design"], ["preview", "Preview & Share"], ["profile", "Client Profile"],
          ["form-fields", "Form Fields"], ["permissions", "Permissions & Access"],
        ];
        pages.forEach(([k, lbl]) => cmds.push({ group: "Workspace Page", label: lbl, hint: state.wsData.client.name, run: () => loadWorkspacePage(k) }));
        const cards = state.wsData.cards || [];
        const ac = cards.find((x) => Number(x.id) === Number(state.cardId));
        if (ac) {
          cmds.push({
            group: "Card Actions",
            label: "Copy Public Card Link",
            hint: `/card/${ac.slug}`,
            run: () => {
              const url = window.location.origin + baseUrl + "/card/" + ac.slug;
              navigator.clipboard.writeText(url).then(() => toast("Card link copied"));
            },
          });
          cmds.push({
            group: "Card Actions",
            label: "Publish Card",
            hint: ac.name,
            run: () => {
              const pubBtn = document.getElementById("sb-publish-btn");
              if (pubBtn && !pubBtn.disabled) pubBtn.click();
              else toast("Published card is already up to date");
            },
          });
        }
      }
      (cmdkClientsCache || []).forEach((cl) => {
        cmds.push({ group: "Clients", label: cl.name, hint: cl.category || cl.status, run: () => openWorkspace(Number(cl.id), "overview") });
      });
      (cmdkTemplatesCache || []).forEach((tp) => {
        cmds.push({ group: "Templates", label: tp.name, hint: `v${tp.current_version}`, run: () => editTemplate(Number(tp.id)) });
      });
      return cmds;
    }

    function renderCmdk() {
      const q = (inp.value || "").trim().toLowerCase();
      const all = buildCommands();
      currentItems = q
        ? all.filter((c) => (c.label + " " + c.hint + " " + c.group).toLowerCase().includes(q)).slice(0, 12)
        : all.slice(0, 10);
      if (activeIdx >= currentItems.length) activeIdx = Math.max(0, currentItems.length - 1);
      listEl.innerHTML = currentItems.length
        ? currentItems.map((it, idx) => `
          <button type="button" class="cmdk-item ${idx === activeIdx ? "active" : ""}" data-cmdk-idx="${idx}" role="option" aria-selected="${idx === activeIdx}">
            <span><b>${esc(it.label)}</b></span>
            <span style="font-size:11.5px;color:var(--muted);">${esc(it.hint)}</span>
          </button>`).join("")
        : `<div style="padding:18px;text-align:center;color:var(--muted);font-size:13px;">No matching commands</div>`;
      listEl.querySelectorAll("[data-cmdk-idx]").forEach((b) => b.addEventListener("click", () => {
        const item = currentItems[Number(b.getAttribute("data-cmdk-idx"))];
        ov.remove();
        if (item) item.run();
      }));
    }

    inp.addEventListener("input", () => { activeIdx = 0; renderCmdk(); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentItems.length) activeIdx = (activeIdx + 1) % currentItems.length;
        renderCmdk();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentItems.length) activeIdx = (activeIdx - 1 + currentItems.length) % currentItems.length;
        renderCmdk();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = currentItems[activeIdx];
        ov.remove();
        if (item) item.run();
      } else if (e.key === "Escape") {
        ov.remove();
      }
    });
    ov.addEventListener("click", (e) => { if (e.target === ov) ov.remove(); });
    renderCmdk();
  }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openCommandPalette();
      return;
    }
    if (e.key === "Escape") {
      const cmdk = document.getElementById("cmdk-overlay");
      if (cmdk) { cmdk.remove(); return; }
      const modal = document.querySelector(".modal-overlay");
      if (modal) { modal.remove(); return; }
      document.querySelectorAll(".menu-dropdown.open, .act-multi-menu.open, .ws-switcher-menu.open").forEach((m) => m.classList.remove("open"));
    }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target && e.target.closest(".seg-filter, [role='tablist']")) {
      const group = e.target.closest(".seg-filter, [role='tablist']");
      const btns = Array.from(group.querySelectorAll("button"));
      const idx = btns.indexOf(e.target);
      if (idx !== -1 && btns.length > 1) {
        e.preventDefault();
        const next = btns[(idx + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length];
        next.focus();
        next.click();
      }
    }
  });

  // Boot from URL query params
  function bootFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const clientId = Number(params.get("client") || 0);
    const page = params.get("page") || "overview";
    const cardId = Number(params.get("card") || 0) || null;
    const nav = params.get("nav") || "clients";

    if (clientId > 0) {
      openWorkspace(clientId, page, cardId);
    } else if (nav === "add-client") {
      renderAddClientPage();
    } else if (nav === "templates") {
      renderTemplates();
    } else {
      renderClients();
    }
  }

  window.addEventListener("popstate", bootFromUrl);
  bootFromUrl();
})(window);
