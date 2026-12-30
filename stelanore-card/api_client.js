/**
 * Stelanore Stela Care - API Client for api.php
 * Handles CSRF tokens, timeout, credentials, and normalized error responses.
 */
(function (window) {
  "use strict";

  const ENDPOINT = "api.php";
  const TIMEOUT_MS = 10000;
  let csrfToken = "";

  function isAvailable() {
    return (
      typeof window.fetch === "function" &&
      window.location.protocol.startsWith("http")
    );
  }

  async function request(
    query,
    { method = "GET", body, keepalive = false } = {},
  ) {
    if (!isAvailable()) {
      const offline = new Error(
        "Server storage unavailable. Open this page through http://localhost/stelanore-card/.",
      );
      offline.status = 0;
      throw offline;
    }

    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (method !== "GET" && csrfToken) headers["X-CSRF-Token"] = csrfToken;

    const controller = new AbortController();
    const timer = keepalive
      ? null
      : setTimeout(() => controller.abort(), TIMEOUT_MS);

    let res;
    try {
      res = await fetch(`${ENDPOINT}?${query}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        credentials: "same-origin",
        cache: "no-store",
        keepalive,
        signal: keepalive ? undefined : controller.signal,
      });
    } catch (err) {
      const failure = new Error(
        err.name === "AbortError"
          ? "The server took too long to respond."
          : "Could not reach the server. Please check your connection.",
      );
      failure.status = 0;
      throw failure;
    } finally {
      if (timer) clearTimeout(timer);
    }

    let data = null;
    try {
      data = await res.json();
    } catch (e) {
      // Non-JSON response
    }

    if (!res.ok) {
      const error = new Error(
        (data && data.message) || `Request failed (${res.status}).`,
      );
      error.status = res.status;
      throw error;
    }
    return data;
  }

  window.StelanoreApi = {
    request,
    isAvailable,
    setCsrfToken(token) {
      csrfToken = token || "";
    },
  };
})(window);

