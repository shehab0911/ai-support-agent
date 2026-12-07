import { getStaffConversations } from "@/lib/storage";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

function safeEqual(left: string, right: string): boolean {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

function authorize(request: Request): Response | undefined {
  if (process.env.NODE_ENV !== "production") return undefined;

  const username = process.env.STAFF_USERNAME;
  const password = process.env.STAFF_PASSWORD;
  if (!username || !password) {
    return Response.json({ error: "Staff access is not configured." }, { status: 503 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const [scheme, encoded] = authorization.split(" ", 2);
  if (scheme?.toLowerCase() !== "basic" || !encoded) {
    return Response.json(
      { error: "Staff sign-in is required." },
      { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Tidewell staff", charset="UTF-8"' } },
    );
  }

  let credentials: string;
  try {
    credentials = Buffer.from(encoded, "base64").toString("utf8");
  } catch {
    credentials = "";
  }
  const separator = credentials.indexOf(":");
  const providedUsername = separator >= 0 ? credentials.slice(0, separator) : "";
  const providedPassword = separator >= 0 ? credentials.slice(separator + 1) : "";
  if (!safeEqual(providedUsername, username) || !safeEqual(providedPassword, password)) {
    return Response.json({ error: "Username or password is not correct." }, { status: 401 });
  }
}

export async function GET(request: Request): Promise<Response> {
  const unauthorized = authorize(request);
  if (unauthorized) return unauthorized;
  try {
    const conversations = await getStaffConversations();
    return Response.json({ conversations });
  } catch {
    return Response.json({ error: "Staff records are temporarily unavailable." }, { status: 503 });
  }
}