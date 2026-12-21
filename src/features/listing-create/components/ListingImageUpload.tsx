"use client";

import * as React from "react";
import { ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FieldDescription, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { uploadImage } from "@/lib/upload-image";
import { cn } from "@/lib/utils";
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_ACCEPT,
  MAX_IMAGE_SIZE_MB,
  MAX_LISTING_IMAGES,
} from "../data";
import type { ListingImageDraft } from "../types";
import { LocalImagePreview } from "./LocalImagePreview";

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createImageId(file: File): string {
  return `${file.name}-${file.lastModified}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function createUrlImageId(): string {
  return `url-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

type ListingImageUploadProps = {
  images: ListingImageDraft[];
  onChange: (images: ListingImageDraft[]) => void;
  /** Validation message from the form submit. */
  error?: string;
};

/**
 * Multiple image picker that uploads every accepted file to imgbb right away.
 *
 * A local object URL is shown while the upload runs; on success it is replaced
 * by the public URL that the listings API stores.
 */
function ListingImageUpload({
  images,
  onChange,
  error,
}: ListingImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [urlValue, setUrlValue] = React.useState("");
  const [isDragging, setIsDragging] = React.useState(false);
  const dragDepth = React.useRef(0);

  // Latest images, so concurrent uploads never overwrite each other.
  const imagesRef = React.useRef(images);
  React.useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  function commit(next: ListingImageDraft[]) {
    imagesRef.current = next;
    onChange(next);
  }

  // Revoke any object URLs still alive when the form unmounts.
  React.useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => {
        if (image.url.startsWith("blob:")) URL.revokeObjectURL(image.url);
      });
    };
  }, []);

  function openPicker() {
    inputRef.current?.click();
  }

  async function upload(
    draft: ListingImageDraft,
    file: File
  ): Promise<void> {
    try {
      const remoteUrl = await uploadImage(file);
      const current = imagesRef.current.find((image) => image.id === draft.id);

      // The image may have been removed while the upload was running.
      if (!current) return;

      if (current.url.startsWith("blob:")) URL.revokeObjectURL(current.url);

      commit(
        imagesRef.current.map((image) =>
          image.id === draft.id
            ? { ...image, url: remoteUrl, uploading: false }
            : image
        )
      );
    } catch (uploadError) {
      const current = imagesRef.current.find((image) => image.id === draft.id);

      if (current?.url.startsWith("blob:")) URL.revokeObjectURL(current.url);

      commit(imagesRef.current.filter((image) => image.id !== draft.id));
      setFileError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again."
      );
    }
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return;

    const remaining = MAX_LISTING_IMAGES - imagesRef.current.length;
    if (remaining <= 0) {
      setFileError(
        `You can add up to ${MAX_LISTING_IMAGES} photos per listing.`
      );
      return;
    }

    const incoming = Array.from(fileList);
    const accepted: Array<{ draft: ListingImageDraft; file: File }> = [];
    let rejectedType = 0;
    let rejectedSize = 0;

    for (const file of incoming.slice(0, remaining)) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        rejectedType += 1;
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        rejectedSize += 1;
        continue;
      }
      accepted.push({
        draft: {
          id: createImageId(file),
          name: file.name,
          size: file.size,
          url: URL.createObjectURL(file),
          uploading: true,
        },
        file,
      });
    }

    if (accepted.length) {
      setFileError(null);
      commit([
        ...imagesRef.current,
        ...accepted.map(({ draft }) => draft),
      ]);
      accepted.forEach(({ draft, file }) => {
        void upload(draft, file);
      });
    }

    const problems: string[] = [];
    if (rejectedType) {
      problems.push(
        `${rejectedType} file${rejectedType === 1 ? "" : "s"} skipped (use JPG, PNG or WebP)`
      );
    }
    if (rejectedSize) {
      problems.push(
        `${rejectedSize} file${rejectedSize === 1 ? "" : "s"} over ${MAX_IMAGE_SIZE_MB} MB`
      );
    }
    if (incoming.length > remaining) {
      problems.push(`only ${MAX_LISTING_IMAGES} photos are allowed`);
    }
    if (problems.length) {
      setFileError(`Some files were not added: ${problems.join(", ")}.`);
    }
  }

  function removeImage(id: string) {
    const target = imagesRef.current.find((image) => image.id === id);

    if (target?.url.startsWith("blob:")) URL.revokeObjectURL(target.url);

    setFileError(null);
    commit(imagesRef.current.filter((image) => image.id !== id));
  }

  /** Adds an already-hosted image when the upload service is unavailable. */
  function addImageUrl() {
    const value = urlValue.trim();

    if (!value) return;

    if (imagesRef.current.length >= MAX_LISTING_IMAGES) {
      setFileError(
        `You can add up to ${MAX_LISTING_IMAGES} photos per listing.`
      );
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      setFileError("Enter a valid image URL.");
      return;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      setFileError("Image URL must start with http:// or https://.");
      return;
    }

    if (imagesRef.current.some((image) => image.url === value)) {
      setFileError("That image is already added.");
      return;
    }

    setFileError(null);
    commit([
      ...imagesRef.current,
      {
        id: createUrlImageId(),
        name: parsed.pathname.split("/").filter(Boolean).pop() ?? "Linked image",
        size: 0,
        url: value,
        uploading: false,
      },
    ]);
    setUrlValue("");
  }

  function handleDragEnter(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  }

  function handleDragOver(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault();
  }

  function handleDragLeave(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  }

  function handleDrop(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  }

  const message = error ?? fileError;
  const isUploading = images.some((image) => image.uploading);

  return (
    <div>
      <FieldTitle className="text-sm font-semibold text-ink">
        Item photos{" "}
        <span aria-hidden="true" className="text-brand">
          *
        </span>
      </FieldTitle>

      <input
        ref={inputRef}
        id="listing-images-input"
        name="images"
        type="file"
        multiple
        accept={IMAGE_ACCEPT}
        className="sr-only"
        onChange={(event) => {
          addFiles(event.target.files);
          // Allow picking the same file again after removing it.
          event.target.value = "";
        }}
      />

      <button
        id="listing-image-dropzone"
        type="button"
        onClick={openPicker}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-invalid={Boolean(message)}
        aria-describedby={
          message ? "listing-images-error" : "listing-images-hint"
        }
        className={cn(
          "mt-2 flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-4 text-center transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/25",
          images.length ? "py-5" : "py-8",
          isDragging
            ? "border-brand bg-brand-soft ring-2 ring-brand/15"
            : "border-slate-300 bg-slate-50/60 hover:border-brand/50 hover:bg-brand-soft/60",
          message && "border-destructive/50 bg-destructive/5"
        )}
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand">
          <ImagePlus className="size-5" aria-hidden="true" />
        </span>
        <span className="mt-3 block text-sm font-semibold text-ink">
          {images.length ? "Add more photos" : "Click to upload or drag and drop"}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          JPG, PNG or WebP · up to {MAX_IMAGE_SIZE_MB} MB each ·{" "}
          {images.length}/{MAX_LISTING_IMAGES} added
        </span>
      </button>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Input
          value={urlValue}
          onChange={(event) => setUrlValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addImageUrl();
            }
          }}
          placeholder="Or paste an image URL (https://…)"
          aria-label="Image URL"
          className="h-10 flex-1 rounded-lg bg-white text-sm"
        />
        <Button
          type="button"
          variant="outline"
          onClick={addImageUrl}
          className="h-10 rounded-lg border-slate-200 px-4 text-xs font-semibold text-ink hover:bg-slate-50"
        >
          Add URL
        </Button>
      </div>

      {images.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <li
              key={image.id}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-[#f5f6f8]">
                <LocalImagePreview
                  src={image.url}
                  alt={`Preview of ${image.name}`}
                  className="size-full object-cover"
                />
                {index === 0 && !image.uploading ? (
                  <span className="absolute top-2 left-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand-foreground uppercase shadow-sm">
                    Cover
                  </span>
                ) : null}
                {image.uploading ? (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-ink/45 text-white backdrop-blur-[1px]">
                    <Spinner className="size-4" />
                    <span className="text-[10px] font-semibold">Uploading…</span>
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => removeImage(image.id)}
                  aria-label={`Remove ${image.name}`}
                  className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur transition-colors outline-none hover:bg-destructive focus-visible:ring-3 focus-visible:ring-white/60"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="px-2.5 py-2">
                <p
                  className="truncate text-xs font-medium text-ink"
                  title={image.name}
                >
                  {image.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {image.uploading
                    ? "Uploading…"
                    : image.size > 0
                      ? formatFileSize(image.size)
                      : "Linked image"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {message ? (
        <p
          id="listing-images-error"
          role="alert"
          className="mt-2 text-sm text-destructive"
        >
          {message}
        </p>
      ) : (
        <FieldDescription id="listing-images-hint" className="mt-2">
          The first photo is used as the cover. Show the item from several
          angles.
          {isUploading ? " Wait for the uploads to finish before submitting." : ""}
        </FieldDescription>
      )}
    </div>
  );
}

export { ListingImageUpload };
