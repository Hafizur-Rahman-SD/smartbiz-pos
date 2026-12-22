const defaultOrigin = "http://127.0.0.1:8080";

export async function readBackendHealth() {
  try {
    const url = new URL("/actuator/health/readiness", process.env.SMARTBIZ_API_ORIGIN ?? defaultOrigin);
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(2500),
    });
    if (response.ok && (await response.json()).status === "UP") return "UP";
  } catch {
    // The workspace and its health route share the same unavailable state.
  }
  return "DOWN";
}
