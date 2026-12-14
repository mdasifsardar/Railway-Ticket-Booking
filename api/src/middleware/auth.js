import { ObjectId } from "mongodb";

import { db } from "../config/db.js";

const SESSION_COOKIE = "better-auth.session_token";
const SECURE_SESSION_COOKIE = `__Secure-${SESSION_COOKIE}`;

function readCookie(cookieHeader, name) {
  if (!cookieHeader) {
    return null;
  }

  for (const cookie of cookieHeader.split(";")) {
    const [key, ...rest] = cookie.trim().split("=");

    if (key === name) {
      return decodeURIComponent(rest.join("="));
    }
  }

  return null;
}

// better-auth signs the cookie as "token.signature"; the database keeps only
// the token, so the signature part is dropped here.
function readSessionToken(cookieHeader) {
  const cookie =
    readCookie(cookieHeader, SESSION_COOKIE) ||
    readCookie(cookieHeader, SECURE_SESSION_COOKIE);

  return cookie ? cookie.split(".")[0] : null;
}

function sendAuthError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

export async function authenticate(req, res, next) {
  try {
    const token = readSessionToken(req.headers.cookie);

    if (!token) {
      sendAuthError(res, 401, "UNAUTHENTICATED", "Please sign in to continue.");
      return;
    }

    const session = await db.collection("session").findOne({ token });

    if (!session || session.expiresAt <= new Date()) {
      sendAuthError(res, 401, "UNAUTHENTICATED", "Please sign in to continue.");
      return;
    }

    const userId = String(session.userId);

    if (!ObjectId.isValid(userId)) {
      sendAuthError(res, 401, "UNAUTHENTICATED", "Please sign in to continue.");
      return;
    }

    const user = await db
      .collection("user")
      .findOne({ _id: new ObjectId(userId) });

    if (!user) {
      sendAuthError(res, 401, "UNAUTHENTICATED", "Please sign in to continue.");
      return;
    }

    if (user.isActive === false) {
      sendAuthError(
        res,
        401,
        "ACCOUNT_INACTIVE",
        "This account is deactivated.",
      );
      return;
    }

    req.user = { id: userId, role: user.role ?? "passenger" };
    next();
  } catch (error) {
    console.error("Could not read the session:", error);
    sendAuthError(res, 500, "INTERNAL", "Could not read the session.");
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      sendAuthError(res, 401, "UNAUTHENTICATED", "Please sign in to continue.");
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendAuthError(
        res,
        403,
        "FORBIDDEN",
        "Your role is not allowed to do this.",
      );
      return;
    }

    next();
  };
}
