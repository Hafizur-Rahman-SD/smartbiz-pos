import { readBackendHealth } from "../../../lib/backend-health.js";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await readBackendHealth();
  return Response.json({ status }, {
    status: status === "UP" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
