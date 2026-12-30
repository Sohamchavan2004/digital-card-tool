/**
 * Centralized JSON-Driven Digital Card Rendering Engine
 * Shared identically by the Visual Editor Preview and Public Card URLs.
 */
(function (window) {
  "use strict";

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    award: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  };

  function icon(name) {
    return ICONS[name] || ICONS.globe;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveAsset(baseUrl, path) {
    if (!path) return "";
    if (/^(https?:|data:|blob:|\/)/i.test(path)) return path;
    return (baseUrl ? baseUrl.replace(/\/$/, "") + "/" : "") + path;
  }

  function applyHeadMeta(meta, baseUrl) {
    if (!meta || typeof document === "undefined") return;
    if (meta.title) document.title = meta.title;
    const setMeta = (name, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta("description", meta.description);
    setMeta("theme-color", meta.themeColorLight);

    const setLink = (rel, href, sizes, type) => {
      if (!href) return;
      const selector = sizes ? `link[rel="${rel}"][sizes="${sizes}"]` : `link[rel="${rel}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        if (sizes) el.setAttribute("sizes", sizes);
        if (type) el.setAttribute("type", type);
        document.head.appendChild(el);
      }
      el.setAttribute("href", resolveAsset(baseUrl, href));
    };
    if (meta.faviconIco) setLink("shortcut icon", meta.faviconIco);
    if (meta.faviconSvg) setLink("icon", meta.faviconSvg, null, "image/svg+xml");
    if (meta.favicon32) setLink("icon", meta.favicon32, "32x32", "image/png");
    if (meta.favicon192) setLink("icon", meta.favicon192, "192x192", "image/png");
    if (meta.appleTouchIcon) setLink("apple-touch-icon", meta.appleTouchIcon, "180x180");
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) return null;
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function relLuminance(rgb) {
    if (!rgb) return 1;
    const norm = [rgb.r, rgb.g, rgb.b].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * norm[0] + 0.7152 * norm[1] + 0.0722 * norm[2];
  }

  function contrastRatio(hexA, hexB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    if (!a || !b) return 7;
    const la = relLuminance(a);
    const lb = relLuminance(b);
    const hi = Math.max(la, lb);
    const lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  function applyTheme(rootEl, theme) {
    if (!theme) return;
    const map = {
      primaryColor: "--dc-primary",
      secondaryColor: "--dc-secondary",
      accentColor: "--dc-accent",
      backgroundColor: "--dc-bg",
      surfaceColor: "--dc-surface",
      textColor: "--dc-text",
      mutedTextColor: "--dc-muted",
      borderColor: "--dc-border",
      headingFont: "--dc-heading-font",
      bodyFont: "--dc-body-font",
      monoFont: "--dc-mono-font",
      cardRadius: "--dc-card-radius",
      buttonRadius: "--dc-btn-radius",
    };
    Object.entries(map).forEach(([k, cssVar]) => {
      if (theme[k]) rootEl.style.setProperty(cssVar, theme[k]);
    });
    if (theme.accentColor) {
      const ratio = contrastRatio(theme.accentColor, theme.primaryColor || "#0F172A");
      if (ratio >= 4.5) {
        rootEl.style.setProperty("--dc-btn-primary-text", theme.primaryColor || "#0F172A");
      } else {
        const lum = relLuminance(hexToRgb(theme.accentColor));
        rootEl.style.setProperty("--dc-btn-primary-text", lum > 0.55 ? "#0F172A" : "#FFFFFF");
      }
    }
  }

  const componentRegistry = {
    logo(el, ctx) {
      const c = el.content || {};
      const st = el.style || {};
      const src = resolveAsset(ctx.baseUrl, c.src || "");
      return `<div class="dc-logo-wrap">
        <img class="dc-logo-img" src="${esc(src)}" alt="${esc(c.alt || "Logo")}" style="width:${esc(st.width || "140px")};height:${esc(st.height || "auto")};border-radius:${esc(st.borderRadius || "12px")};">
      </div>`;
    },

    image(el, ctx) {
      const c = el.content || {};
      const st = el.style || {};
      return `<img class="dc-img" src="${esc(resolveAsset(ctx.baseUrl, c.src || ""))}" alt="${esc(c.alt || "")}" style="border-radius:${esc(st.borderRadius || "14px")};">`;
    },

    heading(el) {
      const c = el.content || {};
      return `<div class="dc-vhead">
        ${c.eyebrow ? `<span class="dc-eyebrow">${esc(c.eyebrow)}</span>` : ""}
        ${c.title ? `<h2>${esc(c.title)}</h2>` : ""}
        ${c.subtitle ? `<p>${esc(c.subtitle)}</p>` : ""}
        ${c.livePill ? `<div class="dc-live-pill">${esc(c.livePill)}</div>` : ""}
      </div>`;
    },

    text(el) {
      const c = el.content || {};
      const st = el.style || {};
      const cls = c.variant === "pill" ? "dc-text dc-text-pill" : "dc-text";
      return `<div class="${cls}" style="color:${esc(st.color || "")};background:${esc(st.backgroundColor || "")};font-size:${esc(st.fontSize || "")};text-align:${esc(st.textAlign || "")};">${esc(c.text || "")}</div>`;
    },

    divider() {
      return `<hr style="border:none;border-top:1px solid var(--dc-border);margin:6px 0;">`;
    },

    spacer(el) {
      const h = (el.style && el.style.height) || (el.content && el.content.height ? String(el.content.height).replace(/px$/i, "") + "px" : "16px");
      return `<div style="height:${esc(h)};min-height:${esc(h)};"></div>`;
    },

    button(el, ctx) {
      const c = el.content || {};
      const cls = c.variant === "ghost" ? "dc-btn dc-btn-ghost" : c.variant === "wa" ? "dc-btn dc-btn-wa" : "dc-btn dc-btn-primary";
      if (c.goView) {
        return `<button type="button" class="${cls}" data-go-view="${esc(c.goView)}" data-track-el="${esc(el.id)}" data-track-type="${esc((el.tracking && el.tracking.event) || "element_click")}" data-track-label="${esc(c.label || el.name)}">
          ${c.icon ? icon(c.icon) : ""} <span>${esc(c.label || "Action")}</span>
        </button>`;
      }
      if (Array.isArray(c.modalItems) && c.modalItems.length) {
        return `<button type="button" class="${cls}" data-open-btn-modal="${esc(el.id)}" data-track-el="${esc(el.id)}" data-track-type="${esc((el.tracking && el.tracking.event) || "element_click")}" data-track-label="${esc(c.label || el.name)}">
          ${c.icon ? icon(c.icon) : ""} <span>${esc(c.label || "Action")}</span>
        </button>`;
      }
      return `<a class="${cls}" href="${esc(c.url || "#")}" target="_blank" rel="noopener" data-track-el="${esc(el.id)}" data-track-type="${esc((el.tracking && el.tracking.event) || "element_click")}" data-track-label="${esc(c.label || el.name)}">
        ${c.icon ? icon(c.icon) : ""} <span>${esc(c.label || "Action")}</span>
      </a>`;
    },

    executive_switcher(el, ctx) {
      const c = el.content || {};
      const execs = Array.isArray(c.executives) ? c.executives : [];
      if (!execs.length) return `<div class="dc-card-box">No executives configured.</div>`;
      const activeIdx = Math.min(ctx.state.execIndex || 0, execs.length - 1);
      const p = execs[activeIdx];
      const tabsHtml = execs.length > 1 ? `<div class="dc-exec-tabs">${execs.map((ex, i) => `
        <button type="button" class="dc-exec-tab ${i === activeIdx ? "on" : ""}" data-exec-idx="${i}">
          <img src="${esc(resolveAsset(ctx.baseUrl, ex.avatar || ex.photo))}" alt="${esc(ex.first)}">
          <div class="dc-exec-tab-meta">
            <b>${esc(ex.first)}</b>
            <span>${esc(ex.tag || ex.role)}</span>
          </div>
        </button>`).join("")}</div>` : "";

      const waMsg = encodeURIComponent((c.whatsappTemplate || "Hello {first}").replace("{first}", p.first || ""));
      const waTel = String(p.tel || "").replace(/[^0-9]/g, "");
      const vcfUrl = `${ctx.baseUrl}/api/public.php?action=vcf&name=${encodeURIComponent((p.first || "") + " " + (p.last || ""))}&title=${encodeURIComponent(p.role || "")}&tel=${encodeURIComponent(p.tel || "")}&email=${encodeURIComponent(p.email || "")}`;

      return `${tabsHtml}
        <article class="dc-person-card">
          <div class="dc-person-head">
            <div class="dc-person-av-wrap">
              <img class="dc-person-photo" src="${esc(resolveAsset(ctx.baseUrl, p.avatar || p.photo))}" alt="${esc(p.first)} ${esc(p.last)}">
              <span class="dc-verified-dot">${icon("check")}</span>
            </div>
            <div>
              <h3 class="dc-person-name">${esc(p.first)} ${esc(p.last)}</h3>
              <span class="dc-person-role-pill">&#10022; ${esc(p.role)}</span>
            </div>
          </div>
          <div class="dc-person-bar">
            ${c.showSaveVcf !== false ? `<a class="dc-save-vcf-btn" href="${esc(vcfUrl)}" data-track-el="${esc(el.id)}" data-track-type="vcf_download" data-track-label="Save Contact ${esc(p.first)}">${icon("download")} Save Contact</a>` : ""}
            <a class="dc-sq-btn" href="tel:${esc(p.tel)}" aria-label="Call" data-track-el="${esc(el.id)}" data-track-type="phone_click" data-track-label="Call ${esc(p.first)}">${icon("phone")}</a>
            <a class="dc-sq-btn" href="https://wa.me/${esc(waTel)}?text=${waMsg}" target="_blank" rel="noopener" aria-label="WhatsApp" data-track-el="${esc(el.id)}" data-track-type="whatsapp_click" data-track-label="WhatsApp ${esc(p.first)}">${icon("wa")}</a>
            <a class="dc-sq-btn" href="mailto:${esc(p.email)}" aria-label="Email" data-track-el="${esc(el.id)}" data-track-type="email_click" data-track-label="Email ${esc(p.first)}">${icon("mail")}</a>
          </div>
        </article>`;
    },

    stats_strip(el) {
      const items = (el.content && el.content.items) || [];
      return `<div class="dc-stats-strip">${items.map((it) => `
        <div class="dc-stat-col">
          <span class="dc-stat-ico">${icon(it.icon || "award")}</span>
          <b>${esc(it.val ?? it.value ?? "")}</b>
          <span>${esc(it.lbl ?? it.label ?? "")}</span>
        </div>`).join("")}</div>`;
    },

    bento_tiles(el) {
      const c = el.content || {};
      const tiles = c.tiles || [];
      const conc = c.concierge || {};
      return `<div>
        <div class="dc-bento-grid">${tiles.map((t) => {
        const tileBg = t.bgColor || "";
        const tileColor = t.textColor || "";
        const tileStyle = tileBg ? `background:${esc(tileBg)};color:${esc(tileColor)};` : "";
        return `
          <button type="button" class="dc-tile" style="${tileStyle}" data-go-view="${esc(t.goView || "home")}" data-track-el="${esc(el.id)}" data-track-type="element_click" data-track-label="${esc(t.title)}">
            <div class="dc-tile-top">
              <span class="dc-tile-badge" style="${tileColor ? `color:${esc(tileColor)};` : ""}">${icon(t.icon || "book")} ${esc(t.badge ?? t.eyebrow ?? "")}</span>
              <span class="dc-tile-arrow">${icon("arrowRight")}</span>
            </div>
            <b style="${tileColor ? `color:${esc(tileColor)};` : ""}">${esc(t.title)}</b>
          </button>`;
      }).join("")}
        </div>
        ${conc.enabled !== false ? `
          <button type="button" class="dc-concierge" data-go-view="${esc(conc.goView || "contact")}" data-track-el="${esc(el.id)}" data-track-type="element_click" data-track-label="${esc(conc.heading || "Concierge")}">
            <div class="dc-concierge-left">
              <span class="dc-concierge-ico">${icon("wa")}</span>
              <div>
                <div class="dc-eyebrow" style="font-size:9.5px;">${esc(conc.eyebrow || "DIRECT CONCIERGE")}</div>
                <strong style="font-size:15px;color:var(--dc-text);">${esc(conc.heading || "Get in Touch")}</strong>
              </div>
            </div>
            <span class="dc-concierge-pill">${esc(conc.actionLabel ?? conc.buttonText ?? "Connect")} &#8599;</span>
          </button>` : ""}
      </div>`;
    },

    catalog_list(el, ctx) {
      const c = el.content || {};
      const filters = c.filters || [];
      const items = c.items || [];
      const activeCat = ctx.state.catalogFilter || "all";
      const filtered = activeCat === "all" ? items : items.filter((it) => it.cat === activeCat);
      const comp = c.compliance || null;
      const bulk = c.bulkCta || null;

      return `<div>
        ${filters.length ? `<div class="dc-filter-strip">${filters.map((f) => `
          <button type="button" class="dc-filter-chip ${activeCat === f.key ? "on" : ""}" data-cat-filter="${esc(f.key)}">${esc(f.label)}</button>`).join("")}
        </div>` : ""}
        <div class="dc-catalog-carousel${filtered.length === 1 ? " is-single" : ""}">${filtered.map((it) => `
          <article class="dc-c-card">
            <div class="dc-c-cover"><img src="${esc(resolveAsset(ctx.baseUrl, it.coverImg))}" alt="${esc(it.name)}"></div>
            <div class="dc-c-info">
              <div>
                <span class="dc-c-cat">${esc(it.badge || "")}</span>
                <h3>${esc(it.name)}</h3>
                <p>${esc(it.desc)}</p>
              </div>
              <button type="button" class="dc-btn dc-btn-primary" data-open-catalog="${esc(it.id)}" data-el-id="${esc(el.id)}">View details</button>
            </div>
          </article>`).join("")}
        </div>
        ${comp ? `<div class="dc-card-box" style="margin-top:14px;">
          <strong style="font-size:13.5px;display:block;margin-bottom:10px;text-align:center;">${esc(comp.title)}</strong>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${(comp.items || []).map((ci, idx) => {
        const cCls = idx === 0 ? "dc-chip-gold" : (idx === 3 ? "dc-chip-blue" : "dc-chip-green");
        return `<div class="dc-chip ${cCls}">${icon(ci.icon || "check")} <span>${esc(ci.label)}</span></div>`;
      }).join("")}
          </div>
        </div>` : ""}
        ${bulk && bulk.enabled ? `<div class="dc-bulk-box" style="margin-top:12px;">
          <strong style="font-size:16px;display:block;margin-bottom:4px;color:var(--dc-text);">${esc(bulk.title)}</strong>
          <p style="font-size:12.5px;color:var(--dc-muted);margin:0 0 12px;line-height:1.45;">${esc(bulk.desc)}</p>
          <button type="button" class="dc-bulk-btn" data-go-view="${esc(bulk.goView || "contact")}">${esc(bulk.buttonText || "Contact Team")}</button>
        </div>` : ""}
      </div>`;
    },

    compliance_box(el) {
      const comp = el.content || {};
      return `<div class="dc-card-box">
        <strong style="font-size:13.5px;display:block;margin-bottom:10px;text-align:center;">${esc(comp.title || "")}</strong>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${(comp.items || []).map((ci, idx) => {
        const cCls = idx === 0 ? "dc-chip-gold" : (idx === 3 ? "dc-chip-blue" : "dc-chip-green");
        return `<div class="dc-chip ${cCls}">${icon(ci.icon || "check")} <span>${esc(ci.label)}</span></div>`;
      }).join("")}
        </div>
      </div>`;
    },

    bulk_cta(el) {
      const bulk = el.content || {};
      return `<div class="dc-bulk-box">
        <strong style="font-size:16px;display:block;margin-bottom:4px;color:var(--dc-text);">${esc(bulk.title || "")}</strong>
        <p style="font-size:12.5px;color:var(--dc-muted);margin:0 0 12px;line-height:1.45;">${esc(bulk.desc || "")}</p>
        <button type="button" class="dc-bulk-btn" data-go-view="${esc(bulk.goView || "contact")}">${esc(bulk.buttonText || "Contact Team")}</button>
      </div>`;
    },

    metrics_grid(el) {
      const items = (el.content && el.content.items) || [];
      return `<div class="dc-metrics-4">${items.map((it) => `
        <div class="dc-m4-card">${it.icon ? `<span style="color:var(--dc-primary);display:flex;justify-content:center;margin-bottom:2px;">${icon(it.icon)}</span>` : `<b>${esc(it.top)}</b>`}<span>${esc(it.bot)}</span></div>`).join("")}</div>`;
    },

    about_story(el) {
      const c = el.content || {};
      return `<div class="dc-card-box">
        ${(c.paragraphs || []).map((p) => `<p style="margin:0 0 10px;font-size:13.5px;line-height:1.6;color:var(--dc-text);">${esc(p)}</p>`).join("")}
        ${(c.chips || []).length ? `<ul class="dc-chips">${c.chips.map((ch) => `<li class="dc-chip dc-chip-${esc(ch.color || "green")}">${icon(ch.icon || "check")} ${esc(ch.label)}</li>`).join("")}</ul>` : ""}
      </div>`;
    },

    timeline(el) {
      const nodes = (el.content && el.content.nodes) || [];
      return `<div class="dc-card-box">${nodes.map((n, idx) => `
        <div class="dc-tl-node">
          <div class="dc-tl-dot${n.active || idx === nodes.length - 1 ? " active" : ""}"></div>
          <div>
            <span class="dc-tl-year">${esc(n.year)}</span>
            <b style="display:block;font-size:14px;margin:2px 0;">${esc(n.title)}</b>
            <p style="margin:0;font-size:12.5px;color:var(--dc-muted);line-height:1.45;">${esc(n.desc)}</p>
          </div>
        </div>`).join("")}</div>`;
    },

    pillars_grid(el) {
      const c = el.content || {};
      return `<div>
        ${c.heading ? `<h3 style="margin:0 0 10px;font-family:var(--dc-heading-font);font-size:17px;">${esc(c.heading)}</h3>` : ""}
        <div class="dc-pillars-grid">${(c.items || []).map((it) => `
          <div class="dc-pillar">
            <span style="color:var(--dc-primary);">${icon(it.icon || "check")}</span>
            <b>${esc(it.title)}</b>
            <p>${esc(it.desc)}</p>
          </div>`).join("")}</div>
      </div>`;
    },

    team_grid(el, ctx) {
      const c = el.content || {};
      const members = Array.isArray(c.members) ? c.members : [];
      return `<div>
        ${c.heading ? `<h3 style="margin:0 0 10px;font-family:var(--dc-heading-font);font-size:17px;">${esc(c.heading)}</h3>` : ""}
        <div class="dc-team-grid">${members.map((m, i) => `
          <article class="dc-leader-card">
            <div class="dc-leader-photo-wrap">
              <img class="dc-leader-photo" src="${esc(resolveAsset(ctx.baseUrl, m.photo || ""))}" alt="${esc(m.name || "")}">
              <span class="dc-leader-badge">${icon("award")} ${esc(m.tag || "")}</span>
            </div>
            <div class="dc-leader-info">
              <h4>${esc(m.name || "")}</h4>
              <span class="dc-leader-role">${esc(m.role || "")}</span>
              <p class="dc-leader-bio">${esc(m.bio || "")}</p>
              <button type="button" class="dc-leader-view-btn" data-go-view="home" data-set-exec="${i}">
                ${esc(m.buttonText || "View Contact Card")} &#8599;
              </button>
            </div>
          </article>`).join("")}</div>
      </div>`;
    },

    brochure_strip(el, ctx) {
      const c = el.content || {};
      return `<div class="dc-about-brochure-strip">
        <img class="dc-strip-thumb" src="${esc(resolveAsset(ctx.baseUrl, c.thumb || ""))}" alt="${esc(c.title || "Brochure")}">
        <div class="dc-strip-text">
          <b>${esc(c.title || "")}</b>
          <p>${esc(c.desc || "")}</p>
        </div>
        <button type="button" class="dc-btn dc-btn-primary" style="width:auto;padding:8px 14px;font-size:12.5px;flex-shrink:0;" data-go-view="${esc(c.goView || "brochure")}">${esc(c.buttonText || "View")}</button>
      </div>`;
    },

    business_info(el) {
      const c = el.content || {};
      const contacts = Array.isArray(c.directory) ? c.directory : [];
      return `<div class="dc-card-box" style="display:flex;flex-direction:column;gap:8px;">
        <strong style="font-size:16px;">${esc(c.companyName || "")}</strong>
        <p style="margin:0;font-size:12.5px;color:var(--dc-muted);line-height:1.45;">${esc(c.address || "")}</p>
        ${c.hoursNote ? `<small style="color:var(--dc-muted);font-weight:600;">${esc(c.hoursNote)}</small>` : ""}
        ${contacts.length ? `<div class="dc-dept-list">${contacts.map((d) => `
          <div class="dc-dept-card">
            <div class="dc-dept-left">
              <span class="dc-dept-av">${esc(d.initials || "ST")}</span>
              <div style="min-width:0;">
                <div style="font-size:10.5px;font-weight:700;color:var(--dc-muted);">${esc(d.role)}</div>
                <b style="font-size:13px;display:block;">${esc(d.name)}</b>
                <small style="font-size:11.5px;color:var(--dc-muted);">${esc(d.disp || d.tel || "")}</small>
              </div>
            </div>
            <div class="dc-dept-actions">
              ${d.tel ? `<a class="dc-sq-btn" style="width:32px;height:32px;" href="tel:${esc(d.tel)}" aria-label="Call">${icon("phone")}</a>` : ""}
              ${d.tel ? `<a class="dc-sq-btn" style="width:32px;height:32px;" href="https://wa.me/${esc(String(d.tel).replace(/[^0-9]/g, ""))}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("wa")}</a>` : ""}
              ${d.email ? `<a class="dc-sq-btn" style="width:32px;height:32px;" href="mailto:${esc(d.email)}" aria-label="Email">${icon("mail")}</a>` : ""}
            </div>
          </div>`).join("")}</div>` : ""}
        ${c.officialEmails ? `<div class="dc-dept-card">
          <div class="dc-dept-left">
            <span class="dc-dept-av">${icon("mail")}</span>
            <div>
              <div style="font-size:10.5px;font-weight:700;color:var(--dc-muted);">Official Desk</div>
              <b style="font-size:13px;display:block;">${esc(c.officialDeskLabel || "Official Email")}</b>
              <small style="font-size:11.5px;color:var(--dc-muted);">${esc(c.officialEmails)}</small>
            </div>
          </div>
          <a class="dc-sq-btn" style="width:32px;height:32px;" href="${esc(c.officialEmailHref || "#")}" aria-label="Email">${icon("mail")}</a>
        </div>` : ""}
        ${Array.isArray(c.socialLinks) && c.socialLinks.length ? (() => {
          const seen = new Set();
          const unique = [];
          c.socialLinks.forEach((lk) => {
            const k = lk.platform || "website";
            if (!seen.has(k)) { seen.add(k); unique.push(lk); }
          });
          const clsMap = { instagram: "dc-soc-ig", facebook: "dc-soc-fb", linkedin: "dc-soc-li", website: "dc-soc-web" };
          return `<div class="dc-social-row">${unique.map((lk) => {
            const group = c.socialLinks.filter((x) => (x.platform || "website") === (lk.platform || "website"));
            if (group.length > 1) {
              return `<button type="button" class="dc-soc-tile ${clsMap[lk.platform] || "dc-soc-web"}" data-open-soc-group="${esc(lk.platform)}" data-el-id="${esc(el.id)}" title="${esc(lk.platform)}">${icon(lk.platform || "globe")}</button>`;
            }
            return `<a class="dc-soc-tile ${clsMap[lk.platform] || "dc-soc-web"}" href="${esc(lk.url || "#")}" target="_blank" rel="noopener" title="${esc(lk.label || lk.platform)}" data-track-el="${esc(el.id)}" data-track-type="social_click" data-track-label="${esc(lk.label || lk.platform)}">${icon(lk.platform || "globe")}</a>`;
          }).join("")}</div>`;
        })() : ""}
        ${c.mapsUrl ? `<a class="dc-btn dc-btn-ghost" style="margin-top:4px;border:1.5px solid var(--dc-primary);" href="${esc(c.mapsUrl)}" target="_blank" rel="noopener" data-track-el="${esc(el.id)}" data-track-type="element_click" data-track-label="Google Maps">${icon("pin")} Open in Google Maps</a>` : ""}
      </div>`;
    },

    social(el) {
      const links = (el.content && el.content.links) || [];
      const uniquePlatforms = [];
      const seen = new Set();
      links.forEach((lk) => {
        const key = lk.platform || "website";
        if (!seen.has(key)) {
          seen.add(key);
          uniquePlatforms.push(lk);
        }
      });
      const clsMap = { instagram: "dc-soc-ig", facebook: "dc-soc-fb", linkedin: "dc-soc-li", website: "dc-soc-web" };
      return `<div class="dc-social-row">${uniquePlatforms.map((lk) => `
        <a class="dc-soc-tile ${clsMap[lk.platform] || "dc-soc-web"}" href="${esc(lk.url || "#")}" target="_blank" rel="noopener" title="${esc(lk.label || lk.platform)}" data-track-el="${esc(el.id)}" data-track-type="social_click" data-track-label="${esc(lk.label || lk.platform)}">
          ${icon(lk.platform || "globe")}
        </a>`).join("")}</div>`;
    },

    reviews_list(el) {
      const c = el.content || {};
      const items = Array.isArray(c.items) ? c.items : [];
      const starSvg = '<svg viewBox="0 0 24 24" width="13" height="13" fill="#F59E0B" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
      return `<div class="dc-card-box">
        <div class="dc-eyebrow" style="margin-bottom:4px;">${esc(c.badge || "TESTIMONIALS")}</div>
        <h3 style="margin:0 0 10px;font-family:var(--dc-heading-font);font-size:17px;">${esc(c.title || "What Clients Say")}</h3>
        <div class="dc-reviews-list">
          ${items.map((rv) => {
            const stars = Math.max(1, Math.min(5, Number(rv.rating || 5)));
            return `
              <div class="dc-review-item">
                <div style="display:flex;align-items:center;gap:2px;margin-bottom:5px;">${starSvg.repeat(stars)}</div>
                <p style="margin:0 0 6px;font-size:12.5px;line-height:1.45;color:var(--dc-text);">"${esc(rv.quote || "")}"</p>
                <div style="font-size:11.5px;color:var(--dc-muted);"><strong style="color:var(--dc-text);">${esc(rv.author || "")}</strong>${rv.role ? ` · ${esc(rv.role)}` : ""}</div>
              </div>`;
          }).join("") || `<p style="margin:0;font-size:12.5px;color:var(--dc-muted);">No reviews added yet.</p>`}
        </div>
      </div>`;
    },

    gallery_grid(el, ctx) {
      const c = el.content || {};
      const items = Array.isArray(c.items) ? c.items : [];
      return `<div class="dc-card-box">
        <div class="dc-eyebrow" style="margin-bottom:4px;">${esc(c.badge || "GALLERY")}</div>
        <h3 style="margin:0 0 10px;font-family:var(--dc-heading-font);font-size:17px;">${esc(c.title || "Photo Showcase")}</h3>
        <div class="dc-gallery-grid">
          ${items.map((img) => `
            <figure class="dc-gallery-item">
              <img src="${esc(resolveAsset(ctx.baseUrl, img.src || "logo.png"))}" alt="${esc(img.caption || "Gallery photo")}">
              ${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}
            </figure>`).join("") || `<p style="margin:0;font-size:12.5px;color:var(--dc-muted);">No photos added yet.</p>`}
        </div>
      </div>`;
    },

    offers_banner(el) {
      const c = el.content || {};
      return `<div class="dc-offer-card">
        <div class="dc-eyebrow" style="margin-bottom:4px;">${esc(c.badge || "SPECIAL OFFER")}</div>
        <h3 style="margin:0 0 4px;font-family:var(--dc-heading-font);font-size:18px;">${esc(c.title || "Exclusive Offer")}</h3>
        ${c.desc ? `<p style="margin:0 0 10px;font-size:12.5px;line-height:1.45;color:var(--dc-muted);">${esc(c.desc)}</p>` : ""}
        ${c.promoCode ? `
          <div class="dc-promo-row">
            <span class="mono" style="font-weight:700;font-size:13px;letter-spacing:0.06em;">${esc(c.promoCode)}</span>
            <button type="button" class="dc-copy-chip" data-copy-text="${esc(c.promoCode)}">Copy Code</button>
          </div>` : ""}
        ${c.validity ? `<div style="font-size:11px;color:var(--dc-muted);margin-top:6px;">${esc(c.validity)}</div>` : ""}
        ${c.ctaLabel ? `<a class="dc-btn dc-btn-primary" style="margin-top:10px;" href="${esc(c.ctaUrl || "#")}" target="_blank" rel="noopener" data-track-el="${esc(el.id)}" data-track-type="element_click" data-track-label="${esc(c.ctaLabel)}">${esc(c.ctaLabel)}</a>` : ""}
      </div>`;
    },

    upi_payment(el) {
      const c = el.content || {};
      const upiId = c.upiId || "";
      const payee = encodeURIComponent(c.payeeName || "Merchant");
      const upiHref = upiId ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${payee}&cu=INR` : "#";
      return `<div class="dc-card-box">
        <div class="dc-eyebrow" style="margin-bottom:4px;">PAYMENTS &amp; UPI</div>
        <h3 style="margin:0 0 8px;font-family:var(--dc-heading-font);font-size:17px;">${esc(c.title || "Pay via UPI")}</h3>
        <div class="dc-promo-row" style="margin-bottom:8px;">
          <span class="mono" style="font-size:12.5px;font-weight:600;word-break:break-all;">${esc(upiId || "yourname@upi")}</span>
          ${upiId ? `<button type="button" class="dc-copy-chip" data-copy-text="${esc(upiId)}">Copy UPI</button>` : ""}
        </div>
        ${c.bankInfo ? `<div style="font-size:12px;color:var(--dc-muted);line-height:1.45;margin-bottom:8px;">${esc(c.bankInfo)}</div>` : ""}
        ${upiId ? `<a class="dc-btn dc-btn-primary" href="${esc(upiHref)}" data-track-el="${esc(el.id)}" data-track-type="element_click" data-track-label="Pay via UPI">Open UPI App</a>` : ""}
      </div>`;
    },

    video_embed(el) {
      const c = el.content || {};
      let embedUrl = String(c.url || "").trim();
      const ytWatch = embedUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
      if (ytWatch) embedUrl = `https://www.youtube.com/embed/${ytWatch[1]}`;
      const vimeo = embedUrl.match(/vimeo\.com\/(\d+)/);
      if (vimeo) embedUrl = `https://player.vimeo.com/video/${vimeo[1]}`;
      return `<div class="dc-card-box">
        ${c.title ? `<h3 style="margin:0 0 8px;font-family:var(--dc-heading-font);font-size:16px;">${esc(c.title)}</h3>` : ""}
        ${embedUrl ? `<div class="dc-video-wrap"><iframe src="${esc(embedUrl)}" title="${esc(c.title || "Video")}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`
          : `<div style="padding:20px;text-align:center;border:1px dashed var(--dc-border);border-radius:12px;font-size:12px;color:var(--dc-muted);">Paste a YouTube or Vimeo link to embed video</div>`}
      </div>`;
    },

    faq_accordion(el) {
      const c = el.content || {};
      const items = Array.isArray(c.items) ? c.items : [];
      return `<div class="dc-card-box">
        <div class="dc-eyebrow" style="margin-bottom:4px;">FAQ</div>
        <h3 style="margin:0 0 10px;font-family:var(--dc-heading-font);font-size:17px;">${esc(c.title || "Frequently Asked Questions")}</h3>
        <div class="dc-faq-list">
          ${items.map((qa, idx) => `
            <details class="dc-faq-item" ${idx === 0 ? "open" : ""}>
              <summary>${esc(qa.q || "Question")}</summary>
              <p>${esc(qa.a || "")}</p>
            </details>`).join("") || `<p style="margin:0;font-size:12.5px;color:var(--dc-muted);">No FAQ items added yet.</p>`}
        </div>
      </div>`;
    },

    form(el, ctx) {
      const c = el.content || {};
      const interests = c.interests || [];
      let recipients = Array.isArray(c.recipients) ? c.recipients : [];
      if (!recipients.length && ctx.config && ctx.config.layout && Array.isArray(ctx.config.layout.sections)) {
        for (const s of ctx.config.layout.sections) {
          const sw = (s.elements || []).find((x) => x.type === "executive_switcher" && x.content && Array.isArray(x.content.executives));
          if (sw) {
            recipients = sw.content.executives;
            break;
          }
        }
      }
      const activeRec = Math.min(ctx.state.formExecIdx || 0, Math.max(0, recipients.length - 1));
      const recJson = esc(JSON.stringify(recipients.map((r) => ({ name: ((r.first || "") + " " + (r.last || "")).trim() || r.name || "", tel: r.tel || "", email: r.email || "" }))));

      return `<form class="dc-form" data-card-form="${esc(c.formId || "main_enquiry")}" data-form-title="${esc(c.title || "Enquiry Form")}" data-success="${esc(c.successMessage || "Thank you! Submitted.")}" data-recipients='${recJson}'>
        <div>
          <h3 style="margin:0 0 4px;font-family:var(--dc-heading-font);font-size:18px;">${esc(c.title || "Send an enquiry")}</h3>
          ${c.subtitle ? `<p style="margin:0;font-size:12.5px;color:var(--dc-muted);">${esc(c.subtitle)}</p>` : ""}
        </div>
        ${recipients.length ? `
          <div>
            <div style="font-size:11px;font-weight:800;color:var(--dc-primary);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">Send to Executive</div>
            <div class="dc-who">${recipients.map((r, i) => `
              <button type="button" class="${i === activeRec ? "on" : ""}" data-form-exec="${i}">
                <b>${esc(r.first || r.name || "")}</b>
                <small>${esc(r.tag || r.role || "")}</small>
              </button>`).join("")}
            </div>
          </div>` : ""}
        <label>Your Name *<input name="name" required maxlength="80" placeholder="Your name"></label>
        <label>Phone / WhatsApp *<input name="phone" type="tel" required maxlength="25" placeholder="+91 98765 43210"></label>
        <label>Email Address<input name="email" type="email" maxlength="120" placeholder="you@company.com"></label>
        ${interests.length ? `<label>Interested in
          <select name="interested_in">${interests.map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`).join("")}</select>
        </label>` : ""}
        <label>Message<textarea name="message" rows="3" maxlength="800" placeholder="Quantity, country, requirements..."></textarea></label>
        <button type="submit" class="dc-btn dc-btn-primary">${icon("send")} ${esc(c.submitText || "Submit")}</button>
        <div class="dc-two">
          <button type="button" class="dc-btn dc-btn-wa" data-form-wa="1">${icon("wa")} WhatsApp</button>
          <button type="button" class="dc-btn dc-btn-ghost" data-form-mail="1">${icon("mail")} Email</button>
        </div>
        <div class="dc-form-status" style="font-size:12.5px;display:none;"></div>
      </form>`;
    },
  };

  function renderElementHtml(el, ctx, isFree) {
    if (el.enabled === false && !ctx.showDisabled) return "";
    const renderer = componentRegistry[el.type];
    const inner = renderer
      ? renderer(el, ctx)
      : `<div class="dc-card-box"><small>Unsupported component: ${esc(el.type)}</small></div>`;

    let posStyle = "";
    if (isFree && el.position) {
      const p = (ctx.viewport === "mobile" && el.responsive && el.responsive.mobile && el.responsive.mobile.x !== undefined)
        ? el.responsive.mobile
        : el.position;
      posStyle = `left:${Number(p.x || 0)}px;top:${Number(p.y || 0)}px;width:${Number(p.width || 200)}px;${p.height ? `height:${Number(p.height)}px;` : ""}z-index:${Number(p.zIndex || 1)};`;
    }
    const selCls = ctx.selectedId === el.id ? " dc-selected" : "";
    const disCls = el.enabled === false ? " opacity:0.4;" : "";
    return `<div class="dc-el${isFree ? " dc-el-free" : ""}${selCls}" data-el-id="${esc(el.id)}" data-el-name="${esc(el.name || el.type)}" style="${posStyle}${disCls}">${inner}</div>`;
  }

  function render(container, config, options = {}) {
    if (!container || !config) return;
    const baseUrl = options.baseUrl || "";
    const isEditor = !!options.isEditor;
    const viewport = options.viewport || "mobile";
    const state = options.state || {
      activeView: "home",
      execIndex: 0,
      catalogFilter: "all",
    };
    const ctx = {
      baseUrl,
      config,
      isEditor,
      viewport,
      state,
      showDisabled: !!options.showDisabled,
      selectedId: options.selectedId || null,
    };

    if (!isEditor && config.meta) {
      applyHeadMeta(config.meta, baseUrl);
    }

    const tKey = String(config.templateKey || (config.template && config.template.key) || "").toLowerCase();
    if ((tKey === "candid" || tKey === "cubit") && window.TemplateRenderer && typeof window.TemplateRenderer.renderReferenceTemplate === "function") {
      window.TemplateRenderer.renderReferenceTemplate(container, config, { ...options, baseUrl, state });
      return;
    }

    const nav = config.navigation || { enabled: false, tabs: [] };
    const useDock = nav.enabled && nav.type === "dock" && Array.isArray(nav.tabs) && nav.tabs.some((t) => t.enabled !== false);
    const activeTabs = (nav.tabs || []).filter((t) => t.enabled !== false);
    if (useDock && !activeTabs.some((t) => t.id === state.activeView)) {
      state.activeView = activeTabs[0]?.id || "home";
    }

    const layout = config.layout || { mode: "section", sections: [] };
    const isGlobalFree = layout.mode === "free";

    const root = document.createElement("div");
    root.className = "dc-root" + (isEditor ? " dc-is-editor" : "");
    applyTheme(root, config.theme);

    const sections = (layout.sections || []).filter((sec) => {
      if (sec.enabled === false && !ctx.showDisabled) return false;
      if (useDock && sec.view && sec.view !== state.activeView) return false;
      return true;
    });

    const sectionsHtml = sections.map((sec) => {
      const secFree = isGlobalFree || sec.mode === "free";
      const st = sec.style || {};
      const pad = (sec.layout && sec.layout.padding) || "0px";
      const bg = st.backgroundColor || "transparent";
      const bgImg = st.backgroundImage ? `background-image:url('${esc(resolveAsset(ctx.baseUrl, st.backgroundImage))}');background-size:100% 100%;background-position:center;background-repeat:no-repeat;` : "";
      const br = st.borderRadius || "";
      const selCls = ctx.selectedId === sec.id ? " dc-selected" : "";
      const disStyle = sec.enabled === false ? "opacity:0.4;" : "";
      const elements = [...(sec.elements || [])];
      return `<section class="dc-section${secFree ? " dc-section-free" : ""}${selCls}" data-sec-id="${esc(sec.id)}" style="background-color:${esc(bg)};${bgImg}padding:${esc(pad)};${br ? `border-radius:${esc(br)};` : ""}${disStyle}">
        ${elements.map((el) => renderElementHtml(el, ctx, secFree)).join("")}
      </section>`;
    }).join("");

    const dockHtml = useDock ? `<nav class="dc-dock" aria-label="Sections">${activeTabs.map((t) => `
      <button type="button" class="dc-dock-btn ${state.activeView === t.id ? "on" : ""}" data-go-view="${esc(t.id)}">
        ${icon(t.icon || "home")}
        <span>${esc(t.label)}</span>
      </button>`).join("")}</nav>` : "";

    root.innerHTML = `<div class="dc-shell${useDock ? "" : " no-dock"}">${sectionsHtml}</div>${dockHtml}`;
    container.innerHTML = "";
    container.appendChild(root);

    bindInteractions(root, container, config, options, state);
  }

  function bindInteractions(root, container, config, options, state) {
    const rerender = () => render(container, config, { ...options, state });

    root.querySelectorAll("[data-go-view]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const execAttr = btn.getAttribute("data-set-exec");
        if (execAttr !== null) {
          state.execIndex = Number(execAttr);
        }
        const view = btn.getAttribute("data-go-view");
        if (view) {
          state.activeView = view;
          rerender();
        }
      });
    });

    root.querySelectorAll("[data-exec-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.execIndex = Number(btn.getAttribute("data-exec-idx") || 0);
        rerender();
      });
    });

    root.querySelectorAll("[data-cat-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catalogFilter = btn.getAttribute("data-cat-filter") || "all";
        rerender();
      });
    });

    function openLinksModal(title, plat, items) {
      const isIg = plat === "instagram";
      const icoBg = isIg ? "#FDF2F8" : "#EAF5EB";
      const icoCol = isIg ? "#DB2777" : "#00471D";
      const icoBorder = isIg ? "#FBCFE8" : "rgba(0,71,29,0.16)";

      const overlay = document.createElement("div");
      overlay.className = "dc-modal-backdrop";
      overlay.innerHTML = `<div class="dc-modal-card dc-modal-sheet-pad">
        <div class="dc-modal-drag is-dark"></div>
        <button type="button" class="dc-modal-close is-light" aria-label="Close">${icon("close")}</button>
        <h3 style="margin:0 0 14px;font-size:17px;font-weight:800;color:#00471D;">${esc(title)}</h3>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${items.map((it) => `
            <a href="${esc(it.url || "#")}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border:1px solid #E2E8F0;border-radius:16px;text-decoration:none;color:#00471D;background:#FAFAF9;">
              <div style="display:flex;align-items:center;gap:12px;">
                <span style="width:38px;height:38px;border-radius:11px;background:${icoBg};color:${icoCol};border:1px solid ${icoBorder};display:flex;align-items:center;justify-content:center;flex-shrink:0;">${icon(plat)}</span>
                <div>
                  <b style="display:block;font-size:14px;">${esc(it.label)}</b>
                  ${it.subtitle ? `<span style="font-size:12px;color:#475569;">${esc(it.subtitle)}</span>` : ""}
                </div>
              </div>
              <span style="color:#64748B;">${icon("arrowRight")}</span>
            </a>`).join("")}
        </div>
      </div>`;
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target.closest(".dc-modal-close")) overlay.remove();
      });
      document.body.appendChild(overlay);
    }

    root.querySelectorAll("[data-open-soc-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const plat = btn.getAttribute("data-open-soc-group");
        const elId = btn.getAttribute("data-el-id");
        let items = [];
        (config.layout?.sections || []).forEach((s) => {
          (s.elements || []).forEach((el) => {
            if (el.id === elId && el.content?.socialLinks) {
              items = el.content.socialLinks.filter((x) => (x.platform || "website") === plat);
            }
          });
        });
        if (!items.length) return;
        openLinksModal(plat === "website" ? "Official Websites" : "Instagram Profiles", plat, items);
      });
    });

    root.querySelectorAll("[data-open-btn-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const elId = btn.getAttribute("data-open-btn-modal");
        let foundEl = null;
        (config.layout?.sections || []).forEach((s) => {
          (s.elements || []).forEach((el) => {
            if (el.id === elId) foundEl = el;
          });
        });
        if (!foundEl || !foundEl.content?.modalItems) return;
        openLinksModal(foundEl.content.modalTitle || "Official Websites", foundEl.content.icon || "globe", foundEl.content.modalItems);
      });
    });

    root.querySelectorAll("[data-open-catalog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.getAttribute("data-open-catalog");
        const elId = btn.getAttribute("data-el-id");
        let foundItem = null;
        (config.layout?.sections || []).forEach((s) => {
          (s.elements || []).forEach((el) => {
            if (el.id === elId && el.content?.items) {
              foundItem = el.content.items.find((i) => i.id === catId);
            }
          });
        });
        if (foundItem) openCatalogModal(foundItem, options.baseUrl || "");
      });
    });

    if (options.onTrack) {
      root.querySelectorAll("[data-track-el]").forEach((el) => {
        el.addEventListener("click", () => {
          options.onTrack({
            event_type: el.getAttribute("data-track-type") || "element_click",
            element_id: el.getAttribute("data-track-el"),
            element_label: el.getAttribute("data-track-label") || "",
          });
        });
      });
    }

    root.querySelectorAll("[data-copy-text]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const txt = btn.getAttribute("data-copy-text") || "";
        if (!txt || !navigator.clipboard) return;
        navigator.clipboard.writeText(txt).then(() => {
          const orig = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => { btn.textContent = orig; }, 1600);
        });
      });
    });

    root.querySelectorAll("form[data-card-form]").forEach((form) => {
      const formId = form.getAttribute("data-card-form") || "main_enquiry";
      const formTitle = form.getAttribute("data-form-title") || "Enquiry Form";
      const interacted = new Set();

      if (options.onFormActivity) {
        form.querySelectorAll("input, select, textarea").forEach((inp) => {
          inp.addEventListener("input", () => {
            interacted.add(inp.name);
            options.onFormActivity({
              form_id: formId,
              form_name: formTitle,
              fields_interacted: Array.from(interacted),
              status: "started",
            });
          });
        });
      }

      let recipients = [];
      try {
        recipients = JSON.parse(form.getAttribute("data-recipients") || "[]");
      } catch (err) {
        recipients = [];
      }
      const getActiveRecipient = () => recipients[state.formExecIdx || 0] || recipients[0] || {};

      form.querySelectorAll("[data-form-exec]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.formExecIdx = Number(btn.getAttribute("data-form-exec") || 0);
          form.querySelectorAll("[data-form-exec]").forEach((b, idx) => b.classList.toggle("on", idx === state.formExecIdx));
        });
      });

      const buildEnquiryText = () => {
        const fd = new FormData(form);
        const rec = getActiveRecipient();
        const parts = [
          rec.name ? `To: ${rec.name}` : "",
          fd.get("name") ? `Name: ${fd.get("name")}` : "",
          fd.get("phone") ? `Phone: ${fd.get("phone")}` : "",
          fd.get("email") ? `Email: ${fd.get("email")}` : "",
          fd.get("interested_in") ? `Interested in: ${fd.get("interested_in")}` : "",
          fd.get("message") ? `Message: ${fd.get("message")}` : "",
        ].filter(Boolean);
        return parts.join("\n") || "Hello, I would like to enquire about your products.";
      };

      const waBtn = form.querySelector("[data-form-wa]");
      if (waBtn) {
        waBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const rec = getActiveRecipient();
          const tel = String(rec.tel || "").replace(/[^0-9]/g, "");
          if (!tel) return;
          window.open(`https://wa.me/${tel}?text=${encodeURIComponent(buildEnquiryText())}`, "_blank", "noopener");
        });
      }

      const mailBtn = form.querySelector("[data-form-mail]");
      if (mailBtn) {
        mailBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const rec = getActiveRecipient();
          const email = rec.email || "";
          if (!email) return;
          window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Product Enquiry")}&body=${encodeURIComponent(buildEnquiryText())}`;
        });
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (options.isEditor) return;
        const fd = new FormData(form);
        const payload = Object.fromEntries(fd.entries());
        const statusBox = form.querySelector(".dc-form-status");
        if (options.onFormSubmit) {
          const ok = await options.onFormSubmit({ form_id: formId, ...payload });
          if (statusBox) {
            statusBox.style.display = "block";
            statusBox.style.color = ok ? "#16A34A" : "#EF4444";
            statusBox.textContent = ok ? (form.getAttribute("data-success") || "Submitted!") : "Please fill required fields.";
          }
          if (ok) form.reset();
        }
      });
    });

    if (options.isEditor && options.onSelect) {
      root.querySelectorAll("[data-el-id]").forEach((node) => {
        node.addEventListener("click", (e) => {
          e.stopPropagation();
          options.onSelect("element", node.getAttribute("data-el-id"));
        });
      });
      root.querySelectorAll("[data-sec-id]").forEach((node) => {
        node.addEventListener("click", (e) => {
          if (e.target.closest("[data-el-id]")) return;
          e.stopPropagation();
          options.onSelect("section", node.getAttribute("data-sec-id"));
        });
      });
    }
  }

  function openCatalogModal(item, baseUrl) {
    const overlay = document.createElement("div");
    overlay.className = "dc-modal-backdrop";
    overlay.innerHTML = `<div class="dc-modal-card">
      <div class="dc-modal-drag"></div>
      <button type="button" class="dc-modal-close" aria-label="Close">${icon("close")}</button>
      <img src="${esc(resolveAsset(baseUrl, item.coverImg))}" alt="${esc(item.name)}" style="width:100%;height:230px;object-fit:cover;display:block;border-radius:26px 26px 0 0;">
      <div class="dc-modal-sheet-pad">
        <span style="display:inline-block;padding:4px 11px;border-radius:999px;background:#EAF5EB;color:#00471D;font-size:10px;font-weight:800;letter-spacing:.06em;margin-bottom:8px;">${esc(item.badge || "")}</span>
        <h3 style="margin:0 0 6px;font-size:21px;font-weight:800;color:#00471D;">${esc(item.name)}</h3>
        <p style="font-size:13px;color:#1E5C33;line-height:1.5;margin:0;">${esc(item.desc)}</p>
        <div class="dc-modal-specs">
          <div><span>PAGES &bull; SIZE</span><b>${esc(item.pagesSpec || "-")}</b></div>
          <div><span>STANDARDS</span><b>${esc(item.standardsSpec || "-")}</b></div>
          <div><span>EXPORT SUPPLY</span><b>${esc(item.exportSpec || "-")}</b></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          ${item.pdfUrl ? `<a class="dc-btn dc-btn-primary" style="background:#D5EB89;color:#00471D;" href="${esc(resolveAsset(baseUrl, item.pdfUrl))}" download>${icon("download")} Download Brochure (PDF)</a>` : ""}
          ${item.pdfUrl ? `<a class="dc-btn dc-btn-ghost" href="${esc(resolveAsset(baseUrl, item.pdfUrl))}" target="_blank" rel="noopener">${icon("globe")} View Online (PDF)</a>` : ""}
          ${item.whatsappHref ? `<a class="dc-btn dc-btn-wa" href="${esc(item.whatsappHref)}" target="_blank" rel="noopener">${icon("wa")} Inquire on WhatsApp &#8599;</a>` : ""}
        </div>
      </div>
    </div>`;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.closest(".dc-modal-close")) overlay.remove();
    });
    document.body.appendChild(overlay);
  }

  window.CardRenderer = {
    render,
    icon,
    componentRegistry,
  };
})(window);
