/**
 * Stelanore Stela Care - Analytics & Tracking Engine
 * Sends interaction metrics to api.php (?type=analytics&action=track).
 * Features silent client-side approximate geolocation (0 permission popups).
 */
(function (window) {
  "use strict";

  const STORAGE_KEY = "stelanore_analytics_cache";
  const VIEW_SESSION_KEY = "stelanore_view_recorded";
  const VISIT_SOURCE_KEY = "stelanore_visit_source";
  const GEO_SESSION_KEY = "stelanore_client_geo";

  let cachedGeo = null;
  try {
    const rawGeo = sessionStorage.getItem(GEO_SESSION_KEY);
    if (rawGeo) cachedGeo = JSON.parse(rawGeo);
  } catch (_) {}

  // Silent approximate geolocation via CORS HTTPS endpoints (0 browser permission prompts)
  async function resolveApproxGeo() {
    if (cachedGeo && cachedGeo.city && cachedGeo.country) {
      return cachedGeo;
    }

    const providers = [
      {
        url: "https://ipwho.is/",
        parse: (d) => (d && d.success) ? {
          city: d.city || "",
          region: d.region || "",
          country: d.country || "",
          country_code: d.country_code || "",
          postal: d.postal || "",
          isp: (d.connection && d.connection.isp) ? d.connection.isp : "",
          formatted: [d.city, d.region, d.country].filter(Boolean).join(", ")
        } : null
      },
      {
        url: "https://freeipapi.com/api/json/",
        parse: (d) => (d && d.countryName) ? {
          city: d.cityName || "",
          region: d.regionName || "",
          country: d.countryName || "",
          country_code: d.countryCode || "",
          postal: d.zipCode || "",
          isp: "",
          formatted: [d.cityName, d.regionName, d.countryName].filter(Boolean).join(", ")
        } : null
      }
    ];

    for (const p of providers) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(p.url, { signal: controller.signal, cache: "force-cache" });
        clearTimeout(timeoutId);
        if (res.ok) {
          const json = await res.json();
          const parsed = p.parse(json);
          if (parsed && parsed.city && parsed.country) {
            cachedGeo = parsed;
            try {
              sessionStorage.setItem(GEO_SESSION_KEY, JSON.stringify(parsed));
            } catch (_) {}
            return parsed;
          }
        }
      } catch (_) {}
    }
    return null;
  }

  // Pre-fetch Geo silently in the background
  resolveApproxGeo();

  function canUseServer() {
    return !!(window.StelanoreApi && window.StelanoreApi.isAvailable());
  }

  function getVisitContext() {
    let source = "";
    try {
      source = sessionStorage.getItem(VISIT_SOURCE_KEY) || "";
    } catch (_) {}

    if (!source) {
      const params = new URLSearchParams(window.location.search);
      const tag = params.get("src") || params.get("utm_source") || params.get("ref") || "";
      source = tag;
      try {
        if (source) sessionStorage.setItem(VISIT_SOURCE_KEY, source);
      } catch (_) {}
    }

    let tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (_) {}

    let lang = "";
    try {
      lang = navigator.language || navigator.userLanguage || "";
    } catch (_) {}

    return {
      tag: source,
      referrer: document.referrer || "",
      tz: tz,
      lang: lang,
      geo: cachedGeo || null,
    };
  }

  async function recordView() {
    let alreadyCounted = false;
    try {
      alreadyCounted = !!sessionStorage.getItem(VIEW_SESSION_KEY);
    } catch (_) {}

    if (alreadyCounted) return;

    try {
      sessionStorage.setItem(VIEW_SESSION_KEY, "1");
    } catch (_) {}

    if (!canUseServer()) return;

    // Give approximate Geo up to 600ms to resolve silently before sending view
    if (!cachedGeo) {
      try {
        await Promise.race([
          resolveApproxGeo(),
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch (_) {}
    }

    window.StelanoreApi.request("type=analytics&action=track", {
      method: "POST",
      body: {
        event: "view",
        visit: getVisitContext(),
      },
      keepalive: true,
    }).catch(() => {});
  }

  function trackClick(id, name, category) {
    if (!id || !canUseServer()) return;

    window.StelanoreApi.request("type=analytics&action=track", {
      method: "POST",
      body: {
        event: "click",
        id: String(id),
        name: name || id,
        category: category || "General",
        visit: getVisitContext(),
      },
      keepalive: true,
    }).catch(() => {});
  }

  async function fetchServerData() {
    if (!canUseServer()) return null;
    try {
      const data = await window.StelanoreApi.request("type=analytics");
      if (data && typeof data === "object" && data.summary) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (_) {}
        return data;
      }
    } catch (e) {
      console.warn("Analytics fetch failed:", e);
    }
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch (_) {
      return null;
    }
  }

  window.StelanoreAnalytics = {
    recordView,
    trackClick,
    fetchServerData,
  };

  // Record initial view on page load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", recordView);
  } else {
    recordView();
  }
})(window);
