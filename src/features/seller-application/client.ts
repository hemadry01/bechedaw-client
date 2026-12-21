import type {
  SellerApplication,
  SellerApplicationStatus,
  SellerApplicationValues,
} from "./types";

type ApiPayload<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

async function readPayload<T>(response: Response): Promise<ApiPayload<T>> {
  return (await response.json().catch(() => ({}))) as ApiPayload<T>;
}

function networkError(): string {
  return "Unable to reach the seller application service. Please try again.";
}

/** Submits a seller application for the signed-in user. */
export async function submitSellerApplication(
  values: SellerApplicationValues
): Promise<{ application?: SellerApplication; error?: string }> {
  try {
    const response = await fetch("/api/seller-applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const payload = await readPayload<SellerApplication>(response);

    if (!response.ok || payload.success === false) {
      return {
        error: payload.message ?? "Could not submit your seller application.",
      };
    }

    return { application: payload.data };
  } catch {
    return { error: networkError() };
  }
}

/** Returns the signed-in user's seller applications. */
export async function fetchMySellerApplications(): Promise<{
  applications: SellerApplication[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/seller-applications/me", {
      cache: "no-store",
    });
    const payload = await readPayload<SellerApplication[]>(response);

    if (!response.ok || payload.success === false) {
      return {
        applications: [],
        error: payload.message ?? "Could not load your seller application.",
      };
    }

    return { applications: payload.data ?? [] };
  } catch {
    return { applications: [], error: networkError() };
  }
}

/** Returns every seller application (admin only). */
export async function fetchSellerApplications(): Promise<{
  applications: SellerApplication[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/seller-applications", {
      cache: "no-store",
    });
    const payload = await readPayload<SellerApplication[]>(response);

    if (!response.ok || payload.success === false) {
      return {
        applications: [],
        error: payload.message ?? "Could not load seller applications.",
      };
    }

    return { applications: payload.data ?? [] };
  } catch {
    return { applications: [], error: networkError() };
  }
}

/** Approves or rejects an application (admin only). */
export async function decideSellerApplication(
  id: string,
  status: Extract<SellerApplicationStatus, "approved" | "rejected">
): Promise<{ error?: string }> {
  try {
    const response = await fetch(
      `/api/seller-applications/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );
    const payload = await readPayload<unknown>(response);

    if (!response.ok || payload.success === false) {
      return {
        error: payload.message ?? "Could not update the application.",
      };
    }

    return {};
  } catch {
    return { error: networkError() };
  }
}
