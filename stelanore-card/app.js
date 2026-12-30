/**
 * Stelanore Stela Care - Public Digital Card Controller
 * Luxury Herbal and Natural, Henna & Beauty Care Since 1997
 */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const store = window.StelanoreContentStore;
  const analytics = window.StelanoreAnalytics;

  // Icons definition (Clean 24x24 SVG vectors)
  const IC = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    wa: '<path d="M3 21l1.7-5.1A9 9 0 1 1 8.2 19.4z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.4-2-1-.9.8c-.8-.4-1.7-1.3-2.1-2.1l.8-.9-1-2z"/>',
    user: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.5 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.5 5-6 3-.5 6-2 8-5"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13.9 7 23l5-3 5 3-1.2-9.1"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
    drop: '<path d="M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    filePdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
    baby: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9 15c1.5 1.5 4.5 1.5 6 0M12 3c1-1.5 3-1.5 3 0"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  };

  const svg = (n) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ""}</svg>`;

  const paintIcons = (root) => {
    (root || document).querySelectorAll("[data-ic]").forEach((el) => {
      if (!el.dataset.done) {
        el.insertAdjacentHTML("afterbegin", svg(el.dataset.ic));
        el.dataset.done = "1";
      }
    });
  };

  let toastTimer;
  const showToast = (msg) => {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("on"), 2800);
  };

  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const waLink = (tel, msg) =>
    `https://wa.me/${String(tel || "").replace(/\D/g, "")}?text=${encodeURIComponent(msg || "")}`;

  const getExecWaMsg = (p) => {
    const name = p ? p.first : "Stelanore";
    return `Hello ${name},\n\nI came across your Stelanore digital card and would love to know more about your personal care and beauty product range.`;
  };

  // Content & People State
  let siteContent = store ? store.getContent() : {};
  let people = siteContent.executives || [];
  people.forEach((p) => {
    if (p.id === "dhruv") {
      if (!p.avatar) p.avatar = "photos/dhruv-avatar.jpg";
      if (!p.photo) p.photo = "photos/dhruv.jpg";
    }
  });
  let curPerson = people[0] || {};

  // Render Executive Switcher and Active Profile Card
  function renderPerson(p, animate) {
    if (!p) return;
    curPerson = p;

    $$("#switch button").forEach((b) => {
      const on = b.dataset.id === p.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });

    const el = $("#person");
    if (el) {
      el.innerHTML = `<div class="person-hdr">
        <div class="person-av-wrap">
          ${p.avatar ? `<img src="${p.avatar}" alt="${esc(p.first)}" class="person-av">` : `<span class="person-av-ini">${(p.first ? p.first[0] : "") + (p.last ? p.last[0] : "")}</span>`}
          <span class="v-badge" title="Verified Stelanore Executive">${svg("check")}</span>
        </div>
        <div class="person-meta">
          <h1>${esc(p.first + " " + p.last)}</h1>
          <div class="role-wrap">
            <span class="role"><span class="sparkle">&#10022;</span> ${esc(p.role)}</span>
          </div>
        </div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary save-btn" id="save-btn">${svg("user")} Save Contact</button>
        <a class="btn action-btn call-btn" aria-label="Call ${esc(p.first)}" href="tel:${p.tel}" id="exec-call-btn">${svg("phone")}</a>
        <a class="btn action-btn wa-btn" aria-label="WhatsApp ${esc(p.first)}" target="_blank" rel="noopener" href="${waLink(p.tel, getExecWaMsg(p))}" id="exec-wa-btn">${svg("wa")}</a>
        <a class="btn action-btn mail-btn" aria-label="Email ${esc(p.first)}" href="mailto:${p.email}" id="exec-mail-btn">${svg("mail")}</a>
      </div>`;

      // Save vCard event
      $("#save-btn").onclick = () => {
        saveVcf(p);
        analytics?.trackClick("vcard_" + p.id, "Save Contact (" + p.first + ")", "Contact");
      };

      // Call event
      $("#exec-call-btn").onclick = () => {
        analytics?.trackClick("call_" + p.id, "Call " + p.first, "Executive");
      };

      // WhatsApp event
      $("#exec-wa-btn").onclick = () => {
        analytics?.trackClick("wa_" + p.id, "WhatsApp " + p.first, "Executive");
      };

      // Email event
      $("#exec-mail-btn").onclick = () => {
        analytics?.trackClick("mail_" + p.id, "Email " + p.first, "Executive");
      };

      if (animate) {
        el.classList.remove("swap");
        void el.offsetWidth;
        el.classList.add("swap");
      }
    }

    if (typeof setToExecutive === "function") setToExecutive(p.id);
    history.replaceState(null, "", `?p=${p.id}${location.hash}`);
  }

  function initSwitcher() {
    const sw = $("#switch");
    if (!sw) return;

    sw.innerHTML = people
      .map(
        (p) => `<button type="button" role="tab" data-id="${p.id}">
        <span class="sw-avatar">${p.avatar ? `<img src="${p.avatar}" alt="${p.first}" class="sw-av-img">` : (p.first[0] || "") + (p.last[0] || "")}</span>
        <span class="sw-name">${esc(p.first)}</span>
        <span class="sw-role">${esc(p.tag || p.role.split(" ")[0])}</span>
      </button>`
      )
      .join("");

    sw.onclick = (e) => {
      const b = e.target.closest("button");
      if (b) {
        const found = people.find((x) => x.id === b.dataset.id);
        if (found) {
          renderPerson(found, true);
          analytics?.trackClick("switch_" + found.id, "Switch to " + found.first, "Executive");
        }
      }
    };
  }

  // Generate & Download VCF (vCard 3.0)
  const vEsc = (s) => String(s || "").replace(/([,;\\])/g, "\\$1");
  function saveVcf(p) {
    const company = siteContent.brand?.company || "Stelanore Global Ventures";
    const v = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${vEsc(p.last)};${vEsc(p.first)};;;`,
      `FN:${vEsc(p.first + " " + p.last)}`,
      `ORG:${vEsc(company)}`,
      `TITLE:${vEsc(p.role)}`,
      `TEL;TYPE=CELL,VOICE,WORK:${p.tel}`,
      `EMAIL;TYPE=INTERNET,WORK:${p.email}`,
      `URL:${siteContent.brand?.website || "https://stelacare.com/"}`,
      "ADR;TYPE=WORK:;;Cyber One (Green Scape) 1404 14th Floor Sector 30A Plot No. 4 & 6;Vashi\\, Navi Mumbai;Maharashtra;400703;India",
      "NOTE:Stelanore Stela Care - Herbal and natural cosmetics, henna, body care & baby care since 1997. GSTN: 27AHOPA2624H1ZJ",
      "END:VCARD",
    ].join("\r\n");

    const blob = new Blob([v], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `${p.first}-${p.last}-Stelanore.vcf`,
    });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`${p.first}'s contact ready to save`);
  }

  // Views & Tab Navigation
  const ORDER = ["home", "brochure", "about", "contact"];
  let curView = "home";

  function go(n, push = true) {
    if (!ORDER.includes(n)) n = "home";
    $(".shell")?.classList.toggle("is-home", n === "home");
    const next = $("#v-" + n);
    const prev = $("#v-" + curView);

    if (n !== curView && next && prev) {
      prev.style.setProperty("--sh", (ORDER.indexOf(n) > ORDER.indexOf(curView) ? -16 : 16) + "px");
      prev.classList.remove("on");
      setTimeout(() => {
        if (!prev.classList.contains("on")) prev.hidden = true;
      }, 280);

      next.style.setProperty("--sh", (ORDER.indexOf(n) > ORDER.indexOf(curView) ? 16 : -16) + "px");
      next.hidden = false;
      next.scrollTop = 0;
      void next.offsetWidth;
      next.classList.add("on");

      if (push) history.pushState(null, "", `${location.search}${n === "home" ? "" : "#" + n}`);
      curView = n;

      analytics?.trackClick("nav_" + n, "View " + n.toUpperCase(), "Navigation");
    }

    $$("#dock button").forEach((b) => b.classList.toggle("on", b.dataset.go === n));
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (t) go(t.dataset.go);
  });

  window.addEventListener("popstate", () => go(location.hash.slice(1) || "home", false));

  // Inbound Inquiry Form & Executive Contacts Authority
  const EXEC_CONTACTS = {
    asha: {
      id: "asha",
      first: "Asha",
      last: "Agarwal",
      tel: "+919867624097",
      email: "asha@stelanore.com",
      role: "Founder and Managing Director"
    },
    khushi: {
      id: "khushi",
      first: "Khushi",
      last: "Agarwal",
      tel: "+917021420595",
      email: "khushi@stelanore.com",
      role: "Managing Director"
    },
    dhruv: {
      id: "dhruv",
      first: "Dhruv",
      last: "Devani",
      tel: "+919326448370",
      email: "exportsales@stelanore.com",
      role: "Export Sales Manager"
    }
  };

  let formExecutiveId = people[0]?.id || "asha";
  let lastSubmitMode = "wa";

  function initForm() {
    const fTo = $("#f-to");
    if (!fTo) return;

    fTo.innerHTML = people
      .map(
        (p) => `<button type="button" role="radio" data-id="${p.id}">
        <b>${esc(p.first)}</b>
        <small>${esc(p.tag || p.role.split(" ")[0])}</small>
      </button>`
      )
      .join("");

    fTo.onclick = (e) => {
      const b = e.target.closest("button");
      if (b && b.dataset.id) setToExecutive(b.dataset.id);
    };

    const sel = $("#f-int");
    if (sel) {
      sel.innerHTML = [
        "Official Latest Brochure",
        "Henna & Henna hair dye products",
        "Skin Care Products",
        "Hair Care Products",
        "Baby Care Products",
        "Deodorants & Perfumes, Roll On's & Perfumery Compound",
      ]
        .map((o) => `<option value="${esc(o)}">${esc(o)}</option>`)
        .join("");
    }

    const form = $("#form");
    if (form) {
      const btnSubmit = form.querySelector('button[data-m="submit"]');
      const btnWa = form.querySelector('button[data-m="wa"]');
      const btnMail = form.querySelector('button[data-m="mail"]');
      if (btnSubmit) btnSubmit.addEventListener("click", () => { lastSubmitMode = "submit"; });
      if (btnWa) btnWa.addEventListener("click", () => { lastSubmitMode = "wa"; });
      if (btnMail) btnMail.addEventListener("click", () => { lastSubmitMode = "mail"; });
    }

    setToExecutive(formExecutiveId || "asha");
  }

  function setToExecutive(id) {
    if (!id) return;
    formExecutiveId = id;
    $$("#f-to button").forEach((b) => {
      const on = b.dataset.id === id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
  }

  // Abandoned Form Auto-Tracking for Contact Form
  (function initAbandonedFormWatcher() {
    const nameEl = $("#f-name");
    const phoneEl = $("#f-phone");
    const emailEl = $("#f-email");
    const msgEl = $("#f-msg");
    const intEl = $("#f-int");
    if (!nameEl && !phoneEl && !emailEl) return;

    let debounceTimer = null;
    let formSubmitted = false;

    function getLeadDraftId() {
      try { return sessionStorage.getItem("stelanore_abandoned_lead_id") || ""; } catch(_) { return ""; }
    }
    function setLeadDraftId(id) {
      try {
        if (id) sessionStorage.setItem("stelanore_abandoned_lead_id", id);
        else sessionStorage.removeItem("stelanore_abandoned_lead_id");
      } catch(_) {}
    }

    async function captureAbandoned() {
      if (formSubmitted) return;
      const n = nameEl?.value?.trim() || "";
      const p = phoneEl?.value?.trim() || "";
      const em = emailEl?.value?.trim() || "";
      const msg = msgEl?.value?.trim() || "";
      const svc = intEl?.value?.trim() || "Official Latest Brochure";

      // Require at least a phone number, email, or name with 2+ characters
      if (!p && !em && n.length < 2) return;

      const fallback = EXEC_CONTACTS[formExecutiveId] || EXEC_CONTACTS.asha;
      const foundPerson = people.find((x) => x.id === formExecutiveId) || fallback;
      const execName = `${foundPerson.first || fallback.first} ${foundPerson.last || fallback.last}`.trim();

      try {
        if (window.StelanoreApi && window.StelanoreApi.isAvailable()) {
          const res = await window.StelanoreApi.request("action=abandon_form", {
            method: "POST",
            body: {
              lead_id: getLeadDraftId(),
              name: n,
              phone: p,
              email: em,
              service: svc,
              message: msg,
              executive: execName,
            },
            keepalive: true,
          });
          if (res && res.lead_id) {
            setLeadDraftId(res.lead_id);
          }
        }
      } catch (_) {}
    }

    function scheduleCapture() {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(captureAbandoned, 2000);
    }

    [nameEl, phoneEl, emailEl, msgEl, intEl].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", scheduleCapture);
      el.addEventListener("change", scheduleCapture);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") captureAbandoned();
    });
    window.addEventListener("beforeunload", () => {
      captureAbandoned();
    });

    const form = $("#form");
    if (form) {
      form.addEventListener("submit", () => {
        formSubmitted = true;
        if (debounceTimer) clearTimeout(debounceTimer);
      });
    }
  })();

  // Handle Form Submission
  const formEl = $("#form");
  if (formEl) {
    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#f-name");
      const phone = $("#f-phone");
      const email = $("#f-email");
      const service = $("#f-int") ? $("#f-int").value : "Official Latest Brochure";
      const message = $("#f-msg") ? $("#f-msg").value.trim() : "";
      const submitMode = e.submitter?.dataset?.m || lastSubmitMode || "submit";

      const nameVal = name ? name.value.trim() : "";
      const phoneVal = phone ? phone.value.trim() : "";
      const emailVal = email ? email.value.trim() : "";

      // Attach instant error clearing
      if (name) name.addEventListener("input", () => name.classList.remove("bad"), { once: true });
      if (phone) phone.addEventListener("input", () => phone.classList.remove("bad"), { once: true });

      // Resolve targeted executive
      const fallback = EXEC_CONTACTS[formExecutiveId] || EXEC_CONTACTS.asha;
      const foundPerson = people.find((x) => x.id === formExecutiveId) || fallback;
      const p = {
        ...fallback,
        ...foundPerson,
        tel: fallback.tel || foundPerson.tel,
        email: fallback.email || foundPerson.email,
        first: fallback.first || foundPerson.first,
        last: fallback.last || foundPerson.last
      };

      // Handle Direct Form Submission
      if (submitMode === "submit") {
        if (!nameVal) {
          name?.classList.add("bad");
          name?.focus();
          showToast("Please enter your name");
          return;
        }
        if (!phoneVal || phoneVal.replace(/\D/g, "").length < 7) {
          phone?.classList.add("bad");
          phone?.focus();
          showToast("Please enter a valid phone number");
          return;
        }

        const btnSub = formEl.querySelector('button[data-m="submit"]');
        if (btnSub) {
          btnSub.disabled = true;
          btnSub.innerHTML = '<span data-ic="check"></span> Submitted!';
          paintIcons(btnSub);
        }

        const storedLeadId = (function() {
          try { return sessionStorage.getItem("stelanore_abandoned_lead_id") || undefined; } catch(_) { return undefined; }
        })();

        const leadPromise = store?.addLead ? store.addLead({
          lead_id: storedLeadId,
          name: nameVal,
          phone: phoneVal,
          email: emailVal,
          executive: `${p.first} ${p.last}`,
          service,
          message,
        }) : Promise.resolve();

        Promise.resolve(leadPromise).then(() => {
          try { sessionStorage.removeItem("stelanore_abandoned_lead_id"); } catch(_) {}
          analytics?.trackClick("contact_form_submit", "Contact Form Direct Submit - " + p.first, "CRM");
          showToast("Enquiry submitted successfully! We will contact you soon.");
          formEl.reset();
          setTimeout(() => {
            if (btnSub) {
              btnSub.disabled = false;
              btnSub.innerHTML = '<span data-ic="send"></span> Submit';
              paintIcons(btnSub);
            }
          }, 2400);
        }).catch((err) => {
          console.warn("Could not record lead:", err.message);
          showToast("Enquiry submitted! We will contact you soon.");
          formEl.reset();
          setTimeout(() => {
            if (btnSub) {
              btnSub.disabled = false;
              btnSub.innerHTML = '<span data-ic="send"></span> Submit';
              paintIcons(btnSub);
            }
          }, 2400);
        });
        return;
      }

      // 1. Deliver to Mini CRM if contact info is provided
      const storedLeadId = (function() {
        try { return sessionStorage.getItem("stelanore_abandoned_lead_id") || undefined; } catch(_) { return undefined; }
      })();

      if (nameVal && phoneVal.replace(/\D/g, "").length >= 7) {
        store?.addLead({
          lead_id: storedLeadId,
          name: nameVal,
          phone: phoneVal,
          email: emailVal,
          executive: `${p.first} ${p.last}`,
          service,
          message,
        }).then(() => {
          try { sessionStorage.removeItem("stelanore_abandoned_lead_id"); } catch(_) {}
          analytics?.trackClick("contact_form_submit", "Contact Form Converted", "Contact");
        }).catch((err) => {
          console.warn("Could not record lead:", err.message);
        });
      }

      // 2. Build message for executive
      let fullMsg = "";
      if (nameVal || phoneVal) {
        fullMsg = `Hello ${p.first},\n\n${nameVal ? `My name is ${nameVal}.\n` : ""}${phoneVal ? `Phone: ${phoneVal}\n` : ""}${emailVal ? `Email: ${emailVal}\n` : ""}Interested in: ${service}\n${message ? `Requirements: ${message}` : ""}`.trim();
      } else {
        fullMsg = getExecWaMsg(p);
      }

      // 3. Open Direct WhatsApp or Email client
      if (submitMode === "mail") {
        analytics?.trackClick("form_email", "Enquiry Form (Email - " + p.first + ")", "CRM");
        location.href = `mailto:${p.email}?subject=${encodeURIComponent("Enquiry for " + p.first + " - Stelanore Digital Card")}&body=${encodeURIComponent(fullMsg)}`;
      } else {
        analytics?.trackClick("form_whatsapp", "Enquiry Form (WhatsApp - " + p.first + ")", "CRM");
        const waUrl = waLink(p.tel, fullMsg);
        window.location.href = waUrl;
      }
    });
  }

  // Brochure Actions Telemetry
  $("#btn-dl-brochure")?.addEventListener("click", () => {
    analytics?.trackClick("brochure_dl", "Brochure PDF Download", "Brochure");
  });

  $("#btn-view-brochure")?.addEventListener("click", () => {
    analytics?.trackClick("brochure_view", "Brochure View Online", "Brochure");
  });

  $("#btn-wa-brochure")?.addEventListener("click", () => {
    analytics?.trackClick("whatsapp_brochure", "Brochure WhatsApp Inquiry", "Brochure");
  });

  // Catalog Carousel & Detail Bottom Sheet / Modal Data
  const CATALOG_DATA = {
    stelacare: {
      title: "Stela Care Brochure",
      subtitle: "OFFICIAL BROCHURE • LATEST EDITION",
      pill: "26 MB • PDF",
      img: "photos/brochure-cover.jpg?v=20261116henna",
      desc: "Complete official export catalogue presenting the full collection of Stela Care products — Herbal and Natural Skin Care, Henna, Hair Care, Baby Care, Deo & Perfumes, Roll-On's and Perfumery range.",
      pages: "78 Pages • 26 MB",
      standards: "GMP • Herbal and Natural",
      export: "35+ Countries",
      pdf: "pdf/Stelanore-Stela-Care-Brochure-2026.pdf?v=20261120b",
      downloadName: "Stelanore-Stela-Care-Brochure-2026.pdf",
      waText: "Hello Stelanore, I am interested in the Stela Care Products 2026 Brochure."
    },
    stelanore: {
      title: "Stelanore Product Brochure",
      subtitle: "OFFICIAL BROCHURE • LATEST EDITION",
      pill: "9.5 MB • PDF",
      img: "photos/stelanore-brochure-cover.jpg?v=20261117products",
      desc: "Discover Stelanore — a premium beauty brand offering exquisite skincare, haircare and personal care products, crafted for quality, care and elegance.",
      pages: "19 Pages • 9.5 MB",
      standards: "ISO 9001 • GMP",
      export: "Global Markets",
      pdf: "pdf/Stelanore-Brochure-2026.pdf",
      downloadName: "Stelanore-Brochure-2026.pdf",
      waText: "Hello Stelanore, I am interested in the Stelanore Product Brochure 2026."
    },
    corporate: {
      title: "Stelanore Product Brochure",
      subtitle: "OFFICIAL BROCHURE • LATEST EDITION",
      pill: "9.5 MB • PDF",
      img: "photos/stelanore-brochure-cover.jpg?v=20261117products",
      desc: "Discover Stelanore — a premium beauty brand offering exquisite skincare, haircare and personal care products, crafted for quality, care and elegance.",
      pages: "19 Pages • 9.5 MB",
      standards: "ISO 9001 • GMP",
      export: "Global Markets",
      pdf: "pdf/Stelanore-Brochure-2026.pdf",
      downloadName: "Stelanore-Brochure-2026.pdf",
      waText: "Hello Stelanore, I am interested in the Stelanore Product Brochure 2026."
    }
  };

  // Catalog Carousel Interactivity, Dynamic Filter & Detail Modal
  function initCatalogCarouselAndModal() {
    const carousel = $("#brochure-carousel");
    const counter = $("#brochure-counter");
    const filterStrip = $("#brochure-filter-strip");
    const overlay = $("#catalog-modal-overlay");

    // 1. Filter Strip click handler (All, Stela Care, Stelanore)
    if (filterStrip && carousel) {
      filterStrip.addEventListener("click", (e) => {
        const btn = e.target.closest(".b-filter-chip");
        if (!btn) return;

        const cat = btn.dataset.cat || "all";
        $$(".b-filter-chip", filterStrip).forEach((b) => b.classList.toggle("on", b === btn));

        const cards = $$(".c-card", carousel);
        const wrap = carousel.closest(".catalog-carousel-wrap");
        if (cat === "all") {
          if (wrap) wrap.classList.remove("is-single");
          carousel.classList.remove("is-single");
          cards.forEach((c) => (c.style.display = ""));
          carousel.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          if (wrap) wrap.classList.add("is-single");
          carousel.classList.add("is-single");
          cards.forEach((c) => {
            const match = c.dataset.cat === cat;
            c.style.display = match ? "" : "none";
          });
          carousel.scrollTo({ left: 0, behavior: "smooth" });
        }

        analytics?.trackClick("brochure_filter_" + cat, "Filter " + cat, "Brochure");
      });
    }

    // 3. Modal open function
    function openCatalogModal(id) {
      const data = CATALOG_DATA[id] || CATALOG_DATA.stelacare;
      if (!overlay) return;

      const imgEl = $("#modal-cover-img");
      if (imgEl) imgEl.src = data.img;

      const pillEl = $("#modal-pill");
      if (pillEl) pillEl.textContent = data.pill;

      const titleEl = $("#modal-catalog-title");
      if (titleEl) titleEl.textContent = data.title;

      const catEl = $("#modal-catalog-cat");
      if (catEl) catEl.textContent = data.subtitle;

      const descEl = $("#modal-catalog-desc");
      if (descEl) descEl.textContent = data.desc;

      const pagesEl = $("#modal-spec-pages");
      if (pagesEl) pagesEl.textContent = data.pages;

      const stdEl = $("#modal-spec-standards");
      if (stdEl) stdEl.textContent = data.standards;

      const expEl = $("#modal-spec-export");
      if (expEl) expEl.textContent = data.export;

      const dlBtn = $("#modal-btn-download");
      if (dlBtn) {
        dlBtn.href = data.pdf;
        dlBtn.download = data.downloadName;
      }

      const viewBtn = $("#modal-btn-view");
      if (viewBtn) {
        viewBtn.href = data.pdf;
      }

      const waBtn = $("#modal-btn-wa");
      if (waBtn) {
        waBtn.href = `https://wa.me/919867624097?text=${encodeURIComponent(data.waText)}`;
      }

      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      analytics?.trackClick("brochure_open_modal_" + id, "Open Modal " + data.title, "Brochure");
    }

    // 4. Close modal function
    function closeCatalogModal() {
      if (!overlay) return;
      overlay.hidden = true;
      document.body.style.overflow = "";
    }

    // Global click listener for catalog modal triggers
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-catalog]");
      if (trigger) {
        e.preventDefault();
        const id = trigger.dataset.openCatalog;
        openCatalogModal(id);
        return;
      }

      const card = e.target.closest(".c-card");
      if (card && !e.target.closest("button") && !e.target.closest("a")) {
        const id = card.dataset.id;
        openCatalogModal(id);
        return;
      }

      if (e.target === overlay || e.target.closest("#catalog-modal-close")) {
        closeCatalogModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay && !overlay.hidden) {
        closeCatalogModal();
      }
    });
  }

  // Social Links Telemetry & Instagram Profile Selector Modal
  const instaOverlay = $("#insta-modal-overlay");
  const instaTrigger = $("#btn-ig-trigger");
  const instaClose = $("#insta-modal-close");

  const openInstaModal = () => {
    if (!instaOverlay) return;
    instaOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    analytics?.trackClick("social_instagram_open", "Instagram Profile Selector Opened", "Social");
  };

  const closeInstaModal = () => {
    if (!instaOverlay) return;
    instaOverlay.hidden = true;
    document.body.style.overflow = "";
  };

  if (instaTrigger) {
    instaTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openInstaModal();
    });
  }

  if (instaClose) {
    instaClose.addEventListener("click", closeInstaModal);
  }

  if (instaOverlay) {
    instaOverlay.addEventListener("click", (e) => {
      if (e.target === instaOverlay) closeInstaModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && instaOverlay && !instaOverlay.hidden) {
      closeInstaModal();
    }
  });

  $$(".insta-option-card").forEach((card) => {
    card.addEventListener("click", () => {
      const handle = card.dataset.igProfile || "profile";
      analytics?.trackClick("social_instagram_" + handle, "Instagram @" + handle, "Social");
      setTimeout(closeInstaModal, 250);
    });
  });

  document.querySelectorAll(".soc-btn:not(#btn-ig-trigger):not(#btn-web-trigger)").forEach((btn) => {
    btn.addEventListener("click", () => {
      const label = btn.getAttribute("aria-label") || "Social";
      analytics?.trackClick("social_" + label.toLowerCase(), label + " Profile", "Social");
    });
  });

  // Website Selector Bottom Sheet / Modal (Matching Instagram Style)
  const webOverlay = $("#web-modal-overlay");
  const webClose = $("#web-modal-close");

  const openWebModal = () => {
    if (!webOverlay) return;
    webOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    analytics?.trackClick("website_modal_open", "Website Selector Opened", "External");
  };

  const closeWebModal = () => {
    if (!webOverlay) return;
    webOverlay.hidden = true;
    document.body.style.overflow = "";
  };

  // Wire up website triggers in About Us and Contact Us
  document.querySelectorAll(".btn-trigger-web, #btn-visit-site, #btn-web-trigger").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openWebModal();
    });
  });

  if (webClose) {
    webClose.addEventListener("click", closeWebModal);
  }

  if (webOverlay) {
    webOverlay.addEventListener("click", (e) => {
      if (e.target === webOverlay) closeWebModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && webOverlay && !webOverlay.hidden) {
      closeWebModal();
    }
  });

  // Option 1: stelanore.com (Opens official site)
  const optStelanore = $("#web-opt-stelanore");
  if (optStelanore) {
    optStelanore.addEventListener("click", () => {
      analytics?.trackClick("visit_stelanore_live", "stelanore.com opened", "External");
      setTimeout(closeWebModal, 250);
    });
  }

  // Option 2: stelacare.com (Under Development and Upgradation notification)
  const optStelacare = $("#web-opt-stelacare");
  if (optStelacare) {
    optStelacare.addEventListener("click", (e) => {
      e.preventDefault();
      closeWebModal();
      showToast("Under Development and Upgradation.");
      analytics?.trackClick("visit_stelacare_dev", "stelacare.com clicked (Dev Notice)", "External");
    });
  }

  // Render About Leadership Grid — compact, no redundant contact buttons
  function renderAboutTeam() {
    const grid = $("#about-team-grid");
    if (!grid) return;

    grid.innerHTML = people
      .map(
        (p) => `<article class="leader-card">
        <div class="leader-photo-wrap ${!p.photo ? "monogram-wrap" : ""}">
          ${p.photo ? `<img src="${p.photo}" alt="${esc(p.first + " " + p.last)}" class="leader-photo">` : `<div class="leader-monogram">${(p.first[0] || "") + (p.last[0] || "")}</div>`}
          <span class="leader-badge"><i data-ic="award"></i> ${esc(p.tag || p.role.split(" ")[0])}</span>
        </div>
        <div class="leader-info">
          <div class="leader-head">
            <h4>${esc(p.first + " " + p.last)}</h4>
            <span class="leader-role">${esc(p.role)}</span>
          </div>
          <p class="leader-bio">${esc(p.bio || "")}</p>
          <button type="button" class="leader-view-btn" data-go="home" data-person="${p.id}">
            View Contact Card <i data-ic="arrow"></i>
          </button>
        </div>
      </article>`
      )
      .join("");

    // Wire up "View Contact Card" to switch person then navigate home
    grid.querySelectorAll(".leader-view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const personId = btn.dataset.person;
        const person = people.find((x) => x.id === personId);
        if (person) renderPerson(person, true);
        go("home");
      });
    });
  }

  // Apply Modular Switchboard Toggles
  function applySwitchboard() {
    const sec = siteContent.sections || {};
    if (sec.stats_strip === false) $("#sec-stats")?.style.setProperty("display", "none", "important");
    if (sec.bento_tiles === false) $("#sec-bento")?.style.setProperty("display", "none", "important");
    if (sec.social_links === false) $("#sec-social")?.style.setProperty("display", "none", "important");
    if (sec.inquiry_form === false) $("#form")?.style.setProperty("display", "none", "important");
  }

  // Populate dynamic brand & brochure text
  function applyBrandText() {
    const b = siteContent.brand;
    const br = siteContent.brochure;
    if (b) {
      if (b.company && $("#co-company-name")) $("#co-company-name").textContent = b.company;
      if (b.address && $("#co-address")) $("#co-address").textContent = b.address;
      if ($("#co-gstn")) $("#co-gstn").textContent = b.gstn ? `GSTN: ${b.gstn} · Closed on Sundays` : "Closed on Sundays";
      if (b.hours && $("#contact-hours-text")) $("#contact-hours-text").textContent = b.hours;
      if (b.mapsUrl && $(".maps-btn")) $(".maps-btn").href = b.mapsUrl;
    }
    if (br) {
      if (br.title && $("#brochure-title")) $("#brochure-title").textContent = br.title;
      if (br.subtitle && $("#brochure-subtitle")) $("#brochure-subtitle").textContent = br.subtitle;
      if (br.pages && $("#brochure-pages-tag")) $("#brochure-pages-tag").textContent = `✦ ${br.pages}`;
      if (br.pdfUrl && $("#btn-dl-brochure")) $("#btn-dl-brochure").href = br.pdfUrl;
      if (br.pdfUrl && $("#btn-view-brochure")) $("#btn-view-brochure").href = br.pdfUrl;
      if (br.coverImg && $("#brochure-cover-img")) $("#brochure-cover-img").src = br.coverImg;
    }
    if (siteContent.stats && Array.isArray(siteContent.stats)) {
      siteContent.stats.forEach((st, idx) => {
        const vEl = $(`#stat-val-${idx}`);
        const lEl = $(`#stat-lbl-${idx}`);
        if (vEl) vEl.textContent = st.val || "";
        if (lEl) lEl.textContent = st.lbl || "";
      });
    }
  }

  // Initialization
  async function init() {
    if (store && store.ready) {
      try {
        await store.ready;
        siteContent = store.getContent();
        if (siteContent.executives && siteContent.executives.length) {
          people = siteContent.executives;
          people.forEach((p) => {
            if (p.id === "dhruv") {
              if (!p.avatar) p.avatar = "photos/dhruv-avatar.jpg";
              if (!p.photo) p.photo = "photos/dhruv.jpg";
            }
          });
        }
      } catch (_) {}
    }

    initSwitcher();
    initForm();
    initCatalogCarouselAndModal();
    renderAboutTeam();
    applySwitchboard();
    applyBrandText();

    paintIcons();

    const q = new URLSearchParams(location.search).get("p");
    renderPerson(people.find((x) => x.id === q) || people[0], false);

    if (location.hash.length > 1) {
      const initView = location.hash.slice(1);
      if (ORDER.includes(initView) && initView !== "home") {
        $("#v-home")?.classList.remove("on");
        if ($("#v-home")) $("#v-home").hidden = true;
      }
      go(initView, false);
    }
  }

  init();
})();


