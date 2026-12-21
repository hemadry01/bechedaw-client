import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth, db } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";
import type { SellerApplication } from "@/features/seller-application/types";

const API_BASE_URL = process.env.BASE_URL;

function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The seller application service is unavailable." },
    { status: 502 }
  );
}

function toObjectId(value: string) {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

/**
 * Approves or rejects a seller application (admin only).
 * Approving promotes the applicant to the SELL role; rejecting leaves them
 * as a buyer so they can apply again.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to review seller applications." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can review seller applications." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    status?: unknown;
  } | null;
  const status = body?.status;

  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json(
      { success: false, message: "Status must be approved or rejected." },
      { status: 400 }
    );
  }

  const { id } = await params;

  try {
    // Find the application first so the applicant's role can be updated from
    // the trusted server-side record rather than a client-supplied user id.
    const listResponse = await fetch(
      `${API_BASE_URL}/api/v1/seller-application`,
      { headers: { Accept: "application/json" }, cache: "no-store" }
    );
    const listPayload = (await listResponse.json().catch(() => null)) as {
      data?: SellerApplication[];
    } | null;
    const application = (listPayload?.data ?? []).find(
      (item) => String(item._id) === id
    );

    if (!application) {
      return NextResponse.json(
        { success: false, message: "Seller application not found." },
        { status: 404 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/v1/seller-application/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );
    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!response.ok || payload?.success === false) {
      return NextResponse.json(
        payload ?? {
          success: false,
          message: "Unexpected response from the seller application service.",
        },
        { status: response.status }
      );
    }

    const applicantId = toObjectId(String(application.userId));

    if (applicantId) {
      await db.collection("user").updateOne(
        { _id: applicantId },
        {
          $set:
            status === "approved"
              ? { role: "SELL", sellerStatus: "APPROVED" }
              : { sellerStatus: "REJECTED" },
        }
      );
    }

    return NextResponse.json(payload);
  } catch {
    return serviceUnavailable();
  }
}
