/**
 * Cubit Homes - Analytics & Tracking Engine
 *
 * Visitors send single events to api.php (?type=analytics&action=track), which
 * increments shared counters under a file lock. The admin (signed in) reads the
 * shared totals with fetchServerData(). localStorage is only a cache.
 * Requires api_client.js to be loaded first.
 */

(function (window) {
  "use strict";

  const STORAGE_KEY = "cubit_analytics_data_v2";
  const BACKUP_KEY = "cubit_analytics_data_backup_v2";
  const VIEW_SESSION_KEY = "cubit_view_counted";
  const VISIT_SOURCE_KEY = "cubit_visit_source";
  const MAX_EVENTS = 50;
  const TREND_DAYS = 30;

  const SUMMARY_COUNTERS = {
    whatsapp: "whatsapp_inquiries",
    phone_call: "direct_calls",
    vcard: "vcard_downloads",
    email: "email_inquiries",
    directions: "direction_views",
  };

  function createEmptyData() {
    const now = new Date().toISOString();
    return {
      version: "2.0",
      initialized_at: now,
      last_updated: now,
      summary: {
        total_views: 0,
        total_clicks: 0,
        vcard_downloads: 0,
        whatsapp_inquiries: 0,
        direct_calls: 0,
        email_inquiries: 0,
        direction_views: 0,
      },
      clicks_by_item: {},
      daily_trend: [],
      events_log: [],
    };
  }

  function isValidData(data) {
    return !!(
      data &&
      typeof data === "object" &&
      data.summary &&
      data.clicks_by_item
    );
  }

  function canUseServer() {
    return !!(window.CubitApi && window.CubitApi.isAvailable());
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  class CubitAnalytics {
    constructor() {
      // Drop caches from the old version, which held demo figures
      try {
        localStorage.removeItem("cubit_analytics_data_v1");
        localStorage.removeItem("cubit_analytics_data_backup_v1");
      } catch (e) {
        // Storage unavailable
      }
      this.data = this.loadDataSafely();
    }

    loadDataSafely() {
      for (const key of [STORAGE_KEY, BACKUP_KEY]) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key));
          if (isValidData(parsed)) return parsed;
        } catch (err) {
          console.warn(`[Analytics] Could not read ${key}.`, err);
        }
      }
      const fresh = createEmptyData();
      this.saveDataSafely(fresh);
      return fresh;
    }

    /** Writes the local cache only. Shared server data changes via events or pushToServer(). */
    saveDataSafely(dataToSave) {
      try {
        dataToSave.last_updated =
          dataToSave.last_updated || new Date().toISOString();
        const serialized = JSON.stringify(dataToSave);
        localStorage.setItem(STORAGE_KEY, serialized);
        localStorage.setItem(BACKUP_KEY, serialized);
        return true;
      } catch (err) {
        console.error("[Analytics] Failed to save local analytics cache.", err);
        return false;
      }
    }

    /**
     * How this visitor arrived, captured once per session from the landing page:
     * the external referrer and an optional ?utm_source= / ?src= tag (e.g. ?src=qr on printed cards).
     * The server derives IP and device itself.
     */
    getVisitSource() {
      try {
        const cached = JSON.parse(sessionStorage.getItem(VISIT_SOURCE_KEY));
        if (cached) return cached;
      } catch (e) {
        // Not cached yet or storage unavailable
      }
      const params = new URLSearchParams(window.location.search);
      const visit = {
        referrer: (document.referrer || "").slice(0, 300),
        tag: (
          params.get("utm_source") ||
          params.get("src") ||
          params.get("ref") ||
          ""
        ).slice(0, 40),
      };
      try {
        sessionStorage.setItem(VISIT_SOURCE_KEY, JSON.stringify(visit));
      } catch (e) {
        // Storage unavailable; the source is re-read on each page load
      }
      return visit;
    }

    sendEvent(payload) {
      if (!canUseServer()) return;
      payload.visit = this.getVisitSource();
      // keepalive lets the request finish when the click opens WhatsApp/tel/mailto
      window.CubitApi.request("type=analytics&action=track", {
        method: "POST",
        body: payload,
        keepalive: true,
      }).catch(() => {
        // Visitors are not shown tracking failures
      });
    }

    getTodayTrendRow() {
      if (!Array.isArray(this.data.daily_trend)) this.data.daily_trend = [];
      const trend = this.data.daily_trend;
      const today = todayKey();
      let row = trend[trend.length - 1];
      if (!row || row.date !== today) {
        row = { date: today, views: 0, clicks: 0 };
        trend.push(row);
        if (trend.length > TREND_DAYS)
          trend.splice(0, trend.length - TREND_DAYS);
      }
      return row;
    }

    trackClick(itemId, itemName, category = "General") {
      if (!itemId) return;
      const now = new Date().toISOString();
      const device = window.innerWidth <= 600 ? "Mobile" : "Desktop";
      const summary = this.data.summary;

      summary.total_clicks = (summary.total_clicks || 0) + 1;
      const counterKey = SUMMARY_COUNTERS[itemId];
      if (counterKey) summary[counterKey] = (summary[counterKey] || 0) + 1;
      this.getTodayTrendRow().clicks += 1;

      const items = this.data.clicks_by_item;
      if (!items[itemId]) {
        items[itemId] = { name: itemName || itemId, category, clicks: 0 };
      }
      items[itemId].clicks += 1;
      items[itemId].last_clicked = now;

      if (!Array.isArray(this.data.events_log)) this.data.events_log = [];
      this.data.events_log.unshift({
        timestamp: now,
        event: "click",
        item: items[itemId].name,
        category,
        device,
      });
      this.data.events_log.length = Math.min(
        this.data.events_log.length,
        MAX_EVENTS,
      );

      this.data.last_updated = now;
      this.saveDataSafely(this.data);
      this.sendEvent({
        event: "click",
        id: itemId,
        name: itemName || itemId,
        category,
      });
    }

    /** Counts one card view per browser session, so refreshes don't inflate it. */
    trackView() {
      try {
        if (sessionStorage.getItem(VIEW_SESSION_KEY)) return;
        sessionStorage.setItem(VIEW_SESSION_KEY, "1");
      } catch (e) {
        // sessionStorage unavailable (private mode); count the view anyway
      }
      this.data.summary.total_views = (this.data.summary.total_views || 0) + 1;
      this.getTodayTrendRow().views += 1;
      this.data.last_updated = new Date().toISOString();
      this.saveDataSafely(this.data);
      this.sendEvent({ event: "view" });
    }

    getData() {
      this.data = this.loadDataSafely();
      return this.data;
    }

    /**
     * Fetches shared totals (admin session required).
     * Resolves to { data, source: 'server' | 'local', error?, status? }.
     */
    async fetchServerData() {
      if (!canUseServer()) return { data: this.getData(), source: "local" };
      try {
        const body = await window.CubitApi.request("type=analytics");
        const data = body && body.status === "empty" ? createEmptyData() : body;
        if (!isValidData(data)) throw new Error("Unexpected analytics format");
        this.data = data;
        this.saveDataSafely(data);
        return { data, source: "server" };
      } catch (err) {
        console.warn(
          "[Analytics] Server analytics unavailable, showing local cache.",
          err,
        );
        return {
          data: this.getData(),
          source: "local",
          error: true,
          status: err.status,
        };
      }
    }

    /** Replaces the shared server file. Admin restore only. */
    async pushToServer(dataToSave) {
      if (!canUseServer()) return false;
      try {
        await window.CubitApi.request("type=analytics", {
          method: "POST",
          body: { payload: dataToSave },
        });
        return true;
      } catch (err) {
        console.error("[Analytics] Could not push analytics to server.", err);
        return false;
      }
    }

    async restoreJSONBackup(jsonString) {
      try {
        const parsed =
          typeof jsonString === "string" ? JSON.parse(jsonString) : jsonString;
        if (
          !isValidData(parsed) ||
          typeof parsed.summary.total_clicks !== "number"
        ) {
          throw new Error(
            "Invalid backup: summary or clicks_by_item is missing.",
          );
        }
        this.data = parsed;
        this.saveDataSafely(parsed);
        const synced = await this.pushToServer(parsed);
        return { success: true, synced };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
  }

  window.CubitAnalytics = new CubitAnalytics();
})(window);
