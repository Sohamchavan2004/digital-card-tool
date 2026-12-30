/**
 * Universal Digital Card - public card controller
 * Renders content from the store, swaps views in place (no long scroll),
 * applies the admin section switchboard, and handles leads, sharing, vCard and tracking.
 */

document.addEventListener("DOMContentLoaded", () => {
  const store = window.CubitContentStore;
  const analytics = window.CubitAnalytics;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  const $ = (id) => document.getElementById(id);

  const shell = $("app-card-wrapper");
  const dock = $("mobile-bottom-dock");
  const dockIndicator = dock?.querySelector(".dock-indicator");
  const dockItems = [...document.querySelectorAll(".dock-nav-item")];
  const projectsContainer = $("phone-projects-container");
  const projectsCounter = $("projects-counter");
  const servicesContainer = $("services-screen-stack");
  const hoursContainer = $("hours-list-container");
  const testimonialsContainer = $("testimonials-container");
  const filterPills = [...document.querySelectorAll(".filter-tag")];
  const inspectorModal = $("project-inspector-modal");
  const qrShareModal = $("qr-share-modal");
  const feedbackToast = $("feedback-toast");
  const toastText = $("toast-text");
  const publicLeadForm = $("public-lead-form");

  let toastTimer = null;
  function showToast(message) {
    if (!feedbackToast) return;
    toastText.textContent = message;
    feedbackToast.classList.add("active");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(
      () => feedbackToast.classList.remove("active"),
      3200,
    );
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value).replace(
      /[&<>'"]/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[ch],
    );
  }

  /** Only allow http(s)/relative image paths from content, never javascript: or data: */
  function safeImage(src, fallback) {
    const value = String(src || "").trim();
    return /^(https?:\/\/|photos\/|\/)/i.test(value) ? value : fallback;
  }

  // ==========================================================================
  // VIEW ROUTER
  // ==========================================================================
  const VIEW_ORDER = ["home", "projects", "services", "studio", "contact"];
  const VIEW_ALIASES = {
    about: "studio",
    "sec-about": "studio",
    "sec-projects": "projects",
    "sec-services": "services",
    "sec-lead-form": "contact",
    "sec-header": "home",
  };
  const views = {};
  VIEW_ORDER.forEach((name) => {
    views[name] = document.querySelector(`.view[data-view="${name}"]`);
  });
  const availableViews = new Set(VIEW_ORDER);
  let currentView = "home";

  function resolveView(name) {
    const key = VIEW_ALIASES[name] || name;
    return views[key] && availableViews.has(key) ? key : "home";
  }

  /** Numbers each visible [data-reveal] child so the CSS can stagger it */
  function indexReveals(view) {
    let i = 0;
    view.querySelectorAll("[data-reveal]").forEach((el) => {
      if (el.offsetParent !== null || el === view)
        el.style.setProperty("--i", i++);
    });
  }

  function moveDockIndicator() {
    const active = dockItems.find(
      (item) => item.classList.contains("active") && item.offsetParent,
    );
    if (!dockIndicator) return;
    if (!active) {
      dockIndicator.style.width = "0";
      return;
    }
    dockIndicator.style.width = `${active.offsetWidth}px`;
    dockIndicator.style.transform = `translateX(${active.offsetLeft}px)`;
  }

  function showView(name, { updateHash = true, force = false } = {}) {
    const next = resolveView(name);
    const nextEl = views[next];
    const prevEl = views[currentView];

    dockItems.forEach((item) => {
      const isActive = item.dataset.view === next;
      item.classList.toggle("active", isActive);
      if (isActive) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    moveDockIndicator();

    if (updateHash && next !== currentView) {
      // One history entry when leaving home, so the phone's back button returns to the card
      const url =
        next === "home" ? location.pathname + location.search : `#${next}`;
      if (currentView === "home") history.pushState({ view: next }, "", url);
      else
        history.replaceState(next === "home" ? null : { view: next }, "", url);
    }

    if (next === currentView && !nextEl.hidden && !force) return;

    const direction =
      VIEW_ORDER.indexOf(next) >= VIEW_ORDER.indexOf(currentView) ? 1 : -1;
    shell.style.setProperty("--view-shift", `${18 * direction}px`);

    if (prevEl && prevEl !== nextEl) {
      prevEl.classList.remove("is-entering", "is-active");
      prevEl.classList.add("is-leaving");
      prevEl.setAttribute("inert", "");
      setTimeout(
        () => {
          prevEl.classList.remove("is-leaving");
          if (!prevEl.classList.contains("is-active")) prevEl.hidden = true;
        },
        prefersReducedMotion.matches ? 0 : 160,
      );
    }

    nextEl.hidden = false;
    nextEl.removeAttribute("inert");
    nextEl.scrollTop = 0;
    nextEl.classList.remove("is-entering");
    indexReveals(nextEl);
    void nextEl.offsetWidth; // restart the entrance animation
    nextEl.classList.add("is-active", "is-entering");
    currentView = next;

    if (next === "home") runCountUps();
    if (next === "projects") updateProjectCounter();
    if (next === "studio") requestAnimationFrame(updateReviewToggles);
    requestAnimationFrame(() => updateScrollHint(nextEl));
  }

  dockItems.forEach((item) =>
    item.addEventListener("click", () => showView(item.dataset.view)),
  );

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-go-screen]");
    if (!trigger) return;
    e.preventDefault();
    const service = trigger.getAttribute("data-prefill-service");
    if (service) prefillService(service);
    showView(trigger.getAttribute("data-go-screen"));
  });

  function updateScrollHint(view) {
    if (!view) return;
    view.classList.toggle(
      "has-more",
      view.scrollTop + view.clientHeight < view.scrollHeight - 4,
    );
  }

  Object.values(views).forEach((view) =>
    view?.addEventListener("scroll", () => updateScrollHint(view), {
      passive: true,
    }),
  );

  window.addEventListener("resize", () => {
    moveDockIndicator();
    updateScrollHint(views[currentView]);
  });

  // ==========================================================================
  // MOTION HELPERS: split headline, count-up stats, bento spotlight
  // ==========================================================================
  function splitWords(el, text) {
    el.textContent = "";
    el.setAttribute("aria-label", text);
    text.split(/(\s+)/).forEach((part, index) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(" "));
        return;
      }
      const span = document.createElement("span");
      span.className = "split-word";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--w", Math.floor(index / 2));
      span.textContent = part;
      el.appendChild(span);
    });
  }

  function runCountUps() {
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const target = Number(el.dataset.countTo);
      const decimals = Number(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || "";
      const format = (n) => n.toFixed(decimals) + suffix;
      if (prefersReducedMotion.matches || !Number.isFinite(target)) {
        el.textContent = format(target || 0);
        return;
      }
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = format(target * eased);
        if (t < 1) requestAnimationFrame(tick);
      };
      el.textContent = format(0);
      requestAnimationFrame(tick);
    });
  }

  document.addEventListener("pointermove", (e) => {
    const tile = e.target.closest?.(".bento-tile");
    if (!tile || e.pointerType !== "mouse") return;
    const rect = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    tile.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });

  // ==========================================================================
  // "OPEN TODAY" STATUS FROM SAVED HOURS
  // Matches today against rows like "Saturday" or ranges like "Monday â€“ Friday".
  // ==========================================================================
  const WEEKDAYS = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  function hoursRowCoversDay(dayLabel, todayIndex) {
    const found = WEEKDAYS.map((d, i) => ({
      i,
      pos: dayLabel.toLowerCase().indexOf(d),
    }))
      .filter((d) => d.pos !== -1)
      .sort((a, b) => a.pos - b.pos);
    if (found.length === 0) return false;
    if (found.length === 2 && /[-â€“â€”]|\bto\b/i.test(dayLabel)) {
      const [start, end] = [found[0].i, found[1].i];
      return start <= end
        ? todayIndex >= start && todayIndex <= end
        : todayIndex >= start || todayIndex <= end;
    }
    return found.some((d) => d.i === todayIndex);
  }

  function renderOpenStatus(hours, hoursEnabled) {
    const badge = $("badge-open-status");
    const label = $("badge-open-status-text");
    if (!badge || !label) return;
    const today = new Date().getDay();
    const row = (Array.isArray(hours) ? hours : []).find((h) =>
      hoursRowCoversDay(h.day || "", today),
    );
    if (!row || !hoursEnabled) {
      badge.hidden = true;
      return;
    }
    const closed = row.isClosed || /closed/i.test(row.hours || "");
    const byAppointment = /appointment/i.test(row.hours || "");
    label.textContent = closed
      ? "Closed"
      : byAppointment
        ? "By appointment"
        : "Open";
    badge.classList.toggle("is-closed", closed);
    badge.hidden = false;
  }

  // ==========================================================================
  // RENDER CONTENT & APPLY SECTION SWITCHBOARD
  // ==========================================================================
  function setLink(id, href, visible = true) {
    const el = $(id);
    if (!el) return;
    if (href) el.href = href;
    el.hidden = !visible || !href;
  }

  function applyContentAndSections() {
    if (!store) return;
    const content = store.getContent();
    const {
      profile = {},
      social = {},
      services = [],
      projects = [],
      hours = [],
      testimonials = [],
      theme = {},
    } = content;
    const sections = content.sections || {};
    const enabled = (key) => sections[key] !== false;

    // Theme (custom colour is set on <body> so it beats the preset value)
    if (theme.preset) document.body.setAttribute("data-theme", theme.preset);
    if (theme.customColor && /^#[0-9a-f]{6}$/i.test(theme.customColor)) {
      document.body.style.setProperty("--accent-warm", theme.customColor);
    } else {
      document.body.style.removeProperty("--accent-warm");
    }

    // Profile
    const heading = $("brand-name-heading");
    if (heading && profile.name) splitWords(heading, profile.name);
    if (profile.designation)
      $("studio-designation").textContent = profile.designation;
    if (profile.tagline) $("studio-tagline").textContent = profile.tagline;
    if (profile.location)
      $("profile-location-sub").textContent = profile.location;
    if (profile.logoUrl)
      $("profile-avatar-img").src = safeImage(
        profile.logoUrl,
        "photos/logo.png",
      );
    if (social.instagramHandle)
      { const handle = $("display-username"); if (handle) handle.textContent = social.instagramHandle; }
    renderStudio(profile);

    // Contact links
    const waNumber = (social.whatsapp || "").replace(/[^0-9]/g, "");
    const waUrl = waNumber
      ? `https://wa.me/${waNumber}?text=${encodeURIComponent(social.whatsappMessage || `Hi ${profile.name || ""}, I'd like to know more.`)}`
      : "";
    const telUrl = social.phone
      ? `tel:${social.phone.replace(/[^0-9+]/g, "")}`
      : "";
    const mailUrl = social.email
      ? `mailto:${social.email}?subject=${encodeURIComponent(`Inquiry for ${profile.name || "you"}`)}`
      : "";

    setLink("social-link-whatsapp", waUrl);
    setLink("contact-action-wa", waUrl);
    setLink("floating-wa-link", waUrl);
    setLink("social-link-phone", telUrl);
    setLink("contact-action-call", telUrl);
    setLink("social-link-email", mailUrl);
    setLink("contact-action-email", mailUrl);
    setLink("social-link-website", social.website);
    setLink("social-link-instagram", social.instagram);
    setLink("social-link-linkedin", social.linkedin);
    setLink("social-link-youtube", social.youtube);
    setLink("open-directions-btn", social.mapsUrl);
    { const start = $("hero-appointment-btn"); if (start) start.hidden = !enabled("appointment"); }

    // Section switchboard
    const sectionEls = {
      header: ["sec-header"],
      actions: ["sec-actions"],
      whatsapp_float: ["sec-whatsapp-float"],
      services: ["sec-services"],
      projects: ["sec-projects"],
      about: ["sec-about"],
      hours: ["sec-hours"],
      testimonials: ["sec-testimonials"],
      lead_form: ["sec-lead-form"],
      map: ["sec-map"],
      bottom_dock: ["mobile-bottom-dock"],
    };
    Object.entries(sectionEls).forEach(([key, ids]) => {
      ids.forEach((id) => {
        const el = $(id);
        if (el) el.hidden = !enabled(key);
      });
    });
    if (!waUrl) $("sec-whatsapp-float").hidden = true;
    shell.classList.toggle("no-dock", !enabled("bottom_dock"));

    // Which views have anything to show
    const viewHasContent = {
      home: true,
      projects: enabled("projects"),
      services: enabled("services"),
      studio: enabled("about") || enabled("testimonials"),
      contact: enabled("lead_form") || enabled("hours") || enabled("map"),
    };
    availableViews.clear();
    Object.entries(viewHasContent).forEach(([name, ok]) => {
      if (ok) availableViews.add(name);
    });
    dockItems.forEach((item) => {
      item.hidden = !availableViews.has(item.dataset.view);
    });
    const triggers = {
      projects: "sec-projects-trigger",
      services: "sec-services-trigger",
      studio: "sec-about-trigger",
      contact: "sec-contact-trigger",
    };
    Object.entries(triggers).forEach(([name, id]) => {
      $(id).hidden = !availableViews.has(name);
    });

    // Contact sub-panels
    setupContactPanels(
      enabled("lead_form"),
      enabled("hours") || enabled("map"),
    );

    renderHours(hours);
    renderOpenStatus(hours, enabled("hours"));
    renderTestimonials(testimonials);
    renderServices(services);
    renderServiceOptions(services);
    renderStats({ profile, services, projects, testimonials, enabled });
    renderMarquee(services, enabled("services"));
    renderProjects(
      document.querySelector(".filter-tag.active")?.dataset.category || "all",
    );

    if (!availableViews.has(currentView)) showView("home");
    requestAnimationFrame(moveDockIndicator);
  }

  function renderHours(hours) {
    if (!hoursContainer) return;
    const today = new Date().getDay();
    hoursContainer.innerHTML =
      (Array.isArray(hours) ? hours : [])
        .map(
          (h) => `
      <div class="hour-schedule-row${hoursRowCoversDay(h.day || "", today) ? " is-today" : ""}">
        <span class="hour-day">${escapeHtml(h.day)}</span>
        <span class="hour-time">${escapeHtml(h.hours || h.time || "Closed")}</span>
      </div>`,
        )
        .join("") || `<p class="empty-state">Hours not published yet.</p>`;
  }

  // ==========================================================================
  // STUDIO VIEW: quote from the story, process steps, compact facts
  // ==========================================================================
  const PROCESS_ICONS = [
    // sign-in (connect), toggle (turn on), lightning (automation runs)
    '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line>',
    '<rect x="1" y="5" width="22" height="14" rx="7"></rect><circle cx="16" cy="12" r="3"></circle>',
    '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>',
  ];

  /** First sentence of the story becomes the quote, so the two never repeat each other */
  function firstSentence(text) {
    const match = String(text || "")
      .trim()
      .match(/^.*?[.!?](\s|$)/);
    return (match ? match[0] : String(text || "")).trim();
  }

  /** "Vashi, Navi Mumbai" -> "Vashi"; keeps chips to one short line (full text in the tooltip) */
  function shortFact(value) {
    return String(value || "")
      .split(/[,Â·â€¢|]/)[0]
      .replace(/\s+in\s+.*$/i, "")
      .trim();
  }

  function renderStudio(profile) {
    const quote = firstSentence(profile.bio);
    if (quote) $("studio-quote").textContent = quote;
    $("studio-quote-attribution").textContent = profile.name || "";

    const steps = (Array.isArray(profile.process) ? profile.process : [])
      .filter((s) => s && s.title)
      .slice(0, 3);
    const list = $("studio-process");
    list.hidden = steps.length === 0;
    list.innerHTML = steps
      .map(
        (s, i) => `
      <li class="process-step">
        <span class="process-num">${String(i + 1).padStart(2, "0")}</span>
        <svg class="process-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PROCESS_ICONS[i]}</svg>
        <span class="process-title">${escapeHtml(s.title)}</span>
        ${s.caption ? `<span class="process-caption">${escapeHtml(s.caption)}</span>` : ""}
      </li>`,
      )
      .join("");

    ["headquarters", "workshop", "experience", "execution"].forEach((key) => {
      const row = $(`spec-row-${key}`);
      const full = profile[key] || "";
      $(`spec-${key}`).textContent = shortFact(full);
      if (row) {
        row.hidden = !full;
        row.title = full;
      }
    });
  }

  // ==========================================================================
  // REVIEWS: initials, star icons, 2-line quote with "Read more"
  // ==========================================================================
  const STAR_PATH =
    "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

  function starsHtml(rating) {
    const value = Math.max(0, Math.min(5, Number(rating) || 0));
    return `<span class="stars" role="img" aria-label="${value.toFixed(1)} out of 5 stars">${[
      1, 2, 3, 4, 5,
    ]
      .map((n) => {
        // Partial star via a clipped overlay, so 4.5 shows half a star
        const fill = Math.max(0, Math.min(1, value - (n - 1))) * 100;
        return `<span class="star"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg><span class="star-fill" style="width:${fill}%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg></span></span>`;
      })
      .join("")}</span>`;
  }

  function initials(name) {
    const parts = String(name || "")
      .replace(/^(dr|mr|mrs|ms)\.?\s+/i, "")
      .split(/[\s&]+/)
      .filter(Boolean);
    return (
      (
        (parts[0]?.[0] || "") +
        (parts.length > 1 ? parts[parts.length - 1][0] : "")
      ).toUpperCase() || "C"
    );
  }

  function renderTestimonials(testimonials) {
    const list = Array.isArray(testimonials) ? testimonials : [];
    const ratings = list
      .map((t) => Number(t.rating))
      .filter((r) => r >= 1 && r <= 5);
    const summary = $("testimonials-rating-summary");
    if (summary) {
      summary.hidden = ratings.length === 0;
      if (ratings.length) {
        const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
        summary.innerHTML = `
          <svg class="star-solid" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>
          <span class="rating-big">${avg.toFixed(1)}</span>
          <span class="rating-count">&middot; ${ratings.length} review${ratings.length === 1 ? "" : "s"}</span>`;
        summary.setAttribute(
          "aria-label",
          `Rated ${avg.toFixed(1)} out of 5 from ${ratings.length} review${ratings.length === 1 ? "" : "s"}`,
        );
      }
    }
    if (!testimonialsContainer) return;
    testimonialsContainer.innerHTML =
      list
        .map(
          (t, i) => `
      <article class="testimonial-card-item">
        <div class="testimonial-author-row">
          <span class="testimonial-avatar" aria-hidden="true">${escapeHtml(initials(t.name))}</span>
          <span class="testimonial-author">
            <span class="testimonial-author-name">${escapeHtml(t.name || "Client")}</span>
            <span class="testimonial-author-loc">${escapeHtml(t.location || "")}</span>
          </span>
          ${starsHtml(t.rating || 5)}
        </div>
        <p class="testimonial-quote" id="review-text-${i}">&ldquo;${escapeHtml(t.quote || t.review || "")}&rdquo;</p>
        <button type="button" class="review-more" aria-expanded="false" aria-controls="review-text-${i}" hidden>Read more</button>
      </article>`,
        )
        .join("") || `<p class="empty-state">No client stories yet.</p>`;
    requestAnimationFrame(updateReviewToggles);
  }

  /** Show "Read more" only on quotes that are actually cut off */
  function updateReviewToggles() {
    testimonialsContainer
      ?.querySelectorAll(".testimonial-card-item")
      .forEach((card) => {
        const text = card.querySelector(".testimonial-quote");
        const btn = card.querySelector(".review-more");
        if (!text || !btn || card.classList.contains("is-expanded")) return;
        btn.hidden = text.scrollHeight <= text.clientHeight + 1;
      });
  }

  testimonialsContainer?.addEventListener("click", (e) => {
    const btn = e.target.closest(".review-more");
    if (!btn) return;
    const card = btn.closest(".testimonial-card-item");
    const open = card.classList.toggle("is-expanded");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Show less" : "Read more";
  });

  // Services accordion: first item open, one open at a time
  let openServiceId = null;

  function renderServices(services) {
    if (!servicesContainer) return;
    const list = Array.isArray(services) ? services : [];
    if (!list.some((s) => String(s.id) === openServiceId))
      openServiceId = list[0] ? String(list[0].id) : null;

    servicesContainer.innerHTML =
      list
        .map((s, i) => {
          const id = String(s.id || i);
          const isOpen = id === openServiceId;
          const panelId = `service-panel-${i}`;
          return `
        <div class="service-item${isOpen ? " is-open" : ""}" data-reveal data-service-id="${escapeHtml(id)}">
          <button type="button" class="service-toggle" aria-expanded="${isOpen}" aria-controls="${panelId}">
            <span class="service-num">${escapeHtml(String(s.num || i + 1).padStart(2, "0"))}</span>
            <span>
              <span class="service-name">${escapeHtml(s.title)}</span>
              ${s.shortDesc ? `<span class="service-short">${escapeHtml(s.shortDesc)}</span>` : ""}
            </span>
            <span class="service-chevron" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </span>
          </button>
          <div class="service-panel" id="${panelId}" role="region">
            <div class="service-panel-inner">
              <div class="service-body">
                <img class="service-thumb" src="${escapeHtml(safeImage(s.image, "photos/home-1.jpg"))}" alt="" loading="lazy">
                <div>
                  <p class="service-desc">${escapeHtml(s.desc || s.shortDesc || "")}</p>
                  <div class="service-foot">
                    <span class="service-price-pill">${escapeHtml(s.price || "")}</span>
                    <button type="button" class="service-enquire" data-go-screen="contact" data-prefill-service="${escapeHtml(s.title)}">
                      Enquire
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="8 7 17 7 17 16"></polyline></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>`;
        })
        .join("") ||
      `<p class="empty-state">Services will be listed here soon.</p>`;
  }

  servicesContainer?.addEventListener("click", (e) => {
    const toggle = e.target.closest(".service-toggle");
    if (!toggle) return;
    const item = toggle.closest(".service-item");
    const id = item.dataset.serviceId;
    const willOpen = !item.classList.contains("is-open");
    servicesContainer.querySelectorAll(".service-item").forEach((el) => {
      const open = willOpen && el === item;
      el.classList.toggle("is-open", open);
      el.querySelector(".service-toggle").setAttribute(
        "aria-expanded",
        String(open),
      );
    });
    openServiceId = willOpen ? id : null;
    if (willOpen && analytics)
      analytics.trackClick(
        `service_${id}`.slice(0, 64).replace(/[^a-z0-9_-]/gi, ""),
        item.querySelector(".service-name").textContent,
        "Service",
      );
  });

  /** Lead-form service options come from the published services, not a fixed list */
  function renderServiceOptions(services) {
    const select = $("lead-service");
    if (!select) return;
    const current = select.value;
    const titles = (Array.isArray(services) ? services : [])
      .map((s) => s.title)
      .filter(Boolean);
    select.innerHTML = ["General Inquiry", ...titles]
      .map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`)
      .join("");
    if ([...select.options].some((o) => o.value === current))
      select.value = current;
  }

  function prefillService(title) {
    const select = $("lead-service");
    if (select && [...select.options].some((o) => o.value === title))
      select.value = title;
    activateContactPanel("enquire");
  }

  function renderStats({ profile, services, projects, testimonials, enabled }) {
    const strip = $("home-stats");
    if (!strip) return;
    const stats = [];
    // Explicit stats from the content win; otherwise count what is published
    const custom = (Array.isArray(profile.stats) ? profile.stats : [])
      .map((s) => ({
        value: Number(s.value),
        label: String(s.label || ""),
        suffix: String(s.suffix || "").slice(0, 3),
        decimals: Number(s.decimals) || 0,
      }))
      .filter((s) => Number.isFinite(s.value) && s.label);
    if (custom.length) stats.push(...custom.slice(0, 4));
    if (!custom.length && enabled("projects") && projects.length)
      stats.push({ value: projects.length, label: "Projects" });
    const years = parseInt(profile.experience, 10);
    if (!custom.length && years > 0 && /year/i.test(profile.experience))
      stats.push({
        value: years,
        label: "Years",
        suffix: /\+/.test(profile.experience) ? "+" : "",
      });
    if (!custom.length && enabled("services") && services.length)
      stats.push({ value: services.length, label: "Services" });
    const ratings = (testimonials || [])
      .map((t) => Number(t.rating))
      .filter((r) => r >= 1 && r <= 5);
    if (!custom.length && enabled("testimonials") && ratings.length) {
      stats.push({
        value: ratings.reduce((a, b) => a + b, 0) / ratings.length,
        label: "Rating",
        decimals: 1,
      });
    }
    strip.hidden = stats.length < 2;
    strip.innerHTML = stats
      .map(
        (s) => `
      <div class="stat">
        <dt class="stat-label">${escapeHtml(s.label)}</dt>
        <dd class="stat-value" data-count-to="${s.value}" data-decimals="${s.decimals || 0}" data-suffix="${escapeHtml(s.suffix || "")}">${s.value.toFixed(s.decimals || 0)}${escapeHtml(s.suffix || "")}</dd>
      </div>`,
      )
      .join("");
    if (currentView === "home") runCountUps();
  }

  function renderMarquee(services, show) {
    const marquee = $("services-marquee");
    const track = $("services-marquee-track");
    const titles = (services || []).map((s) => s.title).filter(Boolean);
    if (!marquee || !track) return;
    marquee.hidden = !show || titles.length < 2;
    // Two identical halves so the -50% translate loops seamlessly
    const half = titles
      .map((t) => `<span class="marquee-item">${escapeHtml(t)}</span>`)
      .join("");
    track.innerHTML = half + half;
  }

  // ==========================================================================
  // CONTACT SUB-PANELS (Free estimate / Visit studio)
  // ==========================================================================
  const contactTabs = $("contact-tabs");

  function activateContactPanel(name) {
    if (!contactTabs) return;
    contactTabs.dataset.active = name;
    contactTabs.querySelectorAll(".segmented-btn").forEach((btn) => {
      const on = btn.dataset.contactPanel === name;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
      btn.tabIndex = on ? 0 : -1;
    });
    ["enquire", "visit"].forEach((panel) => {
      const el = $(`contact-panel-${panel}`);
      el.hidden = panel !== name;
      el.classList.toggle("is-active", panel === name);
    });
  }

  function setupContactPanels(hasEnquire, hasVisit) {
    contactTabs.hidden = !(hasEnquire && hasVisit);
    const active = contactTabs.dataset.active || "enquire";
    if (hasEnquire && hasVisit) activateContactPanel(active);
    else if (hasEnquire) activateContactPanel("enquire");
    else if (hasVisit) activateContactPanel("visit");
  }

  contactTabs?.addEventListener("click", (e) => {
    const btn = e.target.closest(".segmented-btn");
    if (btn) activateContactPanel(btn.dataset.contactPanel);
  });

  contactTabs?.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = contactTabs.dataset.active === "enquire" ? "visit" : "enquire";
    activateContactPanel(next);
    contactTabs.querySelector(`[data-contact-panel="${next}"]`)?.focus();
  });

  // ==========================================================================
  // PROJECTS CAROUSEL & DETAILS SHEET
  // ==========================================================================
  function renderProjects(category = "all") {
    if (!projectsContainer || !store) return;
    const projects = store.getContent().projects || [];
    const filtered =
      category === "all"
        ? projects
        : projects.filter((p) => p.category === category);

    if (filtered.length === 0) {
      projectsContainer.innerHTML = `<p class="empty-state">No projects in this category yet.</p>`;
      updateProjectCounter();
      return;
    }

    projectsContainer.innerHTML = filtered
      .map(
        (p) => `
      <button type="button" class="project-card" data-project-id="${escapeHtml(p.id)}" aria-label="View ${escapeHtml(p.title)}">
        <img src="${escapeHtml(safeImage(p.image, "photos/home-1.jpg"))}" alt="" loading="lazy">
        <span class="proj-category-pill">${escapeHtml(p.badge || p.category || "")}</span>
        <span class="proj-name">${escapeHtml(p.title)}</span>
        <span class="proj-meta"><span>${escapeHtml(p.location)}</span><span>${escapeHtml(p.year)}</span></span>
        <span class="proj-open">View details
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </span>
      </button>`,
      )
      .join("");

    projectsContainer.scrollLeft = 0;
    updateProjectCounter();

    const count = $("bento-projects-count");
    if (count)
      count.textContent = `${projects.length} ${count.dataset.unit || "item"}${projects.length === 1 ? "" : "s"}`;
  }

  function updateProjectCounter() {
    if (!projectsCounter || !projectsContainer) return;
    const cards = projectsContainer.querySelectorAll(".project-card");
    if (!cards.length) {
      projectsCounter.textContent = "0 / 0";
      return;
    }
    const step = cards[0].offsetWidth + 10;
    const index = Math.min(
      cards.length,
      Math.round(projectsContainer.scrollLeft / step) + 1,
    );
    projectsCounter.textContent = `${String(index).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
  }

  projectsContainer?.addEventListener(
    "scroll",
    () => requestAnimationFrame(updateProjectCounter),
    { passive: true },
  );
  projectsContainer?.addEventListener("click", (e) => {
    const card = e.target.closest(".project-card");
    if (card) openProjectInspector(card.dataset.projectId);
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => {
        p.classList.toggle("active", p === pill);
        p.setAttribute("aria-pressed", String(p === pill));
      });
      renderProjects(pill.dataset.category);
    });
  });

  // Sheets: focus the close button on open, restore focus on close, Escape closes
  let lastFocus = null;

  function openSheet(modal) {
    lastFocus = document.activeElement;
    modal.hidden = false;
    modal.querySelector(".sheet-close-btn")?.focus();
  }

  function closeSheet(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    lastFocus?.focus?.();
  }

  [inspectorModal, qrShareModal].forEach((modal) => {
    modal?.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest(".sheet-close-btn"))
        closeSheet(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") [inspectorModal, qrShareModal].forEach(closeSheet);
  });

  function openProjectInspector(projectId) {
    const content = store.getContent();
    const project = (content.projects || []).find(
      (p) => String(p.id) === String(projectId),
    );
    if (!project || !inspectorModal) return;

    $("inspector-img").src = safeImage(project.image, "photos/home-1.jpg");
    $("inspector-img").alt = project.title || "";
    $("inspector-category").textContent =
      project.badge || String(project.category || "").toUpperCase();
    $("inspector-project-title").textContent = project.title || "";
    $("inspector-meta").textContent = [project.location, project.year]
      .filter(Boolean)
      .join(" Â· ");
    $("inspector-desc").textContent = project.description || "";

    // Labelled specs from the content; falls back to the older area/materials/scope fields
    const specs = (
      Array.isArray(project.specs) && project.specs.length
        ? project.specs.map((s) => [s.k, s.v])
        : [
            ["Area", project.area],
            ["Materials", project.materials],
            ["Scope", project.scope],
          ]
    )
      .filter(([k, v]) => k && v)
      .slice(0, 3);
    const specsRow = $("inspector-specs");
    specsRow.hidden = specs.length === 0;
    specsRow.innerHTML = specs
      .map(
        ([k, v]) =>
          `<div class="spec-box"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`,
      )
      .join("");

    const inquire = $("inquire-this-project");
    const waNumber = (content.social?.whatsapp || "").replace(/[^0-9]/g, "");
    inquire.hidden = !waNumber;
    if (waNumber) {
      const msg = `Hi ${content.profile?.name || ""}, I'd like to get ${project.title} for my company. Please share the details.`;
      inquire.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
    }

    openSheet(inspectorModal);
    if (analytics) analytics.trackClick(project.id, project.title, "Project");
  }

  // ==========================================================================
  // LEAD FORM -> CRM
  // ==========================================================================
  const submitLeadBtn = $("btn-submit-lead");
  let leadSubmitting = false;

  publicLeadForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (leadSubmitting) return;

    const nameInput = $("lead-name");
    const phoneInput = $("lead-phone");
    const emailInput = $("lead-email");
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const service = $("lead-service").value || "General Inquiry";
    const message = $("lead-message").value.trim();

    if (!name) {
      showToast("Please enter your name.");
      nameInput.focus();
      return;
    }
    if (!/^\+?[0-9 ()-]{8,20}$/.test(phone)) {
      showToast("Please enter a valid phone number.");
      phoneInput.focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email.");
      emailInput.focus();
      return;
    }

    leadSubmitting = true;
    submitLeadBtn.disabled = true;
    submitLeadBtn.querySelector("span").textContent = "Sending...";
    try {
      await store.addLead({ name, phone, email, service, message });
    } catch (err) {
      showToast(
        err.message ||
          "Your inquiry could not be sent. Please try WhatsApp instead.",
      );
      return;
    } finally {
      leadSubmitting = false;
      submitLeadBtn.disabled = false;
      submitLeadBtn.querySelector("span").textContent = "Send Inquiry";
    }

    if (analytics)
      analytics.trackClick("lead_form_submit", "Lead Form Submitted", "CRM");
    publicLeadForm.reset();

    const content = store.getContent();
    const studioName = content.profile.name || "the studio";
    const waNumber = (content.social.whatsapp || "").replace(/[^0-9]/g, "");
    if (!waNumber) {
      showToast(`Thank you! ${studioName} has received your inquiry.`);
      return;
    }
    const waText = encodeURIComponent(
      `Hi ${studioName}, my name is ${name}. I just submitted an inquiry for ${service}.\n\nDetails: ${message || "Looking forward to discussing our project."}`,
    );
    // "noopener" would make window.open return null, so detach the opener manually
    const waWindow = window.open(
      `https://wa.me/${waNumber}?text=${waText}`,
      "_blank",
    );
    if (waWindow) waWindow.opener = null;
    showToast(
      waWindow
        ? "Inquiry received. Opening WhatsApp..."
        : "Inquiry received. We will contact you shortly.",
    );
  });

  // ==========================================================================
  // SHARE SHEET
  // ==========================================================================
  function generateSvgQrCode() {
    // Placeholder pattern (not a scannable QR code yet)
    return `
      <svg viewBox="0 0 100 100" width="170" height="170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Card QR code">
        <rect width="100" height="100" fill="#ffffff" rx="10"/>
        <rect x="10" y="10" width="24" height="24" fill="#000000" rx="4"/><rect x="14" y="14" width="16" height="16" fill="#ffffff" rx="2"/><rect x="18" y="18" width="8" height="8" fill="#32a172" rx="1"/>
        <rect x="66" y="10" width="24" height="24" fill="#000000" rx="4"/><rect x="70" y="14" width="16" height="16" fill="#ffffff" rx="2"/><rect x="74" y="18" width="8" height="8" fill="#32a172" rx="1"/>
        <rect x="10" y="66" width="24" height="24" fill="#000000" rx="4"/><rect x="14" y="70" width="16" height="16" fill="#ffffff" rx="2"/><rect x="18" y="74" width="8" height="8" fill="#32a172" rx="1"/>
        <rect x="38" y="12" width="4" height="4" fill="#000000"/><rect x="46" y="12" width="4" height="8" fill="#000000"/><rect x="54" y="16" width="6" height="4" fill="#000000"/>
        <rect x="38" y="24" width="8" height="4" fill="#000000"/><rect x="50" y="24" width="4" height="8" fill="#000000"/>
        <rect x="14" y="38" width="8" height="4" fill="#000000"/><rect x="26" y="42" width="4" height="8" fill="#000000"/><rect x="34" y="36" width="6" height="6" fill="#000000"/>
        <rect x="64" y="38" width="8" height="4" fill="#000000"/><rect x="76" y="42" width="6" height="6" fill="#000000"/><rect x="84" y="36" width="4" height="8" fill="#000000"/>
        <circle cx="50" cy="50" r="10" fill="#32a172"/><rect x="46" y="46" width="8" height="8" fill="#ffffff" rx="2"/>
        <rect x="38" y="66" width="6" height="6" fill="#000000"/><rect x="48" y="68" width="8" height="4" fill="#000000"/><rect x="60" y="64" width="4" height="8" fill="#000000"/>
        <rect x="66" y="76" width="8" height="4" fill="#000000"/><rect x="78" y="74" width="4" height="8" fill="#000000"/><rect x="84" y="84" width="6" height="6" fill="#000000"/>
        <rect x="38" y="80" width="8" height="4" fill="#000000"/><rect x="50" y="82" width="6" height="6" fill="#000000"/>
      </svg>`;
  }

  function cardUrl() {
    return location.origin + location.pathname;
  }

  $("share-card-btn")?.addEventListener("click", () => {
    $("qr-code-target").innerHTML = generateSvgQrCode();
    openSheet(qrShareModal);
    if (analytics) analytics.trackClick("qr_share", "Share Card / QR", "Share");
  });

  $("copy-card-link-btn")?.addEventListener("click", () => {
    navigator.clipboard
      ?.writeText(cardUrl())
      .then(() => showToast("Card link copied."))
      .catch(() => showToast(`Link: ${cardUrl()}`))
      .finally(() => closeSheet(qrShareModal));
  });

  $("native-share-btn")?.addEventListener("click", () => {
    const name = store.getContent().profile.name || "Digital card";
    if (navigator.share) {
      navigator
        .share({
          title: name,
          text: `${name} - digital card and portfolio`,
          url: cardUrl(),
        })
        .catch(() => {});
    } else {
      navigator.clipboard?.writeText(cardUrl());
      showToast("Card link copied.");
    }
  });

  // ==========================================================================
  // VCARD DOWNLOAD
  // ==========================================================================
  function vcardEscape(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/([,;])/g, "\\$1");
  }

  $("phone-save-contact-btn")?.addEventListener("click", () => {
    const { profile: p = {}, social: s = {} } = store.getContent();
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${vcardEscape(p.name)}`,
      `ORG:${vcardEscape(p.name)}`,
      p.designation && `TITLE:${vcardEscape(p.designation)}`,
      s.phone && `TEL;TYPE=WORK,VOICE:${s.phone}`,
      s.whatsapp && `TEL;TYPE=CELL,VOICE:${s.whatsapp}`,
      s.email && `EMAIL;TYPE=PREF,INTERNET:${s.email}`,
      s.website && `URL:${s.website}`,
      p.shortLocation && `ADR;TYPE=WORK:;;${vcardEscape(p.shortLocation)};;;;`,
      p.tagline && `NOTE:${vcardEscape(p.tagline)}`,
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\r\n");

    const url = URL.createObjectURL(
      new Blob([lines], { type: "text/vcard;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(p.name || "contact").replace(/[^a-z0-9]+/gi, "_")}.vcf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast("Contact saved. Open the file to add it to your phone.");
    if (analytics)
      analytics.trackClick("vcard", "Save to Phone Contacts", "Contact");
  });

  // ==========================================================================
  // CLICK TRACKING: element id -> [analytics id, display name, category]
  // ==========================================================================
  const trackedElements = {
    "social-link-whatsapp": ["whatsapp", "WhatsApp Direct Chat", "Contact"],
    "floating-wa-link": ["whatsapp", "WhatsApp Direct Chat", "Contact"],
    "contact-action-wa": ["whatsapp", "WhatsApp Direct Chat", "Contact"],
    "inquire-this-project": ["whatsapp", "WhatsApp Direct Chat", "Contact"],
    "social-link-phone": ["phone_call", "Direct Studio Call", "Contact"],
    "contact-action-call": ["phone_call", "Direct Studio Call", "Contact"],
    "social-link-email": ["email", "Email Inquiry", "Contact"],
    "contact-action-email": ["email", "Email Inquiry", "Contact"],
    "open-directions-btn": ["directions", "Studio Directions", "Contact"],
    "hero-appointment-btn": ["appointment", "Book Appointment", "Contact"],
    "social-link-website": ["website", "Visit Official Website", "Navigation"],
    "social-link-instagram": ["instagram", "Instagram Profile", "Social"],
    "social-link-linkedin": ["linkedin", "LinkedIn Profile", "Social"],
    "social-link-youtube": ["youtube", "YouTube Channel", "Social"],
    "sec-projects-trigger": [
      "nav_projects",
      "Selected Projects Card",
      "Navigation",
    ],
    "sec-services-trigger": [
      "nav_services",
      "Services & Expertise Card",
      "Navigation",
    ],
    "sec-about-trigger": ["nav_about", "Studio Philosophy Card", "Navigation"],
    "sec-contact-trigger": [
      "nav_contact",
      "Book a Consultation Card",
      "Navigation",
    ],
  };

  Object.entries(trackedElements).forEach(
    ([elementId, [itemId, itemName, category]]) => {
      $(elementId)?.addEventListener("click", () =>
        analytics?.trackClick(itemId, itemName, category),
      );
    },
  );

  // ==========================================================================
  // INIT
  // ==========================================================================
  if (analytics) analytics.trackView();

  window.addEventListener("cubit:contentUpdated", applyContentAndSections);
  applyContentAndSections();

  showView(location.hash.replace("#", "") || "home", {
    updateHash: false,
    force: true,
  });
  window.addEventListener("popstate", () =>
    showView(location.hash.replace("#", "") || "home", { updateHash: false }),
  );

  // Fonts change label widths; re-measure the dock indicator once they load
  document.fonts?.ready.then(moveDockIndicator);
});
