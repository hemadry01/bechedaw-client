/** Largest image the imgbb upload endpoint accepts from the app (5 MB). */
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/**
 * Uploads an image file to imgbb and returns its public URL.
 * Same service the seller sign-up form uses for profile images.
 */
export async function uploadImage(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error("Image upload is not configured.");
  }

  const body = new FormData();
  body.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body,
  });

  const result = await response.json();

  if (!response.ok || !result.success || !result.data?.url) {
    throw new Error(result?.message || "Image upload failed.");
  }

  return result.data.url as string;
}
