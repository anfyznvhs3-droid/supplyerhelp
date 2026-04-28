import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export type SessionRole = "guest" | "supplier" | "internal";

type AuthenticatedSessionRole = Exclude<SessionRole, "guest">;

type SessionCookieData = {
  role?: AuthenticatedSessionRole;
  supplierId?: string;
  partKey?: string;
};

export type SessionState =
  | { role: "guest" }
  | { role: "internal" }
  | {
      role: "supplier";
      supplierId: string;
      partKey: string;
    };

const SESSION_COOKIE_NAME = "supplier-lot-portal-session";

function getSessionPassword() {
  const password = process.env.SESSION_PASSWORD;

  if (!password || password.length < 32) {
    throw new Error("SESSION_PASSWORD must be set to at least 32 characters.");
  }

  return password;
}

async function getSession() {
  return getIronSession<SessionCookieData>(await cookies(), {
    cookieName: SESSION_COOKIE_NAME,
    password: getSessionPassword(),
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    },
  });
}

export function getRedirectPathForSession(session: SessionState) {
  switch (session.role) {
    case "supplier":
      return "/supplier";
    case "internal":
      return "/internal";
    default:
      return "/login";
  }
}

export async function readSession(): Promise<SessionState> {
  const session = await getSession();

  if (session.role === "internal") {
    return { role: "internal" };
  }

  if (session.role === "supplier" && session.supplierId && session.partKey) {
    return {
      role: "supplier",
      supplierId: session.supplierId,
      partKey: session.partKey,
    };
  }

  return { role: "guest" };
}

export async function createSupplierSession({
  supplierId,
  partKey,
}: {
  supplierId: string;
  partKey: string;
}) {
  const session = await getSession();

  session.role = "supplier";
  session.supplierId = supplierId;
  session.partKey = partKey;

  await session.save();
}

export async function createInternalSession() {
  const session = await getSession();

  session.role = "internal";
  delete session.supplierId;
  delete session.partKey;

  await session.save();
}

export async function clearSession() {
  const session = await getSession();
  session.destroy();
}
