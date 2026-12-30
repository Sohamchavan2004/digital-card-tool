(function (window) {
  "use strict";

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

  const ICONS = {
    home: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    projects: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    services: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    studio: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    contact: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    arrowUpRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="8 7 17 7 17 16"/></svg>',
    pin: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    wa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    ig: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>',
    li: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    yt: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  };

  function renderReferenceTemplate(root, config, options) {
    const key = config.templateKey || (config.template && config.template.key) || "candid";
    const isCubit = key === "cubit";
    const baseUrl = options.baseUrl || "";
    const state = options.state || { activeView: "home", filter: "all", openSvc: 0 };
    if (!state.activeView) state.activeView = "home";
    if (!state.filter) state.filter = "all";
    if (typeof state.openSvc !== "number") state.openSvc = 0;

    const th = config.theme || {};
    const prof = config.profile || {};
    const btns = config.buttons || {};
    const stats = Array.isArray(config.stats) ? config.stats : [];
    const services = Array.isArray(config.services) ? config.services : [];
    const projects = Array.isArray(config.projects) ? config.projects : [];
    const about = config.about || {};
    const testimonials = Array.isArray(config.testimonials) ? config.testimonials : [];
    const contact = config.contact || {};
    const social = config.social || {};
    const form = config.form || {};
    const imgs = config.images || {};
    const pdfs = config.pdfs || {};
    const vis = config.visibility || {};
    const show = (k) => vis[k] !== false;

    const waDigits = String(contact.whatsapp || contact.phone || "").replace(/\D/g, "");
    const waHref = waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(contact.whatsappMessage || "Hello!")}` : "#";
    const pdfPath = pdfs.brochure || pdfs.portfolio || "";
    const pdfUrl = pdfPath ? resolveAsset(baseUrl, pdfPath) : "";

    function draw() {
      const v = state.activeView;
      const rootCls = `dc-tpl-shell ${isCubit ? "dc-tpl-cubit" : "dc-tpl-candid"}`;
      const styleVars = [
        th.primaryColor ? `--tpl-primary:${th.primaryColor}` : "",
        th.secondaryColor ? `--tpl-secondary:${th.secondaryColor}` : "",
        th.backgroundColor ? `--tpl-bg:${th.backgroundColor}` : "",
        th.surfaceColor ? `--tpl-surface:${th.surfaceColor}` : "",
        th.textColor ? `--tpl-text:${th.textColor}` : "",
        th.buttonTextColor ? `--tpl-btn-text:${th.buttonTextColor}` : "",
      ].filter(Boolean).join(";");

      const socialItems = [
        social.instagram ? { href: social.instagram, icon: ICONS.ig, label: "Instagram" } : null,
        waDigits ? { href: waHref, icon: ICONS.wa, label: "WhatsApp" } : null,
        contact.email ? { href: `mailto:${contact.email}`, icon: ICONS.mail, label: "Email" } : null,
        contact.website ? { href: contact.website, icon: ICONS.globe, label: "Website" } : null,
        contact.phone ? { href: `tel:${contact.phone}`, icon: ICONS.phone, label: "Call" } : null,
        social.linkedin ? { href: social.linkedin, icon: ICONS.li, label: "LinkedIn" } : null,
        social.youtube ? { href: social.youtube, icon: ICONS.yt, label: "YouTube" } : null,
      ].filter(Boolean);

      let stageHtml = "";
      if (v === "home") {
        const logoSrc = imgs.logo ? resolveAsset(baseUrl, imgs.logo) : "";
        const bentoHtml = isCubit ? `
          <nav class="tpl-bento-grid">
            ${show("projects") ? `<button type="button" class="tpl-bento-tile" data-tpl-go="projects">
              ${imgs.bentoProjects ? `<img class="tpl-bento-bg" src="${esc(resolveAsset(baseUrl, imgs.bentoProjects))}" alt="">` : ""}
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-kicker">Portfolio</span><span class="tpl-bento-title">Selected Projects</span></span>
            </button>` : ""}
            ${show("services") ? `<button type="button" class="tpl-bento-tile" data-tpl-go="services">
              ${imgs.bentoServices ? `<img class="tpl-bento-bg" src="${esc(resolveAsset(baseUrl, imgs.bentoServices))}" alt="">` : ""}
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-kicker">What we do</span><span class="tpl-bento-title">Services</span></span>
            </button>` : ""}
            ${show("about") ? `<button type="button" class="tpl-bento-tile" data-tpl-go="about">
              ${imgs.bentoStudio ? `<img class="tpl-bento-bg" src="${esc(resolveAsset(baseUrl, imgs.bentoStudio))}" alt="">` : ""}
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-kicker">Our story</span><span class="tpl-bento-title">The Studio</span></span>
            </button>` : ""}
            ${show("contact") ? `<button type="button" class="tpl-bento-tile is-cta" data-tpl-go="contact">
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-kicker">Free estimate</span><span class="tpl-bento-title">Book Consultation</span></span>
            </button>` : ""}
          </nav>` : `
          <nav class="tpl-bento-grid">
            ${show("projects") ? `<button type="button" class="tpl-bento-tile" data-tpl-go="projects">
              ${imgs.bentoTools ? `<img class="tpl-bento-bg" src="${esc(resolveAsset(baseUrl, imgs.bentoTools))}" alt="">` : ""}
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-title">Tools</span></span>
            </button>` : ""}
            ${show("services") ? `<button type="button" class="tpl-bento-tile" data-tpl-go="services">
              ${imgs.bentoServices ? `<img class="tpl-bento-bg" src="${esc(resolveAsset(baseUrl, imgs.bentoServices))}" alt="">` : ""}
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-title">Services</span></span>
            </button>` : ""}
            ${show("about") ? `<button type="button" class="tpl-bento-tile" data-tpl-go="about">
              ${imgs.aboutHero ? `<img class="tpl-bento-bg" src="${esc(resolveAsset(baseUrl, imgs.aboutHero))}" alt="">` : ""}
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-title">Why Candid</span></span>
            </button>` : ""}
            ${show("contact") ? `<button type="button" class="tpl-bento-tile is-cta" data-tpl-go="contact">
              <span class="tpl-bento-arrow">${ICONS.arrowUpRight}</span>
              <span class="tpl-bento-text"><span class="tpl-bento-title">Get Started</span></span>
            </button>` : ""}
          </nav>`;

        stageHtml = `
          <div class="tpl-hero">
            ${show("logo") && logoSrc ? `<div class="tpl-avatar-ring" data-edit-zone="logo"><img src="${esc(logoSrc)}" alt="${esc(prof.name || "Logo")}"></div>` : ""}
            <div data-edit-zone="profile">
              <h1 class="tpl-h1">${esc(prof.name || "Brand Name")}</h1>
              ${prof.designation ? `<p class="tpl-eyebrow">${esc(prof.designation)}</p>` : ""}
              ${prof.tagline ? `<p class="tpl-manifesto">${esc(prof.tagline)}</p>` : ""}
              ${prof.location ? `<p class="tpl-loc">${ICONS.pin}<span>${esc(prof.location)}</span></p>` : ""}
            </div>
            ${show("social") && socialItems.length ? `<div class="tpl-social-row" data-edit-zone="social">${socialItems.map((s) => `<a class="tpl-soc-btn" href="${esc(s.href)}" target="_blank" rel="noopener" title="${esc(s.label)}">${s.icon}</a>`).join("")}</div>` : ""}
            ${show("buttons") ? `
              <div class="tpl-action-row" data-edit-zone="buttons">
                <a class="tpl-btn tpl-btn-primary" href="${esc(waHref)}" target="_blank" rel="noopener">${esc(btns.saveContactLabel || "Save Contact")}</a>
                ${isCubit && btns.appointmentUrl
                  ? `<a class="tpl-btn tpl-btn-ghost" href="${esc(btns.appointmentUrl)}" target="_blank" rel="noopener">${esc(btns.secondaryLabel || "Book Visit")}</a>`
                  : `<button type="button" class="tpl-btn tpl-btn-ghost" data-tpl-go="contact">${esc(btns.secondaryLabel || "Get Started")}</button>`}
              </div>` : ""}
          </div>
          ${show("stats") && stats.length ? `<div class="tpl-stats" data-edit-zone="stats">${stats.map((st) => `<div><b>${esc(st.value || st.val || "")}</b><span>${esc(st.label || st.lbl || "")}</span></div>`).join("")}</div>` : ""}
          ${bentoHtml}`;
      } else if (v === "projects") {
        const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
        const filtered = state.filter === "all" ? projects : projects.filter((p) => p.category === state.filter);
        const countStr = isCubit
          ? `01 / ${String(filtered.length).padStart(2, "0")}`
          : String(filtered.length);
        stageHtml = `
          <div class="tpl-view-head">
            <div>
              <p class="tpl-eyebrow" style="margin-bottom:2px;">${isCubit ? "Portfolio" : "Our tools"}</p>
              <h2 class="tpl-view-title">${isCubit ? "Selected Projects" : "Built to run your business"}</h2>
            </div>
            <span class="tpl-count-chip">${esc(countStr)}</span>
          </div>
          ${cats.length ? `
            <div class="tpl-filter-row">
              <button type="button" class="tpl-filter-tag ${state.filter === "all" ? "active" : ""}" data-tpl-filter="all">All</button>
              ${cats.map((c) => `<button type="button" class="tpl-filter-tag ${state.filter === c ? "active" : ""}" data-tpl-filter="${esc(c)}">${esc(isCubit ? c : c.toUpperCase())}</button>`).join("")}
            </div>` : ""}
          ${isCubit ? `
            <div class="tpl-proj-carousel">
              ${filtered.map((p) => `
                <article class="tpl-proj-slide">
                  ${p.image ? `<img src="${esc(resolveAsset(baseUrl, p.image))}" alt="${esc(p.title)}">` : ""}
                  ${p.tag ? `<span class="tpl-proj-badge">${esc(p.tag)}</span>` : ""}
                  <div class="tpl-proj-overlay">
                    <h3>${esc(p.title)}</h3>
                    <div class="tpl-proj-meta">
                      <span>${esc(p.location || "")}</span>
                      <span>${esc(p.year || "")}</span>
                    </div>
                    <button type="button" class="tpl-proj-link" data-tpl-go="contact">View project &rarr;</button>
                  </div>
                </article>`).join("") || `<p style="color:var(--tpl-muted);font-size:13px;">No projects in this category.</p>`}
            </div>` : `
            ${filtered.map((p) => `
              <div class="tpl-item-card">
                ${p.image ? `<img src="${esc(resolveAsset(baseUrl, p.image))}" alt="${esc(p.title)}">` : ""}
                <div class="tpl-item-body">
                  <h4>${esc(p.title)}</h4>
                  <p>${esc([p.location, p.tag].filter(Boolean).join(" · "))}</p>
                </div>
              </div>`).join("") || `<p style="color:var(--tpl-muted);font-size:13px;">No items in this category.</p>`}`}`;
      } else if (v === "services") {
        stageHtml = `
          <div class="tpl-view-head">
            <div>
              <p class="tpl-eyebrow" style="margin-bottom:2px;">${isCubit ? "What we do" : "How we help"}</p>
              <h2 class="tpl-view-title">${isCubit ? "Services & Expertise" : "Our services"}</h2>
            </div>
            <span class="tpl-count-chip">${isCubit ? "Turnkey" : services.length}</span>
          </div>
          ${isCubit ? `
            <div class="tpl-svc-accordion">
              ${services.map((sv, idx) => {
                const isOpen = state.openSvc === idx;
                const toggleIcon = isOpen
                  ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
                  : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
                return `
                  <div class="tpl-svc-row ${isOpen ? "is-open" : ""}">
                    <button type="button" class="tpl-svc-head" data-svc-toggle="${idx}">
                      <span class="tpl-svc-head-left">
                        <span class="tpl-svc-num">${esc(sv.num || String(idx + 1).padStart(2, "0"))}</span>
                        <span>
                          <span class="tpl-svc-title">${esc(sv.title)}</span>
                          ${sv.shortDesc ? `<span class="tpl-svc-sub">${esc(sv.shortDesc)}</span>` : ""}
                        </span>
                      </span>
                      <span class="tpl-svc-toggle">${toggleIcon}</span>
                    </button>
                    ${isOpen ? `
                      <div class="tpl-svc-body">
                        ${sv.image ? `<img src="${esc(resolveAsset(baseUrl, sv.image))}" alt="${esc(sv.title)}">` : `<div></div>`}
                        <div>
                          <p>${esc(sv.desc || sv.shortDesc || "")}</p>
                          <div class="tpl-svc-foot">
                            <span class="tpl-svc-price">${esc(sv.price || "")}</span>
                            <button type="button" class="tpl-svc-enquire" data-tpl-go="contact">Enquire ${ICONS.arrowUpRight}</button>
                          </div>
                        </div>
                      </div>` : ""}
                  </div>`;
              }).join("")}
            </div>` : `
            ${services.map((sv) => `
              <div class="tpl-item-card">
                ${sv.image ? `<img src="${esc(resolveAsset(baseUrl, sv.image))}" alt="${esc(sv.title)}">` : ""}
                <div class="tpl-item-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                    <h4 style="margin:0;">${esc(sv.title)}</h4>
                    ${sv.price ? `<span class="tpl-count-chip">${esc(sv.price)}</span>` : ""}
                  </div>
                  <p>${esc(sv.desc || sv.shortDesc || "")}</p>
                </div>
              </div>`).join("")}`}
          ${show("pdfs") && pdfUrl ? `
            <div class="tpl-pdf-card" data-edit-zone="pdf">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                ${ICONS.file}
                <div style="min-width:0;"><strong style="font-size:13px;display:block;">${isCubit ? "Architecture Portfolio PDF" : "Product Brochure PDF"}</strong><span style="font-size:11px;color:var(--tpl-muted);">Download document</span></div>
              </div>
              <a class="tpl-btn tpl-btn-primary" style="padding:7px 12px;font-size:12px;" href="${esc(pdfUrl)}" target="_blank" rel="noopener">${ICONS.download}<span>Open PDF</span></a>
            </div>` : ""}`;
      } else if (v === "about") {
        const quoteImg = imgs.quoteBg || imgs.aboutHero || "";
        const proc = Array.isArray(about.process) ? about.process : [];
        const facts = about.facts || {};
        stageHtml = `
          <div class="tpl-view-head">
            <div>
              <p class="tpl-eyebrow" style="margin-bottom:2px;">${esc(about.eyebrow || (isCubit ? "Our story" : "Why Candid"))}</p>
              <h2 class="tpl-view-title">${esc(about.title || (isCubit ? "Studio Philosophy" : "Works while you don’t"))}</h2>
            </div>
          </div>
          <figure class="tpl-quote-card" data-edit-zone="about">
            ${quoteImg ? `<img src="${esc(resolveAsset(baseUrl, quoteImg))}" alt="">` : ""}
            <blockquote class="tpl-quote-text">${esc(about.quote || "")}</blockquote>
            <figcaption class="tpl-quote-attr">${esc(about.attribution || prof.name || "")}</figcaption>
          </figure>
          ${about.bio ? `<p data-edit-zone="about" style="font-size:12.5px;line-height:1.5;color:var(--tpl-muted);margin:0 0 12px;">${esc(about.bio)}</p>` : ""}
          ${proc.length ? `<ol class="tpl-process">${proc.map((st, idx) => `<li><strong>0${idx + 1} · ${esc(st.title)}</strong><span>${esc(st.caption)}</span></li>`).join("")}</ol>` : ""}
          ${Object.values(facts).some(Boolean) ? `<ul class="tpl-facts">${Object.values(facts).filter(Boolean).map((ft) => `<li>${esc(ft)}</li>`).join("")}</ul>` : ""}
          ${show("testimonials") && testimonials.length ? `
            <div style="margin-top:8px;">
              <p class="tpl-eyebrow">Client Stories</p>
              ${testimonials.map((tm) => `
                <div class="tpl-item-card" style="padding:12px;">
                  <p style="margin:0 0 6px;font-size:12.5px;line-height:1.45;color:var(--tpl-text);">"${esc(tm.quote)}"</p>
                  <span style="font-size:11px;color:var(--tpl-muted);"><strong>${esc(tm.author)}</strong>${tm.role ? ` · ${esc(tm.role)}` : ""}</span>
                </div>`).join("")}
            </div>` : ""}`;
      } else {
        const interests = Array.isArray(form.interests) ? form.interests : [];
        stageHtml = `
          <div class="tpl-view-head">
            <div>
              <p class="tpl-eyebrow" style="margin-bottom:2px;">Get in touch</p>
              <h2 class="tpl-view-title">${isCubit ? "Let’s talk about your space" : "Ready to grow?"}</h2>
            </div>
          </div>
          ${show("contact") ? `
            <div class="tpl-contact-tiles" data-edit-zone="contact">
              <a class="tpl-contact-tile" href="${esc(waHref)}" target="_blank" rel="noopener">${ICONS.wa}<span>WhatsApp</span></a>
              <a class="tpl-contact-tile" href="${esc(contact.phone ? "tel:" + contact.phone : "#")}">${ICONS.phone}<span>Call</span></a>
              <a class="tpl-contact-tile" href="${esc(contact.email ? "mailto:" + contact.email : "#")}">${ICONS.mail}<span>Email</span></a>
            </div>
            ${(contact.address || contact.hours || contact.mapsUrl) ? `
              <div class="tpl-item-card" data-edit-zone="contact" style="padding:12px;margin-bottom:12px;">
                ${contact.address ? `<p style="margin:0 0 4px;font-size:12px;color:var(--tpl-text);">${esc(contact.address)}</p>` : ""}
                ${contact.hours ? `<p style="margin:0 0 6px;font-size:11.5px;color:var(--tpl-muted);">${esc(contact.hours)}</p>` : ""}
                ${contact.mapsUrl ? `<a class="tpl-btn tpl-btn-ghost" style="padding:6px 10px;font-size:11.5px;" href="${esc(contact.mapsUrl)}" target="_blank" rel="noopener">${ICONS.pin}<span>Open in Maps</span></a>` : ""}
              </div>` : ""}` : ""}
          ${show("enquiryForm") ? `
            <form class="tpl-form" id="tpl-enquiry-form" data-edit-zone="form">
              <strong style="font-size:14px;">${esc(form.title || "Send us a message")}</strong>
              ${form.subtitle ? `<span style="font-size:12px;color:var(--tpl-muted);">${esc(form.subtitle)}</span>` : ""}
              <input name="name" required placeholder="Your Name *">
              <input name="phone" required placeholder="Phone / WhatsApp *">
              <input name="email" type="email" placeholder="Email Address">
              ${interests.length ? `<select name="interested_in">${interests.map((i) => `<option>${esc(i)}</option>`).join("")}</select>` : ""}
              <textarea name="message" rows="2" placeholder="Your message..."></textarea>
              <button type="submit" class="tpl-btn tpl-btn-primary">${esc(form.submitText || "Send Enquiry")}</button>
              <div id="tpl-form-msg" style="font-size:12px;color:var(--tpl-primary);display:none;"></div>
            </form>` : ""}`;
      }

      const dockItems = [
        { id: "home", label: "Home", icon: ICONS.home, show: true },
        { id: "projects", label: isCubit ? "Projects" : "Tools", icon: ICONS.projects, show: show("projects") },
        { id: "services", label: "Services", icon: ICONS.services, show: show("services") },
        { id: "about", label: isCubit ? "Studio" : "Why Us", icon: ICONS.studio, show: show("about") },
        { id: "contact", label: "Contact", icon: ICONS.contact, show: show("contact") || show("enquiryForm") },
      ].filter((d) => d.show);

      root.innerHTML = `
        <div class="${rootCls}" style="${esc(styleVars)}">
          <div class="dc-tpl-card">
            ${isCubit ? `
              <header class="tpl-topbar">
                <span class="tpl-handle">${esc(prof.handle || "@cubithomes")}</span>
                <span class="tpl-live-chip"><span class="tpl-live-dot"></span><span>Open</span></span>
              </header>` : ""}
            <main class="tpl-stage">${stageHtml}</main>
            <nav class="tpl-dock" style="grid-template-columns:repeat(${dockItems.length},1fr);">
              ${dockItems.map((d) => `
                <button type="button" class="tpl-dock-btn ${v === d.id ? "on" : ""}" data-tpl-go="${d.id}">
                  ${d.icon}
                  <span>${esc(d.label)}</span>
                </button>`).join("")}
            </nav>
          </div>
        </div>`;

      root.querySelectorAll("[data-tpl-go]").forEach((b) => b.addEventListener("click", () => {
        state.activeView = b.getAttribute("data-tpl-go");
        draw();
      }));
      root.querySelectorAll("[data-tpl-filter]").forEach((b) => b.addEventListener("click", () => {
        state.filter = b.getAttribute("data-tpl-filter");
        draw();
      }));
      root.querySelectorAll("[data-svc-toggle]").forEach((b) => b.addEventListener("click", () => {
        const idx = Number(b.getAttribute("data-svc-toggle"));
        state.openSvc = state.openSvc === idx ? -1 : idx;
        draw();
      }));

      const fEl = root.querySelector("#tpl-enquiry-form");
      if (fEl) {
        fEl.addEventListener("submit", async (e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(fEl).entries());
          if (typeof options.onFormSubmit === "function") {
            const ok = await options.onFormSubmit({ form_id: "card_enquiry", ...data });
            if (ok) {
              const msg = fEl.querySelector("#tpl-form-msg");
              if (msg) {
                msg.textContent = form.successMessage || "Thank you! Your enquiry has been sent.";
                msg.style.display = "block";
              }
              fEl.reset();
            }
          }
        });
      }
    }

    draw();
  }

  window.TemplateRenderer = { renderReferenceTemplate };
})(window);
