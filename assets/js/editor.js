(function (window) {
  "use strict";

  const SVG = {
    back: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    template: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
    palette: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    text: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    image: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    pdf: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    mobile: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    tablet: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    desktop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    reset: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
    save: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
    publish: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>',
    external: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    upload: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj || {}));
  }

  function getByPath(obj, path) {
    const parts = String(path).split(".");
    let cur = obj;
    for (const p of parts) {
      if (cur == null || typeof cur !== "object") return "";
      cur = cur[p];
    }
    return cur ?? "";
  }

  function setByPath(obj, path, val) {
    const parts = String(path).split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
  }

  function resolveAsset(baseUrl, path) {
    if (!path) return "";
    if (/^(https?:|data:|blob:|\/)/i.test(path)) return path;
    return (baseUrl ? baseUrl.replace(/\/$/, "") + "/" : "") + path;
  }

  function inferTemplateKey(cfg, explicitKey) {
    if (explicitKey) return String(explicitKey).toLowerCase();
    const k = String(cfg?.templateKey || cfg?.template?.key || "").toLowerCase();
    if (k === "candid" || k === "cubit" || k === "stelanore") return k;
    const name = String(cfg?.template?.name || "").toLowerCase();
    if (name.includes("candid")) return "candid";
    if (name.includes("cubit")) return "cubit";
    return "stelanore";
  }

  function mount(container, options) {
    const baseUrl = (options.baseUrl || "").replace(/\/$/, "");
    const csrf = options.csrf || "";
    const clientId = options.clientId || 0;
    const cardId = options.cardId || 0;
    const isAdmin = !!options.isAdmin;
    const perms = options.permissions || null;

    const canEditContent = isAdmin || !perms || perms.can_edit_content !== false;
    const canEditColors = isAdmin || !perms || perms.can_edit_design !== false;
    const canUploadMedia = isAdmin || !perms || perms.can_upload_media !== false;
    const canPublish = isAdmin || !perms || perms.can_publish !== false;

    let draft = clone(options.config || {});
    let templateId = options.templateId || 0;
    let templateKey = inferTemplateKey(draft, options.templateKey);
    let schema = options.templateSchema || null;
    let templatesList = Array.isArray(options.templates) ? options.templates : [];
    let activeTab = "colours";
    let previewDevice = "mobile";
    let saveState = "saved"; // saved | saving | dirty | error
    let dirty = false;
    let previewState = { activeView: "home", filter: "all" };
    let selectedTarget = null; // { kind: 'stelanore', elId } | { kind: 'zone', zone }

    const publicUrl = options.slug
      ? `${window.location.origin}${baseUrl}/card/${options.slug}`
      : "";

    container.innerHTML = `
      <div class="ed-shell">
        <header class="ed-topbar">
          <div class="ed-topbar-left">
            ${options.onBack ? `<button type="button" class="ed-back-btn" id="ed-back">${SVG.back}<span>Back</span></button>` : ""}
            <div class="ed-card-meta">
              <h2 class="ed-card-title">${esc(options.title || "Digital Card")}</h2>
              <span class="ed-tpl-pill" id="ed-tpl-badge">${esc(schema?.name || templateKey.toUpperCase())}</span>
              <span class="ed-status-pill is-saved" id="ed-save-status">Saved</span>
            </div>
          </div>
          <div class="ed-topbar-right">
            ${publicUrl ? `<a class="ed-btn" href="${esc(publicUrl)}" target="_blank" rel="noopener">${SVG.external}<span>Preview</span></a>` : ""}
            <button type="button" class="ed-btn ed-btn-danger-ghost" id="ed-reset-btn" ${!canEditContent && !canEditColors ? "disabled" : ""}>${SVG.reset}<span>Reset to default</span></button>
            <button type="button" class="ed-btn" id="ed-save-btn" disabled>${SVG.save}<span>Save changes</span></button>
            ${canPublish && options.onPublish ? `<button type="button" class="ed-btn ed-btn-primary" id="ed-publish-btn">${SVG.publish}<span>Publish</span></button>` : ""}
          </div>
        </header>

        <div class="ed-workspace">
          <aside class="ed-left">
            <nav class="ed-nav-tabs" aria-label="Customization sections">
              <button type="button" class="ed-nav-tab" data-ed-tab="template">${SVG.template}<span>Template</span></button>
              <button type="button" class="ed-nav-tab is-active" data-ed-tab="colours">${SVG.palette}<span>Colours</span></button>
              <button type="button" class="ed-nav-tab" data-ed-tab="text">${SVG.text}<span>Text</span></button>
              <button type="button" class="ed-nav-tab" data-ed-tab="media">${SVG.image}<span>Images</span></button>
              <button type="button" class="ed-nav-tab" data-ed-tab="pdfs">${SVG.pdf}<span>PDFs</span></button>
              <button type="button" class="ed-nav-tab" data-ed-tab="visibility">${SVG.eye}<span>Visibility</span></button>
            </nav>
            <div class="ed-controls-body" id="ed-controls-body"></div>
          </aside>

          <section class="ed-right" aria-label="Live preview">
            <div class="ed-preview-bar">
              <div class="ed-device-seg" role="group" aria-label="Preview device">
                <button type="button" class="ed-device-btn is-active" data-ed-dev="mobile">${SVG.mobile}<span>Mobile</span></button>
                <button type="button" class="ed-device-btn" data-ed-dev="tablet">${SVG.tablet}<span>Tablet</span></button>
                <button type="button" class="ed-device-btn" data-ed-dev="desktop">${SVG.desktop}<span>Desktop</span></button>
              </div>
              <span style="font-size:12px;color:#64748B;font-weight:500;">Live Preview · Structure locked</span>
            </div>
            <div class="ed-preview-stage">
              <div class="ed-frame is-mobile" id="ed-preview-frame"></div>
            </div>
          </section>
        </div>
      </div>`;

    const controlsEl = document.getElementById("ed-controls-body");
    const previewFrame = document.getElementById("ed-preview-frame");
    const saveStatusEl = document.getElementById("ed-save-status");
    const saveBtn = document.getElementById("ed-save-btn");
    const publishBtn = document.getElementById("ed-publish-btn");
    const resetBtn = document.getElementById("ed-reset-btn");
    const tplBadgeEl = document.getElementById("ed-tpl-badge");

    function updateStatusUI(stateName) {
      saveState = stateName;
      saveStatusEl.className = "ed-status-pill is-" + stateName;
      if (stateName === "saved") saveStatusEl.textContent = "Saved";
      else if (stateName === "saving") saveStatusEl.textContent = "Saving...";
      else if (stateName === "dirty") saveStatusEl.textContent = "Unsaved changes";
      else if (stateName === "error") saveStatusEl.textContent = "Save failed";
      saveBtn.disabled = !dirty || stateName === "saving";
    }

    function markDirty() {
      dirty = true;
      updateStatusUI("dirty");
      if (typeof options.onDirtyChange === "function") options.onDirtyChange(true);
      renderPreview();
    }

    function applySelectionHighlight() {
      previewFrame.querySelectorAll(".ed-el-selected").forEach((n) => n.classList.remove("ed-el-selected"));
      if (!selectedTarget) return;
      const sel = selectedTarget.kind === "stelanore"
        ? previewFrame.querySelector(`[data-el-id="${CSS.escape(selectedTarget.elId)}"]`)
        : previewFrame.querySelector(`[data-edit-zone="${CSS.escape(selectedTarget.zone)}"]`);
      if (sel) sel.classList.add("ed-el-selected");
    }

    function renderPreview() {
      if (!window.CardRenderer) return;
      previewFrame.className = "ed-frame is-" + previewDevice;
      window.CardRenderer.render(previewFrame, draft, {
        baseUrl,
        mode: "preview",
        viewport: previewDevice,
        state: previewState,
      });
      applySelectionHighlight();
    }

    async function apiFetch(endpoint, opts = {}) {
      const headers = { "X-Requested-With": "XMLHttpRequest" };
      if (csrf) headers["X-CSRF-Token"] = csrf;
      let body = opts.body;
      if (body && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
      }
      const res = await fetch(`${baseUrl}/api/${endpoint}`, {
        method: opts.method || "GET",
        headers,
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Request failed");
      }
      return data;
    }

    async function ensureTemplatesLoaded() {
      if (templatesList.length > 0) return templatesList;
      try {
        const res = await apiFetch("templates.php");
        templatesList = res.templates || [];
        if (!schema && templatesList.length) {
          const match = templatesList.find((t) => Number(t.id) === Number(templateId) || t.template_key === templateKey);
          if (match?.schema) schema = match.schema;
        }
      } catch (e) {
        templatesList = [];
      }
      return templatesList;
    }

    async function uploadAsset(file, acceptType) {
      const fd = new FormData();
      fd.append("file", file);
      if (clientId) fd.append("client_id", String(clientId));
      if (cardId) fd.append("card_id", String(cardId));
      if (acceptType) fd.append("kind", acceptType);
      const res = await apiFetch("media.php", { method: "POST", body: fd });
      return res.asset;
    }

    // Stelanore helpers: extract editable elements from sections (uses el.content)
    function getStelanoreElById(elId) {
      for (const sec of (draft.layout?.sections || [])) {
        for (const el of (sec.elements || [])) {
          if (el.id === elId) return { sec, el };
        }
      }
      return null;
    }

    const SKIP_KEYS = new Set(["id", "variant", "icon", "goView", "formId", "showSaveVcf", "showExecutiveRecipient", "showWhatsAppButton", "showEmailButton", "livePill"]);
    const IMAGE_KEYS = new Set(["src", "bgImage", "avatar", "photo", "thumb", "image"]);
    const PDF_KEYS = new Set(["pdfUrl", "pdf", "file"]);
    const URL_KEYS = new Set(["href", "url", "mapsUrl", "officialEmailHref"]);

    function prettyKey(k) {
      return String(k)
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
    }

    function collectObjectBindings(obj, prefix, bindings) {
      if (!obj || typeof obj !== "object") return;
      if (Array.isArray(obj)) {
        obj.forEach((item, idx) => {
          if (typeof item === "string") {
            const label = `${prefix} ${idx + 1}`.trim();
            bindings.push({
              kind: item.length > 60 ? "textarea" : "text",
              label,
              get: () => obj[idx] || "",
              set: (v) => { obj[idx] = v; },
            });
          } else if (item && typeof item === "object") {
            collectObjectBindings(item, `${prefix} ${idx + 1}`.trim(), bindings);
          }
        });
        return;
      }
      Object.keys(obj).forEach((k) => {
        if (SKIP_KEYS.has(k)) return;
        const val = obj[k];
        const label = prefix ? `${prefix} · ${prettyKey(k)}` : prettyKey(k);
        if (typeof val === "string") {
          if (IMAGE_KEYS.has(k)) {
            bindings.push({ kind: "image", label, get: () => obj[k] || "", set: (v) => { obj[k] = v; } });
          } else if (PDF_KEYS.has(k)) {
            bindings.push({ kind: "pdf", label, get: () => obj[k] || "", set: (v) => { obj[k] = v; } });
          } else if (URL_KEYS.has(k)) {
            bindings.push({ kind: "url", label, get: () => obj[k] || "", set: (v) => { obj[k] = v; } });
          } else if (k.toLowerCase().includes("email")) {
            bindings.push({ kind: "email", label, get: () => obj[k] || "", set: (v) => { obj[k] = v; } });
          } else {
            const isLong = k === "text" || k === "desc" || k === "bio" || k === "address" || k === "subtitle" || k === "whatsappTemplate" || val.length > 60;
            bindings.push({ kind: isLong ? "textarea" : "text", label, get: () => obj[k] || "", set: (v) => { obj[k] = v; } });
          }
        } else if (Array.isArray(val) || (val && typeof val === "object")) {
          collectObjectBindings(val, prettyKey(k), bindings);
        }
      });
    }

    function getStelanoreTextItems() {
      const items = [];
      const sections = draft.layout?.sections || [];
      sections.forEach((sec) => {
        (sec.elements || []).forEach((el) => {
          if (!el?.content) return;
          const group = el.name || sec.name || "Section";
          const b = [];
          collectObjectBindings(el.content, "", b);
          b.forEach((entry) => {
            if (entry.kind !== "image" && entry.kind !== "pdf") {
              items.push({ group, label: entry.label, type: entry.kind, get: entry.get, set: entry.set });
            }
          });
        });
      });
      return items;
    }

    function findStelanoreBrochuresEl() {
      for (const sec of (draft.layout?.sections || [])) {
        for (const el of (sec.elements || [])) {
          if ((el.type === "brochures" || el.type === "catalog_list") && el.content) return el;
        }
      }
      return null;
    }

    function findStelanoreLogoEl() {
      for (const sec of (draft.layout?.sections || [])) {
        for (const el of (sec.elements || [])) {
          if (el.type === "logo" && el.content) return el;
        }
      }
      return null;
    }

    function renderSelectedInspector() {
      const bindings = [];
      let title = "Selected Element";

      if (selectedTarget.kind === "stelanore") {
        const found = getStelanoreElById(selectedTarget.elId);
        if (!found) {
          selectedTarget = null;
          renderControls();
          return;
        }
        const { sec, el } = found;
        const c = el.content || (el.content = {});
        title = el.name || el.type.replace(/_/g, " ");

        if (el.type === "logo") {
          bindings.push({ kind: "image", label: "Brand Logo", get: () => c.src || "", set: (v) => { c.src = v; } });
          bindings.push({ kind: "text", label: "Logo Alt Text", get: () => c.alt || "", set: (v) => { c.alt = v; } });
          bindings.push({ kind: "url", label: "Logo Link URL", get: () => c.href || "", set: (v) => { c.href = v; } });
          if (sec?.style) {
            bindings.push({ kind: "image", label: "Hero Background Image", get: () => sec.style.backgroundImage || "", set: (v) => { sec.style.backgroundImage = v; } });
          }
        } else {
          collectObjectBindings(c, "", bindings);
        }
      } else if (selectedTarget.kind === "zone") {
        const z = selectedTarget.zone;
        const zoneTitles = {
          logo: "Logo Image",
          profile: "Brand & Hero Text",
          buttons: "Action Buttons & Links",
          social: "Social & Contact Links",
          stats: "Highlights Strip",
          about: "About & Story",
          pdf: "PDF Document",
          contact: "Contact Details",
          form: "Enquiry Form",
        };
        title = zoneTitles[z] || "Selected Element";
        if (z === "logo") {
          const imgCfg = (schema?.images || []).find((i) => i.path === "images.logo") || { path: "images.logo", label: "Logo" };
          bindings.push({ kind: "image", label: imgCfg.label, get: () => getByPath(draft, imgCfg.path), set: (v) => setByPath(draft, imgCfg.path, v) });
        } else if (z === "pdf") {
          (schema?.pdfs || []).forEach((p) => {
            bindings.push({ kind: "pdf", label: p.label, get: () => getByPath(draft, p.path), set: (v) => setByPath(draft, p.path, v) });
          });
        } else if (z === "stats" && Array.isArray(draft.stats)) {
          draft.stats.forEach((st, i) => {
            bindings.push({ kind: "text", label: `Stat ${i + 1} Value`, get: () => st.value || st.val || "", set: (v) => { st.value = v; } });
            bindings.push({ kind: "text", label: `Stat ${i + 1} Label`, get: () => st.label || st.lbl || "", set: (v) => { st.label = v; } });
          });
        } else {
          const groupMap = {
            profile: ["Brand & Hero", "Studio Profile"],
            buttons: ["Buttons & CTAs"],
            about: ["About & Process", "About & Studio"],
            social: ["Contact & Social"],
            contact: ["Contact & Social"],
            form: ["Contact & Social"],
          };
          const allowedGroups = groupMap[z] || [];
          (schema?.textFields || []).filter((f) => allowedGroups.includes(f.group)).forEach((f) => {
            bindings.push({ kind: f.type || "text", label: f.label, get: () => getByPath(draft, f.path), set: (v) => setByPath(draft, f.path, v) });
          });
          if (z === "about") {
            const aboutImg = (schema?.images || []).find((i) => i.path === "images.aboutHero" || i.path === "images.quoteBg");
            if (aboutImg) bindings.push({ kind: "image", label: aboutImg.label, get: () => getByPath(draft, aboutImg.path), set: (v) => setByPath(draft, aboutImg.path, v) });
          }
        }
      }

      controlsEl.innerHTML = `
        <div class="ed-selected-banner">
          <div>
            <strong>${esc(title)}</strong>
            <span>Click any element on the preview to edit its text, image, link, or PDF</span>
          </div>
          <button type="button" class="ed-btn" id="ed-clear-sel">All Controls</button>
        </div>
        ${bindings.length ? bindings.map((b, idx) => {
          const cur = b.get() || "";
          if (b.kind === "image") {
            const res = resolveAsset(baseUrl, cur);
            return `
              <div class="ed-media-card">
                <div class="ed-media-head"><h4>${esc(b.label)}</h4></div>
                <div class="ed-media-preview">
                  <div class="ed-media-thumb">${res ? `<img src="${esc(res)}" alt="${esc(b.label)}">` : SVG.image}</div>
                  <div class="ed-media-actions">
                    <label class="ed-btn">${SVG.upload}<span>${cur ? "Replace" : "Upload"}</span><input type="file" accept="image/*" data-sel-img="${idx}" style="display:none;" ${!canUploadMedia ? "disabled" : ""}></label>
                    ${cur ? `<button type="button" class="ed-btn ed-btn-danger-ghost" data-sel-img-rm="${idx}" ${!canUploadMedia ? "disabled" : ""}>${SVG.trash}<span>Remove</span></button>` : ""}
                  </div>
                </div>
              </div>`;
          }
          if (b.kind === "pdf") {
            const res = resolveAsset(baseUrl, cur);
            return `
              <div class="ed-media-card">
                <div class="ed-media-head"><h4>${esc(b.label)}</h4></div>
                <div class="ed-media-actions">
                  ${res ? `<a class="ed-btn" href="${esc(res)}" target="_blank" rel="noopener">${SVG.external}<span>Preview PDF</span></a>` : ""}
                  <label class="ed-btn">${SVG.upload}<span>${cur ? "Replace PDF" : "Upload PDF"}</span><input type="file" accept="application/pdf" data-sel-pdf="${idx}" style="display:none;" ${!canUploadMedia ? "disabled" : ""}></label>
                  ${cur ? `<button type="button" class="ed-btn ed-btn-danger-ghost" data-sel-pdf-rm="${idx}" ${!canUploadMedia ? "disabled" : ""}>${SVG.trash}<span>Remove</span></button>` : ""}
                </div>
              </div>`;
          }
          return `
            <div class="ed-field">
              <label>${esc(b.label)}</label>
              ${b.kind === "textarea"
                ? `<textarea class="ed-textarea" data-sel-txt="${idx}" ${!canEditContent ? "disabled" : ""}>${esc(cur)}</textarea>`
                : `<input class="ed-input" type="${esc(b.kind || "text")}" data-sel-txt="${idx}" value="${esc(cur)}" ${!canEditContent ? "disabled" : ""}>`}
            </div>`;
        }).join("") : `<p style="font-size:12.5px;color:#64748B;">No editable text, image, or PDF properties on this element.</p>`}`;

      document.getElementById("ed-clear-sel")?.addEventListener("click", () => {
        selectedTarget = null;
        applySelectionHighlight();
        renderControls();
      });
      controlsEl.querySelectorAll("[data-sel-txt]").forEach((inp) => {
        inp.addEventListener("input", () => {
          bindings[Number(inp.getAttribute("data-sel-txt"))].set(inp.value);
          markDirty();
        });
      });
      controlsEl.querySelectorAll("[data-sel-img]").forEach((inp) => {
        inp.addEventListener("change", async () => {
          const file = inp.files?.[0];
          if (!file) return;
          try {
            const asset = await uploadAsset(file, "image");
            bindings[Number(inp.getAttribute("data-sel-img"))].set(asset.file_path);
            markDirty();
            renderSelectedInspector();
          } catch (err) { alert("Upload failed: " + err.message); }
        });
      });
      controlsEl.querySelectorAll("[data-sel-img-rm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          bindings[Number(btn.getAttribute("data-sel-img-rm"))].set("");
          markDirty();
          renderSelectedInspector();
        });
      });
      controlsEl.querySelectorAll("[data-sel-pdf]").forEach((inp) => {
        inp.addEventListener("change", async () => {
          const file = inp.files?.[0];
          if (!file) return;
          try {
            const asset = await uploadAsset(file, "pdf");
            bindings[Number(inp.getAttribute("data-sel-pdf"))].set(asset.file_path);
            markDirty();
            renderSelectedInspector();
          } catch (err) { alert("PDF upload failed: " + err.message); }
        });
      });
      controlsEl.querySelectorAll("[data-sel-pdf-rm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          bindings[Number(btn.getAttribute("data-sel-pdf-rm"))].set("");
          markDirty();
          renderSelectedInspector();
        });
      });
    }

    async function renderControls() {
      if (selectedTarget) {
        renderSelectedInspector();
        return;
      }
      if (activeTab === "template") {
        await ensureTemplatesLoaded();
        controlsEl.innerHTML = `
          <div class="ed-section-intro">
            <h3>Card Template</h3>
            <p>Choose one of the 3 professionally engineered templates. Layout and structure remain protected.</p>
          </div>
          <div class="ed-tpl-list">
            ${templatesList.map((t) => {
              const isCur = Number(t.id) === Number(templateId) || t.template_key === templateKey;
              return `
                <div class="ed-tpl-card ${isCur ? "is-selected" : ""}">
                  <div>
                    <span class="ed-tpl-cat">${esc(t.category || "Template")}</span>
                    <h4>${esc(t.name)}</h4>
                    <p>${esc(t.schema?.description || "")}</p>
                  </div>
                  ${isCur
                    ? `<span class="ed-tpl-pill">Active</span>`
                    : `<button type="button" class="ed-btn ed-btn-primary" data-switch-tpl="${t.id}" data-switch-name="${esc(t.name)}">Use</button>`}
                </div>`;
            }).join("")}
          </div>`;

        controlsEl.querySelectorAll("[data-switch-tpl]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const newId = Number(btn.getAttribute("data-switch-tpl"));
            const newName = btn.getAttribute("data-switch-name") || "this template";
            if (!window.confirm(`Switch card template to "${newName}"? Compatible contact and brand content will be preserved, while template-specific fields reset to defaults.`)) {
              return;
            }
            btn.disabled = true;
            try {
              const res = await apiFetch(`cards.php?id=${cardId}&action=switch_template`, {
                method: "POST",
                body: { template_id: newId },
              });
              templateId = res.template_id;
              templateKey = res.template_key;
              schema = res.template_schema;
              draft = clone(res.draft);
              tplBadgeEl.textContent = schema?.name || templateKey.toUpperCase();
              dirty = false;
              updateStatusUI("saved");
              previewState = { activeView: "home", filter: "all" };
              renderPreview();
              renderControls();
            } catch (err) {
              alert("Failed to switch template: " + err.message);
              btn.disabled = false;
            }
          });
        });
        return;
      }

      if (activeTab === "colours") {
        const colors = schema?.colors || [];
        const theme = draft.theme || (draft.theme = {});
        controlsEl.innerHTML = `
          <div class="ed-section-intro">
            <h3>Template Colours</h3>
            <p>Customize brand colours supported by ${esc(schema?.name || "this template")}.</p>
          </div>
          ${!canEditColors ? `<div class="ed-lock-banner">${SVG.lock}<span>Colour editing is disabled by administrator permissions.</span></div>` : ""}
          <div class="ed-color-grid">
            ${colors.map((c) => {
              const val = String(theme[c.key] || c.default || "#111827").toUpperCase();
              return `
                <div class="ed-color-row">
                  <span class="ed-color-label">${esc(c.label)}</span>
                  <div class="ed-color-controls">
                    <input type="color" class="ed-color-swatch" data-color-key="${esc(c.key)}" value="${esc(val)}" ${!canEditColors ? "disabled" : ""}>
                    <input type="text" class="ed-hex-input" data-hex-key="${esc(c.key)}" value="${esc(val)}" maxlength="7" ${!canEditColors ? "disabled" : ""}>
                  </div>
                </div>`;
            }).join("")}
          </div>`;

        controlsEl.querySelectorAll("[data-color-key]").forEach((picker) => {
          picker.addEventListener("input", () => {
            const k = picker.getAttribute("data-color-key");
            const val = picker.value.toUpperCase();
            draft.theme[k] = val;
            const hex = controlsEl.querySelector(`[data-hex-key="${k}"]`);
            if (hex) hex.value = val;
            markDirty();
          });
        });
        controlsEl.querySelectorAll("[data-hex-key]").forEach((hex) => {
          hex.addEventListener("input", () => {
            const k = hex.getAttribute("data-hex-key");
            const val = hex.value.trim().toUpperCase();
            if (/^#[0-9A-F]{6}$/.test(val)) {
              draft.theme[k] = val;
              const picker = controlsEl.querySelector(`[data-color-key="${k}"]`);
              if (picker) picker.value = val;
              markDirty();
            }
          });
        });
        return;
      }

      if (activeTab === "text") {
        const textFields = schema?.textFields || [];
        if (textFields.length > 0) {
          const groups = {};
          textFields.forEach((f) => {
            const g = f.group || "Content";
            if (!groups[g]) groups[g] = [];
            groups[g].push(f);
          });
          controlsEl.innerHTML = `
            <div class="ed-section-intro">
              <h3>Text &amp; Content</h3>
              <p>Edit text, contact details, and links. Fonts and layout remain locked to the template.</p>
            </div>
            ${!canEditContent ? `<div class="ed-lock-banner">${SVG.lock}<span>Content editing is disabled by administrator permissions.</span></div>` : ""}
            ${Object.entries(groups).map(([gName, fields]) => `
              <div class="ed-field-group">
                <h4 class="ed-field-group-title">${esc(gName)}</h4>
                ${fields.map((f) => {
                  const val = getByPath(draft, f.path);
                  return `
                    <div class="ed-field">
                      <label>${esc(f.label)}</label>
                      ${f.type === "textarea"
                        ? `<textarea class="ed-textarea" data-text-path="${esc(f.path)}" ${!canEditContent ? "disabled" : ""}>${esc(val)}</textarea>`
                        : `<input class="ed-input" type="${esc(f.type || "text")}" data-text-path="${esc(f.path)}" value="${esc(val)}" ${!canEditContent ? "disabled" : ""}>`}
                    </div>`;
                }).join("")}
              </div>`).join("")}`;

          controlsEl.querySelectorAll("[data-text-path]").forEach((el) => {
            el.addEventListener("input", () => {
              setByPath(draft, el.getAttribute("data-text-path"), el.value);
              markDirty();
            });
          });
        } else {
          // Stelanore dynamic section-based text extraction
          const items = getStelanoreTextItems();
          const groups = {};
          items.forEach((it, idx) => {
            if (!groups[it.group]) groups[it.group] = [];
            groups[it.group].push({ ...it, idx });
          });
          controlsEl.innerHTML = `
            <div class="ed-section-intro">
              <h3>Text &amp; Content</h3>
              <p>Edit copy, executive contacts, and enquiry settings for your Stelanore card.</p>
            </div>
            ${!canEditContent ? `<div class="ed-lock-banner">${SVG.lock}<span>Content editing is disabled by administrator permissions.</span></div>` : ""}
            ${Object.entries(groups).map(([gName, fields]) => `
              <div class="ed-field-group">
                <h4 class="ed-field-group-title">${esc(gName)}</h4>
                ${fields.map((f) => `
                  <div class="ed-field">
                    <label>${esc(f.label)}</label>
                    ${f.type === "textarea"
                      ? `<textarea class="ed-textarea" data-stel-idx="${f.idx}" ${!canEditContent ? "disabled" : ""}>${esc(f.get())}</textarea>`
                      : `<input class="ed-input" type="${esc(f.type || "text")}" data-stel-idx="${f.idx}" value="${esc(f.get())}" ${!canEditContent ? "disabled" : ""}>`}
                  </div>`).join("")}
              </div>`).join("")}`;

          controlsEl.querySelectorAll("[data-stel-idx]").forEach((el) => {
            el.addEventListener("input", () => {
              const item = items[Number(el.getAttribute("data-stel-idx"))];
              if (item) {
                item.set(el.value);
                markDirty();
              }
            });
          });
        }
        return;
      }

      if (activeTab === "media") {
        const imgs = schema?.images || [];
        const isStel = templateKey === "stelanore" && draft.layout?.sections;
        const logoEl = isStel ? findStelanoreLogoEl() : null;

        controlsEl.innerHTML = `
          <div class="ed-section-intro">
            <h3>Images &amp; Media</h3>
            <p>Replace template image assets while preserving original container proportions.</p>
          </div>
          ${!canUploadMedia ? `<div class="ed-lock-banner">${SVG.lock}<span>Media uploads are disabled by administrator permissions.</span></div>` : ""}
          ${imgs.map((imgCfg, idx) => {
            let curVal = "";
            if (isStel) {
              if (imgCfg.path === "heroLogo" && logoEl) curVal = logoEl.content.src || "";
              else if (imgCfg.path === "heroBg") curVal = draft.layout.sections[0]?.style?.backgroundImage || "";
            } else {
              curVal = getByPath(draft, imgCfg.path) || "";
            }
            const resolved = resolveAsset(baseUrl, curVal);
            return `
              <div class="ed-media-card">
                <div class="ed-media-head">
                  <div>
                    <h4>${esc(imgCfg.label)}</h4>
                    <span>${esc(imgCfg.hint || "PNG, JPG, WebP or SVG")}</span>
                  </div>
                </div>
                <div class="ed-media-preview">
                  <div class="ed-media-thumb">
                    ${resolved ? `<img src="${esc(resolved)}" alt="${esc(imgCfg.label)}">` : SVG.image}
                  </div>
                  <div class="ed-media-actions">
                    <label class="ed-btn ${!canUploadMedia ? "disabled" : ""}">
                      ${SVG.upload}<span>${curVal ? "Replace" : "Upload"}</span>
                      <input type="file" accept="image/*" data-img-upload="${idx}" style="display:none;" ${!canUploadMedia ? "disabled" : ""}>
                    </label>
                    ${curVal ? `<button type="button" class="ed-btn ed-btn-danger-ghost" data-img-remove="${idx}" ${!canUploadMedia ? "disabled" : ""}>${SVG.trash}<span>Remove</span></button>` : ""}
                  </div>
                </div>
              </div>`;
          }).join("")}`;

        controlsEl.querySelectorAll("[data-img-upload]").forEach((inp) => {
          inp.addEventListener("change", async () => {
            const file = inp.files?.[0];
            if (!file) return;
            const idx = Number(inp.getAttribute("data-img-upload"));
            const imgCfg = imgs[idx];
            try {
              const asset = await uploadAsset(file, "image");
              if (isStel) {
                if (imgCfg.path === "heroLogo" && logoEl) logoEl.content.src = asset.file_path;
                else if (imgCfg.path === "heroBg" && draft.layout.sections[0]?.style) draft.layout.sections[0].style.backgroundImage = asset.file_path;
              } else {
                setByPath(draft, imgCfg.path, asset.file_path);
              }
              markDirty();
              renderControls();
            } catch (err) {
              alert("Upload failed: " + err.message);
            }
          });
        });

        controlsEl.querySelectorAll("[data-img-remove]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-img-remove"));
            const imgCfg = imgs[idx];
            if (isStel) {
              if (imgCfg.path === "heroLogo" && logoEl) logoEl.content.src = "";
              else if (imgCfg.path === "heroBg" && draft.layout.sections[0]?.style) draft.layout.sections[0].style.backgroundImage = "";
            } else {
              setByPath(draft, imgCfg.path, "");
            }
            markDirty();
            renderControls();
          });
        });
        return;
      }

      if (activeTab === "pdfs") {
        const pdfs = schema?.pdfs || [];
        const isStel = templateKey === "stelanore" && draft.layout?.sections;
        const brochuresEl = isStel ? findStelanoreBrochuresEl() : null;

        if (isStel && brochuresEl) {
          const items = brochuresEl.content.items || (brochuresEl.content.items = []);
          controlsEl.innerHTML = `
            <div class="ed-section-intro">
              <h3>PDF &amp; Documents</h3>
              <p>Manage downloadable product catalogues and brochures.</p>
            </div>
            ${!canUploadMedia ? `<div class="ed-lock-banner">${SVG.lock}<span>Document uploads are disabled by administrator permissions.</span></div>` : ""}
            ${items.map((item, idx) => `
              <div class="ed-media-card">
                <div class="ed-field">
                  <label>Document Title</label>
                  <input class="ed-input" type="text" data-stel-pdf-title="${idx}" value="${esc(item.title || "")}" ${!canEditContent ? "disabled" : ""}>
                </div>
                <div class="ed-media-actions">
                  ${item.pdfUrl ? `<a class="ed-btn" href="${esc(resolveAsset(baseUrl, item.pdfUrl))}" target="_blank" rel="noopener">${SVG.external}<span>Preview PDF</span></a>` : ""}
                  <label class="ed-btn">
                    ${SVG.upload}<span>${item.pdfUrl ? "Replace PDF" : "Upload PDF"}</span>
                    <input type="file" accept="application/pdf" data-stel-pdf-up="${idx}" style="display:none;" ${!canUploadMedia ? "disabled" : ""}>
                  </label>
                </div>
              </div>`).join("")}`;

          controlsEl.querySelectorAll("[data-stel-pdf-title]").forEach((inp) => {
            inp.addEventListener("input", () => {
              items[Number(inp.getAttribute("data-stel-pdf-title"))].title = inp.value;
              markDirty();
            });
          });
          controlsEl.querySelectorAll("[data-stel-pdf-up]").forEach((inp) => {
            inp.addEventListener("change", async () => {
              const file = inp.files?.[0];
              if (!file) return;
              const idx = Number(inp.getAttribute("data-stel-pdf-up"));
              try {
                const asset = await uploadAsset(file, "pdf");
                items[idx].pdfUrl = asset.file_path;
                markDirty();
                renderControls();
              } catch (err) {
                alert("PDF upload failed: " + err.message);
              }
            });
          });
          return;
        }

        controlsEl.innerHTML = `
          <div class="ed-section-intro">
            <h3>PDF &amp; Documents</h3>
            <p>Attach downloadable brochures or portfolios to your digital card.</p>
          </div>
          ${!canUploadMedia ? `<div class="ed-lock-banner">${SVG.lock}<span>Document uploads are disabled by administrator permissions.</span></div>` : ""}
          ${pdfs.map((pdfCfg, idx) => {
            const curVal = getByPath(draft, pdfCfg.path) || "";
            const resolved = resolveAsset(baseUrl, curVal);
            return `
              <div class="ed-media-card">
                <div class="ed-media-head">
                  <div>
                    <h4>${esc(pdfCfg.label)}</h4>
                    <span>${esc(pdfCfg.hint || "PDF up to 10MB")}</span>
                  </div>
                </div>
                <div class="ed-media-actions">
                  ${resolved ? `<a class="ed-btn" href="${esc(resolved)}" target="_blank" rel="noopener">${SVG.external}<span>Preview PDF</span></a>` : ""}
                  <label class="ed-btn">
                    ${SVG.upload}<span>${curVal ? "Replace PDF" : "Upload PDF"}</span>
                    <input type="file" accept="application/pdf" data-pdf-upload="${idx}" style="display:none;" ${!canUploadMedia ? "disabled" : ""}>
                  </label>
                  ${curVal ? `<button type="button" class="ed-btn ed-btn-danger-ghost" data-pdf-remove="${idx}" ${!canUploadMedia ? "disabled" : ""}>${SVG.trash}<span>Remove</span></button>` : ""}
                </div>
              </div>`;
          }).join("")}`;

        controlsEl.querySelectorAll("[data-pdf-upload]").forEach((inp) => {
          inp.addEventListener("change", async () => {
            const file = inp.files?.[0];
            if (!file) return;
            const pdfCfg = pdfs[Number(inp.getAttribute("data-pdf-upload"))];
            try {
              const asset = await uploadAsset(file, "pdf");
              setByPath(draft, pdfCfg.path, asset.file_path);
              markDirty();
              renderControls();
            } catch (err) {
              alert("PDF upload failed: " + err.message);
            }
          });
        });
        controlsEl.querySelectorAll("[data-pdf-remove]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const pdfCfg = pdfs[Number(btn.getAttribute("data-pdf-remove"))];
            setByPath(draft, pdfCfg.path, "");
            markDirty();
            renderControls();
          });
        });
        return;
      }

      if (activeTab === "visibility") {
        const visList = schema?.visibility || [];
        const isStel = templateKey === "stelanore" && draft.layout?.sections;
        controlsEl.innerHTML = `
          <div class="ed-section-intro">
            <h3>Element Visibility</h3>
            <p>Show or hide sections without losing your saved content.</p>
          </div>
          <div class="ed-vis-list">
            ${visList.map((v) => {
              let checked = true;
              if (isStel) {
                const sec = draft.layout.sections.find((s) => s.id === v.key);
                checked = sec ? sec.enabled !== false : true;
              } else {
                checked = (draft.visibility?.[v.key]) !== false;
              }
              return `
                <label class="ed-vis-row">
                  <span>${esc(v.label)}</span>
                  <span class="ed-switch">
                    <input type="checkbox" data-vis-key="${esc(v.key)}" ${checked ? "checked" : ""} ${!canEditContent ? "disabled" : ""}>
                    <span class="ed-switch-slider"></span>
                  </span>
                </label>`;
            }).join("")}
          </div>`;

        controlsEl.querySelectorAll("[data-vis-key]").forEach((chk) => {
          chk.addEventListener("change", () => {
            const k = chk.getAttribute("data-vis-key");
            if (isStel) {
              const sec = draft.layout.sections.find((s) => s.id === k);
              if (sec) sec.enabled = chk.checked;
            } else {
              if (!draft.visibility) draft.visibility = {};
              draft.visibility[k] = chk.checked;
            }
            markDirty();
          });
        });
      }
    }

    // Click-to-edit on live preview
    previewFrame.addEventListener("click", (e) => {
      // Allow interactive view/accordion/executive switching inside preview
      if (e.target.closest("[data-tpl-go], [data-nav-view], [data-tpl-filter], [data-svc-toggle]")) {
        return;
      }
      const anchor = e.target.closest("a");
      if (anchor) e.preventDefault();

      const stelEl = e.target.closest("[data-el-id]");
      if (stelEl && templateKey === "stelanore") {
        selectedTarget = { kind: "stelanore", elId: stelEl.getAttribute("data-el-id") };
        applySelectionHighlight();
        renderControls();
        return;
      }

      const zoneEl = e.target.closest("[data-edit-zone]");
      if (zoneEl) {
        selectedTarget = { kind: "zone", zone: zoneEl.getAttribute("data-edit-zone") };
        applySelectionHighlight();
        renderControls();
      }
    });

    // Tab switching
    container.querySelectorAll("[data-ed-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedTarget = null;
        applySelectionHighlight();
        activeTab = btn.getAttribute("data-ed-tab");
        container.querySelectorAll("[data-ed-tab]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderControls();
      });
    });

    // Device switching
    container.querySelectorAll("[data-ed-dev]").forEach((btn) => {
      btn.addEventListener("click", () => {
        previewDevice = btn.getAttribute("data-ed-dev");
        container.querySelectorAll("[data-ed-dev]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderPreview();
      });
    });

    document.getElementById("ed-back")?.addEventListener("click", () => {
      if (typeof options.onBack === "function") options.onBack();
    });

    async function handleSave() {
      if (!options.onSave) return;
      updateStatusUI("saving");
      try {
        await options.onSave(draft);
        dirty = false;
        updateStatusUI("saved");
        if (typeof options.onDirtyChange === "function") options.onDirtyChange(false);
      } catch (e) {
        updateStatusUI("error");
      }
    }

    saveBtn.addEventListener("click", handleSave);

    publishBtn?.addEventListener("click", async () => {
      if (!options.onPublish) return;
      updateStatusUI("saving");
      try {
        await options.onPublish(draft);
        dirty = false;
        updateStatusUI("saved");
        if (typeof options.onDirtyChange === "function") options.onDirtyChange(false);
      } catch (e) {
        updateStatusUI("error");
      }
    });

    resetBtn?.addEventListener("click", async () => {
      if (!cardId) return;
      if (!window.confirm("Reset all colours, text, media, and visibility to the template defaults?")) return;
      resetBtn.disabled = true;
      try {
        const res = await apiFetch(`cards.php?id=${cardId}&action=reset_default`, { method: "POST", body: {} });
        draft = clone(res.draft);
        dirty = false;
        updateStatusUI("saved");
        if (typeof options.onDirtyChange === "function") options.onDirtyChange(false);
        renderPreview();
        renderControls();
      } catch (err) {
        alert("Reset failed: " + err.message);
      } finally {
        resetBtn.disabled = false;
      }
    });

    // Initial boot
    (async () => {
      await ensureTemplatesLoaded();
      tplBadgeEl.textContent = schema?.name || templateKey.toUpperCase();
      renderPreview();
      renderControls();
    })();

    return {
      isDirty: () => dirty,
      getDraft: () => clone(draft),
      save: handleSave,
    };
  }

  window.CardEditor = { mount };
})(window);
