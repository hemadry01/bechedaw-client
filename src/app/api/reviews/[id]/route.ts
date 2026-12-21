import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callReviewsApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/review/server";

type ReviewUpdateBody = {
  rating?: unknown;
  comment?: unknown;
  hidden?: unknown;
};

/** Updates a review's rating, comment, or visibility (admin only). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as
    | ReviewUpdateBody
    | null;
  const update: { rating?: number; comment?: string; hidden?: boolean } = {};

  if (body?.rating !== undefined && body?.rating !== null) {
    const rating = Number(body.rating);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be a whole number from 1 to 5.",
        },
        { status: 400 }
      );
    }

    update.rating = rating;
  }

  if (typeof body?.comment === "string") {
    update.comment = body.comment.trim();
  }

  if (body?.hidden !== undefined) {
    if (typeof body.hidden !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Hidden must be true or false." },
        { status: 400 }
      );
    }

    update.hidden = body.hidden;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json(
      { success: false, message: "Nothing to update." },
      { status: 400 }
    );
  }

  const { id } = await params;

  try {
    const { payload, status } = await callReviewsApi(
      `/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the review service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}

/** Deletes a review (admin only). */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;

  try {
    const { payload, status } = await callReviewsApi(
      `/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the review service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
