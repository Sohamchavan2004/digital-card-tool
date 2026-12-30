/**
 * Stelanore Stela Care - Content Store & CRM Engine
 * Manages dynamic brand settings, executive team, switchboard toggles, and CRM leads.
 */
(function (window) {
  "use strict";

  const STORAGE_KEY_CONTENT = "stelanore_content_cache_v8";
  try {
    localStorage.removeItem("stelanore_content_cache");
    localStorage.removeItem("stelanore_content_cache_v2");
    localStorage.removeItem("stelanore_content_cache_v3");
    localStorage.removeItem("stelanore_content_cache_v4");
    localStorage.removeItem("stelanore_content_cache_v5");
    localStorage.removeItem("stelanore_content_cache_v6");
    localStorage.removeItem("stelanore_content_cache_v7");
  } catch (_) {}

  const defaultContent = {
    version: "2.0",
    last_updated: new Date().toISOString(),
    brand: {
      name: "Stelanore Stela Care",
      company: "Stelanore Global Ventures",
      tagline: "Herbal and natural & beauty care · Since 1997",
      established: "1997",
      description: "Herbal and Natural Cosmetics, Skin Care, Henna & Export Range",
      gstn: "",
      address: "Cyber One (Green Scape), 1404, 14th Floor, Sector 30A, Vashi, Navi Mumbai – 400703, Maharashtra, India",
      hours: "Mon–Sat, 10:00am–6:00pm · Closed on Sundays",
      mapsUrl: "https://www.google.com/maps/place/Stelanore+Global+Ventures/@19.0676352,72.9903246,17z/data=!3m1!4b1!4m6!3m5!1s0x3be7c12cb88cc2d5:0x71e8d775841a80cf!8m2!3d19.0676352!4d72.9928995!16s%2Fg%2F11swwv7lv3?entry=ttu&g_ep=EgoyMDI2MTExMC4wIKXMDSoASAFQAw%3D%3D",
      website: "https://stelacare.com/"
    },
    sections: {
      executive_switcher: true,
      stats_strip: true,
      bento_tiles: true,
      brochure_view: true,
      about_view: true,
      contact_view: true,
      inquiry_form: true,
      social_links: true
    },
    stats: [
      { val: "1997", lbl: "Established" },
      { val: "Herbal", lbl: "& Natural" },
      { val: "Manufacturer", lbl: "& Exporters" }
    ],
    executives: [
      {
        id: "asha",
        first: "Asha",
        last: "Agarwal",
        role: "Founder and Managing Director",
        tag: "Founder",
        tel: "+919867624097",
        disp: "+91 98676 24097",
        email: "asha@stelanore.com",
        avatar: "photos/asha-avatar.jpg",
        photo: "photos/asha.jpg",
        bio: "Founded Stelanore in 1997 with a pioneering vision for herbal and natural wellness and chemical-free cosmetics. Leading formulation development, ethical sourcing, and manufacturing excellence for over 27 years."
      },
      {
        id: "khushi",
        first: "Khushi",
        last: "Agarwal",
        role: "Managing Director",
        tag: "Director",
        tel: "+917021420595",
        disp: "+91 70214 20595",
        email: "khushi@stelanore.com",
        avatar: "photos/khushi-avatar.jpg",
        photo: "photos/khushi.jpg",
        bio: "Leading international brand strategy, contemporary clean-beauty expansions, and global marketing. Fusing heritage herbal and natural principles with modern aesthetic standards across export territories."
      },
      {
        id: "dhruv",
        first: "Dhruv",
        last: "Devani",
        role: "Export Sales Manager",
        tag: "Sales",
        tel: "+919326448370",
        disp: "+91 93264 48370",
        email: "exportsales@stelanore.com",
        avatar: "photos/dhruv-avatar.jpg",
        photo: "photos/dhruv.jpg",
        bio: "Directs global supply chains, international shipping, export documentation, and partner accounts for distributors across the Middle East, Africa, Europe, and Asia."
      }
    ],
    social: {
      instagram: "https://www.instagram.com/stelanore.in/",
      instagramCare: "https://www.instagram.com/stelacare.in?vrfl=MTV0dXpvYnY5a2VsYg==",
      facebook: "https://www.facebook.com/stelanorebeautyproducts",
      linkedin: "https://www.linkedin.com/company/stelanore/",
      website: "https://stelacare.com/",
      phone1: "+91 98676 24097",
      phone1Raw: "+919867624097",
      phone2: "+91 93264 48370",
      phone2Raw: "+919326448370",
      email1: "contact@stelanore.com",
      email2: "stelanore@gmail.com"
    },
    brochure: {
      title: "Brochure 2026",
      subtitle: "Herbal and Natural Cosmetics, Skin Care, Henna & Export Range",
      pages: "2 Official Brochures · Export Range",
      pdfUrl: "Stelanore-Stela-Care-Brochure-2026.pdf",
      coverImg: "photos/brochure-cover.jpg"
    }
  };

  let currentContent = defaultContent;
  let cachedLeads = [];

  function canUseServer() {
    return !!(window.StelanoreApi && window.StelanoreApi.isAvailable());
  }

  async function init() {
    let loaded = null;
    if (canUseServer()) {
      try {
        const res = await window.StelanoreApi.request("type=content");
        if (res && res.brand) {
          loaded = res;
          try {
            localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(res));
          } catch (_) {}
        }
      } catch (e) {
        console.warn("Could not fetch remote content:", e.message);
      }
    }
    if (!loaded) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CONTENT);
        if (stored) loaded = JSON.parse(stored);
      } catch (_) {}
    }
    currentContent = Object.assign({}, defaultContent, loaded || {});
    if (currentContent.executives) {
      currentContent.executives.forEach(function (e) {
        if (e.id === "dhruv") {
          if (!e.avatar) e.avatar = "photos/dhruv-avatar.jpg";
          if (!e.photo) e.photo = "photos/dhruv.jpg";
        }
      });
    }
    return currentContent;
  }

  const readyPromise = init();

  function getContent() {
    return currentContent;
  }

  async function saveContent(payload) {
    currentContent = payload;
    try {
      localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(payload));
    } catch (_) {}

    if (canUseServer()) {
      return await window.StelanoreApi.request("type=content", {
        method: "POST",
        body: { payload },
      });
    }
    return { status: "success", localOnly: true };
  }

  async function fetchLeads() {
    if (!canUseServer()) return cachedLeads;
    try {
      const leads = await window.StelanoreApi.request("type=leads");
      cachedLeads = Array.isArray(leads) ? leads : [];
      return cachedLeads;
    } catch (e) {
      console.warn("Leads fetch error:", e.message);
      return cachedLeads;
    }
  }

  async function addLead(leadData) {
    if (canUseServer()) {
      return await window.StelanoreApi.request("action=add_lead", {
        method: "POST",
        body: leadData,
      });
    }
    const newLead = Object.assign({
      id: "lead_" + Date.now(),
      createdAt: new Date().toISOString(),
      status: "new",
      notes: ""
    }, leadData);
    cachedLeads.unshift(newLead);
    return { status: "success", lead: newLead };
  }

  async function updateLead(id, status, notes) {
    if (canUseServer()) {
      const res = await window.StelanoreApi.request("action=update_lead", {
        method: "POST",
        body: { id, status, notes },
      });
      const idx = cachedLeads.findIndex(l => l.id === id);
      if (idx !== -1 && res.lead) cachedLeads[idx] = res.lead;
      return res;
    }
    const idx = cachedLeads.findIndex(l => l.id === id);
    if (idx !== -1) {
      if (status !== null) cachedLeads[idx].status = status;
      if (notes !== null) cachedLeads[idx].notes = notes;
      return { status: "success", lead: cachedLeads[idx] };
    }
    throw new Error("Lead not found");
  }

  async function deleteLead(id) {
    if (canUseServer()) {
      await window.StelanoreApi.request("action=delete_lead", {
        method: "POST",
        body: { id },
      });
    }
    cachedLeads = cachedLeads.filter(l => l.id !== id);
    return { status: "success" };
  }

  window.StelanoreContentStore = {
    ready: readyPromise,
    getContent,
    saveContent,
    fetchLeads,
    addLead,
    updateLead,
    deleteLead,
  };
})(window);

