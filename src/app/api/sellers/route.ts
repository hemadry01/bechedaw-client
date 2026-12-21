import { NextResponse } from "next/server";

import { auth, db } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

/**
 * Admin: seller accounts a listing can be created for.
 * Emails are only returned to an authenticated admin.
 */
export async function GET(request: Request) {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view seller accounts." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can view seller accounts." },
      { status: 403 }
    );
  }

  try {
    const sellers = await db
      .collection("user")
      .find({ role: { $regex: /^sell(er)?$/i } })
      .project({ _id: 1, name: 1, email: 1 })
      .toArray();

    return NextResponse.json({ success: true, data: sellers });
  } catch {
    return NextResponse.json(
      { success: false, message: "Seller accounts could not be loaded." },
      { status: 502 }
    );
  }
}
