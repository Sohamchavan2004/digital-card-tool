/**
 * Universal Digital Card & Mini CRM - Content & Leads Engine
 * Powers client cards, dynamic section switchboards, branding themes, and CRM inquiries.
 * Content and leads live on the server (api.php); localStorage only caches public content.
 * Requires api_client.js to be loaded first.
 */

(function (window) {
  "use strict";

  const STORAGE_KEY_CONTENT = "cubit_site_content_v2";
  const BACKUP_KEY_CONTENT = "cubit_site_content_backup_v2";

  const defaultSiteData = {
    version: "2.0",
    last_updated: new Date().toISOString(),
    theme: {
      preset: "terracotta", // 'terracotta' | 'obsidian' | 'emerald' | 'royal' | 'sand'
      primaryColor: "#bd6b43",
      accentColor: "#8a4a2a",
      customColor: "#bd6b43",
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
      hours: true,
      testimonials: true,
      lead_form: true,
      appointment: true,
      map: true,
      qr_share: true,
      bottom_dock: true,
    },
    profile: {
      name: "Cubit Homes",
      designation: "Architecture · Interiors · Renovation",
      tagline: "Banao apne sapno ka ghar, ho befikar.",
      location: "Vashi, Navi Mumbai • Turnkey Execution",
      shortLocation: "Sector 26A, Vashi, Navi Mumbai",
      bio: "A room should hold a feeling long before you can name it. We design, craft, and execute bespoke living spaces with our own in-house furniture fabrication workshop in Navi Mumbai.",
      logoUrl: "photos/logo.png",
      appointmentUrl: "https://calendly.com",
      headquarters: "Vashi, Navi Mumbai",
      workshop: "In-House Furniture Facility, Navi Mumbai",
      experience: "10+ Years in Metro Mumbai",
      execution: "Turnkey Single-Point Delivery",
      // "How we work" steps shown on the Studio view (editable in admin)
      process: [
        { title: "Design", caption: "3D concepts & plans" },
        { title: "Craft", caption: "Built in our workshop" },
        { title: "Execute", caption: "Turnkey handover" },
      ],
    },
    social: {
      instagram: "https://instagram.com/cubithomes",
      instagramHandle: "@cubithomes",
      whatsapp: "+918048980741",
      whatsappMessage:
        "Hello Cubit Homes, I came across your digital card and would love to discuss an interior project.",
      phone: "+918048980741",
      phoneDisplay: "+91 80489 80741",
      email: "info@cubithome.com",
      website: "http://cubithomes.in",
      linkedin: "https://linkedin.com/company/cubithomes",
      facebook: "https://facebook.com/cubithomes",
      youtube: "https://youtube.com/@cubithomes",
      mapsUrl:
        "https://maps.google.com/?q=Shop+2+Shiv+Shakti+Apartment+Gaondevi+Maidan+Sector+26A+Vashi+Navi+Mumbai",
    },
    services: [
      {
        id: "interiors",
        num: "01",
        title: "Full-Home Interior Design",
        shortDesc: "Rooms that breathe & live larger",
        desc: "Complete full-home interiors with proportion, natural light, and custom timber joinery, from 3D conceptualization to handover.",
        price: "From ₹1,200 / sq.ft",
        image: "photos/home-1.jpg",
        badge: "Residential",
      },
      {
        id: "renovation",
        num: "02",
        title: "Turnkey Renovation",
        shortDesc: "Reworking tired spaces with light",
        desc: "Re-engineering tired layouts into spacious living spaces while respecting structure and maximizing functional square footage.",
        price: "Custom Estimate",
        image: "photos/reno-1.jpg",
        badge: "Renovation",
      },
      {
        id: "furniture",
        num: "03",
        title: "Bespoke Space-Saving Furniture",
        shortDesc: "Built in our own Navi Mumbai workshop",
        desc: "Precision-engineered space-saving furniture, foldable dining sets, and custom storage fabricated in our dedicated facility.",
        price: "Factory Direct",
        image: "photos/furniture-1.jpg",
        badge: "Bespoke",
      },
      {
        id: "commercial",
        num: "04",
        title: "Commercial & Wellness Spaces",
        shortDesc: "Engineered for performance & brand",
        desc: "Corporate offices, wellness centers, gyms, and retail environments designed for daily high performance and acoustic balance.",
        price: "Turnkey Contract",
        image: "photos/raheja_gym.jpg",
        badge: "Commercial",
      },
    ],
    projects: [
      {
        id: "versova",
        title: "Versova Residence",
        location: "Versova, Mumbai",
        year: "2024",
        category: "2bhk",
        image: "photos/versova.jpg",
        badge: "2 BHK · 820 sq.ft",
        description:
          "Complete full-home transformation turning a tight layout into an airy, sunlit space with custom timber storage and seamless finishes.",
        area: "820 sq.ft",
        materials: "Natural Oak, Microcement & Fluted Glass",
        scope: "Full-Home Interiors & Renovation",
      },
      {
        id: "andheri",
        title: "Andheri Residence",
        location: "Andheri, Mumbai",
        year: "2023",
        category: "3bhk",
        image: "photos/dramyn.jpg",
        badge: "3 BHK · 1,150 sq.ft",
        description:
          "Sophisticated 3 BHK family apartment crafted with bespoke space-saving furniture, tactile lime-wash walls, and acoustic zoning.",
        area: "1,150 sq.ft",
        materials: "Polished Veneer & Ambient Brass",
        scope: "Turnkey Interior Architecture",
      },
      {
        id: "badlapur",
        title: "Godrej Vihaa Residence",
        location: "Badlapur, MMR",
        year: "2023",
        category: "2bhk",
        image: "photos/badlapur.jpg",
        badge: "2 BHK · 710 sq.ft",
        description:
          "Optimized space-efficient 2 BHK interior featuring foldable dining systems and custom modular cabinetry.",
        area: "710 sq.ft",
        materials: "High-density Laminate & Concealed Hardware",
        scope: "Full-Home Interiors & Bespoke Furniture",
      },
      {
        id: "raheja-gym",
        title: "Raheja Gym",
        location: "Worli, Mumbai",
        year: "2022",
        category: "commercial",
        image: "photos/raheja_gym.jpg",
        badge: "Commercial · 2,200 sq.ft",
        description:
          "High-performance fitness center with acoustic baffling, specialized athletic flooring, and zonal illumination.",
        area: "2,200 sq.ft",
        materials: "Acoustic Panels, Steel & Rubber Flooring",
        scope: "Commercial Turnkey Execution",
      },
    ],
    hours: [
      { day: "Monday – Friday", hours: "10:00 AM – 07:30 PM", isClosed: false },
      { day: "Saturday", hours: "10:30 AM – 06:00 PM", isClosed: false },
      { day: "Sunday", hours: "Site Visits by Appointment", isClosed: false },
    ],
    testimonials: [
      {
        id: "test_1",
        name: "Dr. Amyn Merchant",
        location: "Andheri West, Mumbai",
        rating: 5,
        review:
          "Cubit Homes handled our 3 BHK turnkey interior with remarkable precision. Zero surprise costs and delivered 5 days ahead of schedule.",
      },
      {
        id: "test_2",
        name: "Vikram & Radhika Mehta",
        location: "Seawoods, Navi Mumbai",
        rating: 5,
        review:
          "The space-saving furniture engineered in their own workshop made our home feel twice as large. Truly thoughtful architecture.",
      },
    ],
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
      if (body && body.status !== "empty") {
        contentCache = mergeWithDefaults(body);
        writeCache(contentCache);
        window.dispatchEvent(
          new CustomEvent("cubit:contentUpdated", { detail: contentCache }),
        );
      }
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
