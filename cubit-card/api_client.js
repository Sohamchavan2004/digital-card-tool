/**
 * Shared client for api.php. Adds the admin CSRF token to writes, applies a timeout,
 * and turns non-2xx responses into errors with a safe, user-facing message.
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
        "The server is not available. Open this page through http://localhost.",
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
          : "Could not reach the server. Check your connection.",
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
      // Non-JSON response; handled below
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

  window.CubitApi = {
    request,
    isAvailable,
    setCsrfToken(token) {
      csrfToken = token || "";
    },
  };
})(window);
