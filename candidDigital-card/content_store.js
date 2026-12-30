/**
 * Universal Digital Card & Mini CRM - Content & Leads Engine
 * Powers client cards, dynamic section switchboards, branding themes, and CRM inquiries.
 * Content and leads live on the server (api.php); localStorage only caches public content.
 * Requires api_client.js to be loaded first.
 */

(function (window) {
  "use strict";

  const STORAGE_KEY_CONTENT = "card_site_content_v3";
  const BACKUP_KEY_CONTENT = "card_site_content_backup_v3";

  // Source: https://candiddigital.in (copy, contact, brand colours). Fields the site does not
  // publish (email, address, hours, social profiles, reviews) are left empty / switched off.
  const defaultSiteData = {
    version: "3.0",
    last_updated: new Date().toISOString(),
    theme: {
      preset: "candid", // 'candid' | 'terracotta' | 'obsidian' | 'emerald' | 'royal' | 'sand'
      primaryColor: "#2dc76d",
      accentColor: "#1d9a50",
      customColor: "",
      mode: "light",
    },
    // Master Modular Section Switchboard (1-click enable/disable per client)
    sections: {
      header: true,
      actions: true,
      whatsapp_float: true,
      services: true,
      projects: true,
      about: true,
      hours: false,
      testimonials: false,
      lead_form: true,
      appointment: true,
      map: false,
      qr_share: true,
      bottom_dock: true,
    },
    profile: {
      name: "Candid Digital",
      designation: "Marketing · Presence · Leads",
      tagline: "Grow your business with tools built for results.",
      location: "AI-powered business tools",
      shortLocation: "",
      bio: "Marketing that reports itself. Leads that capture themselves. A presence that manages itself. Candid Digital is a growing suite of tools that works while you don't.",
      logoUrl: "photos/candid-logo.png",
      appointmentUrl: "https://candiddigital.in/#contact",
      // Four highlight chips on the "Why Candid" view
      headquarters: "Secure Google OAuth",
      experience: "40h saved per month",
      workshop: "Zero manual reports",
      execution: "Privacy-first data",
      // Home stats strip (overrides the automatic counts)
      stats: [
        { value: 3, label: "Services" },
        { value: 2, label: "Live tools" },
        { value: 40, label: "Hrs saved / mo", suffix: "h" },
      ],
      // "How it works" steps (editable in admin)
      process: [
        { title: "Connect", caption: "Sign in once with Google" },
        { title: "Turn on", caption: "Only the access it needs" },
        { title: "Relax", caption: "Works while you don't" },
      ],
    },
    social: {
      instagram: "",
      instagramHandle: "candiddigital.in",
      whatsapp: "+918976998695",
      whatsappMessage:
        "Hi Candid Digital, I'd like to know more about your tools.",
      phone: "+918976998695",
      phoneDisplay: "+91 89769 98695",
      email: "",
      website: "https://candiddigital.in",
      linkedin: "",
      facebook: "",
      youtube: "",
      mapsUrl: "",
    },
    services: [
      {
        id: "marketing",
        num: "01",
        title: "Marketing",
        shortDesc: "Reports that build themselves",
        desc: "Know what's working across SEO, search, and ads without pulling reports by hand every week. Automated, client-ready insights.",
        price: "Reporting · Live",
        image: "photos/candid-reporting.svg",
        badge: "Marketing",
      },
      {
        id: "presence",
        num: "02",
        title: "Presence",
        shortDesc: "Your Business Profile on autopilot",
        desc: "Stay visible and responsive everywhere customers find you online. Manage your Business Profile on autopilot: reviews, posts, everything.",
        price: "Maps Presence · Soon",
        image: "photos/candid-maps.svg",
        badge: "Presence",
      },
      {
        id: "leads",
        num: "03",
        title: "Leads",
        shortDesc: "Every contact, followed up automatically",
        desc: "Turn every new contact, even a business card from a trade show, into an automatic follow-up, saved to Drive and logged in your CRM.",
        price: "CandidAI Scanner · Live",
        image: "photos/candid-scanner.svg",
        badge: "Leads",
      },
    ],
    projects: [
      {
        id: "reporting",
        title: "Reporting",
        location: "Marketing",
        year: "",
        category: "marketing",
        image: "photos/candid-reporting.svg",
        badge: "Live now",
        description:
          "Client-ready performance reports. SEO, Search Console, and ad data pulled together automatically. One dashboard per client, zero spreadsheet work.",
        specs: [
          { k: "Status", v: "Live now" },
          { k: "Connects", v: "Search Console + Ads" },
          { k: "Delivers", v: "Weekly branded reports" },
        ],
      },
      {
        id: "candidai-scanner",
        title: "CandidAI Scanner",
        location: "Leads",
        year: "",
        category: "leads",
        image: "photos/candid-scanner.svg",
        badge: "Live now",
        description:
          "Scan a business card. CandidAI extracts the details, saves to Drive, logs the contact, and fires a follow-up email, all automatically.",
        specs: [
          { k: "Status", v: "Live now" },
          { k: "Engine", v: "OCR + AI" },
          { k: "Saves to", v: "Google Drive" },
        ],
      },
      {
        id: "maps-presence",
        title: "Maps Presence",
        location: "Presence",
        year: "",
        category: "presence",
        image: "photos/candid-maps.svg",
        badge: "Coming soon",
        description:
          "Auto-reply to Google reviews, schedule posts, and track Business Profile performance without ever opening Business Manager.",
        specs: [
          { k: "Status", v: "Coming soon" },
          { k: "Handles", v: "Reviews & posts" },
          { k: "Tracks", v: "Business Profile" },
        ],
      },
    ],
    hours: [],
    testimonials: [],
  };

  const SECTION_LIST_KEYS = ["services", "projects", "hours", "testimonials"];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeWithDefaults(parsed) {
    const merged = {
      ...deepClone(defaultSiteData),
      ...parsed,
      theme: { ...defaultSiteData.theme, ...(parsed.theme || {}) },
      sections: { ...defaultSiteData.sections, ...(parsed.sections || {}) },
      profile: { ...defaultSiteData.profile, ...(parsed.profile || {}) },
      social: { ...defaultSiteData.social, ...(parsed.social || {}) },
    };
    // Saved lists are used as-is, so an emptied list stays empty
    SECTION_LIST_KEYS.forEach((key) => {
      merged[key] = Array.isArray(parsed[key])
        ? parsed[key]
        : deepClone(defaultSiteData[key]);
    });
    return merged;
  }

  function api() {
    return window.CubitApi;
  }

  function serverAvailable() {
    return !!(api() && api().isAvailable());
  }

  function notifySyncError(message, status) {
    window.dispatchEvent(
      new CustomEvent("cubit:syncError", { detail: { message, status } }),
    );
  }

  // Remove browser-only lead copies from the old version (fake demo leads and visitor PII)
  try {
    localStorage.removeItem("cubit_crm_leads_v2");
    localStorage.removeItem("cubit_crm_leads_backup_v2");
  } catch (e) {
    // Storage unavailable
  }

  // -------------------------------------------------------------
  // Content: server copy is the source of truth; localStorage is a cache
  // -------------------------------------------------------------
  let contentCache = readCachedContent();

  function readCachedContent() {
    for (const key of [STORAGE_KEY_CONTENT, BACKUP_KEY_CONTENT]) {
      try {
        const parsed = JSON.parse(localStorage.getItem(key));
        if (parsed && typeof parsed === "object")
          return mergeWithDefaults(parsed);
      } catch (err) {
        console.warn(`[ContentStore] Could not read ${key}.`, err);
      }
    }
    return deepClone(defaultSiteData);
  }

  function writeCache(data) {
    try {
      const current = localStorage.getItem(STORAGE_KEY_CONTENT);
      if (current) localStorage.setItem(BACKUP_KEY_CONTENT, current);
      localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(data));
    } catch (err) {
      console.warn("[ContentStore] Could not cache content locally.", err);
    }
  }

  async function loadContent() {
    if (!serverAvailable()) return contentCache;
    try {
      const body = await api().request("type=content");
      // Nothing saved on the server yet: show the built-in defaults, not an old browser cache
      contentCache =
        body && body.status !== "empty"
          ? mergeWithDefaults(body)
          : deepClone(defaultSiteData);
      writeCache(contentCache);
      window.dispatchEvent(
        new CustomEvent("cubit:contentUpdated", { detail: contentCache }),
      );
    } catch (err) {
      console.warn(
        "[ContentStore] Using cached content; server unavailable.",
        err,
      );
    }
    return contentCache;
  }

  const ready = loadContent();

  function getContent() {
    return deepClone(contentCache);
  }

  /** Updates the page immediately, then saves to the server. Resolves to { success, error? }. */
  async function saveContent(data) {
    data.last_updated = new Date().toISOString();
    contentCache = mergeWithDefaults(data);
    writeCache(contentCache);
    window.dispatchEvent(
      new CustomEvent("cubit:contentUpdated", { detail: contentCache }),
    );

    if (!serverAvailable()) {
      const error =
        "Saved in this browser only. Open the admin through http://localhost to publish.";
      notifySyncError(error);
      return { success: false, error };
    }
    try {
      await api().request("type=content", {
        method: "POST",
        body: { payload: contentCache },
      });
      return { success: true };
    } catch (err) {
      notifySyncError(err.message, err.status);
      return { success: false, error: err.message };
    }
  }

  function resetContent() {
    return saveContent(deepClone(defaultSiteData));
  }

  function setSectionEnabled(sectionKey, isEnabled) {
    return setSectionsEnabled({ [sectionKey]: !!isEnabled });
  }

  /** Applies several toggles in one save, so concurrent requests can't overwrite each other. */
  function setSectionsEnabled(changes) {
    const data = getContent();
    data.sections = { ...(data.sections || {}) };
    Object.keys(changes).forEach((key) => {
      data.sections[key] = !!changes[key];
    });
    return saveContent(data);
  }

  // -------------------------------------------------------------
  // CRM leads: stored only on the server. Reads require an admin session.
  // -------------------------------------------------------------
  let leadsCache = [];

  async function refreshLeads() {
    const body = await api().request("type=leads");
    leadsCache = Array.isArray(body) ? body : [];
    window.dispatchEvent(
      new CustomEvent("cubit:leadsUpdated", { detail: getLeads() }),
    );
    return getLeads();
  }

  function getLeads() {
    return deepClone(leadsCache);
  }

  /** Public form and admin manual entry. Throws with a user-facing message on failure. */
  async function addLead(lead) {
    if (!serverAvailable()) {
      throw new Error("Inquiries can only be sent when the site is online.");
    }
    const body = await api().request("action=add_lead", {
      method: "POST",
      body: {
        name: (lead.name || "").trim(),
        phone: (lead.phone || "").trim(),
        email: (lead.email || "").trim(),
        service: (lead.service || "").trim(),
        message: (lead.message || "").trim(),
        visit:
          lead.visit ||
          (window.CubitAnalytics
            ? window.CubitAnalytics.getVisitSource()
            : null),
      },
    });
    if (body && body.lead && body.lead.name) {
      leadsCache.unshift(body.lead);
    }
    return body ? body.lead : null;
  }

  async function updateLead(id, changes) {
    const body = await api().request("action=update_lead", {
      method: "POST",
      body: { id, ...changes },
    });
    const index = leadsCache.findIndex((l) => l.id === id);
    if (index !== -1 && body && body.lead) leadsCache[index] = body.lead;
    return body ? body.lead : null;
  }

  function updateLeadStatus(id, status) {
    return updateLead(id, { status });
  }

  function updateLeadNotes(id, notes) {
    return updateLead(id, { notes: typeof notes === "string" ? notes : "" });
  }

  async function deleteLead(id) {
    await api().request("action=delete_lead", { method: "POST", body: { id } });
    leadsCache = leadsCache.filter((l) => l.id !== id);
  }

  function csvCell(value) {
    let text = String(value == null ? "" : value);
    // Prevent spreadsheet formula injection from visitor-submitted text
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  }

  function downloadFile(contents, type, filename) {
    const blob = new Blob([contents], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function exportLeadsCSV() {
    const headers = [
      "Lead ID",
      "Full Name",
      "Phone",
      "Email",
      "Service Required",
      "Status",
      "Date Submitted",
      "Message",
      "Notes",
    ];
    const rows = leadsCache.map((l) =>
      [
        l.id,
        l.name,
        l.phone,
        l.email,
        l.service,
        l.status,
        l.createdAt,
        l.message,
        l.notes,
      ].map(csvCell),
    );
    const csv = [
      headers.map(csvCell).join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");
    downloadFile(
      csv,
      "text/csv;charset=utf-8;",
      `cubit_crm_leads_${new Date().toISOString().slice(0, 10)}.csv`,
    );
  }

  function exportLeadsJSON() {
    downloadFile(
      JSON.stringify(leadsCache, null, 2),
      "application/json",
      `cubit_crm_leads_${new Date().toISOString().slice(0, 10)}.json`,
    );
  }

  window.CubitContentStore = {
    ready,
    getDefaults: () => deepClone(defaultSiteData),
    loadContent,
    getContent,
    saveContent,
    resetContent,
    setSectionEnabled,
    setSectionsEnabled,
    // CRM
    refreshLeads,
    getLeads,
    addLead,
    updateLeadStatus,
    updateLeadNotes,
    deleteLead,
    exportLeadsCSV,
    exportLeadsJSON,
  };
})(window);
