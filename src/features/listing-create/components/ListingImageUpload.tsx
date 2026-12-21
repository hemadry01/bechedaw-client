"use client";

import * as React from "react";
import { ImagePlus, X } from "lucide-react";

import {
  FieldDescription,
  FieldTitle,
} from "@/components/ui/field";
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

type ListingImageUploadProps = {
  images: ListingImageDraft[];
  onChange: (images: ListingImageDraft[]) => void;
  /** Validation message from the form submit. */
  error?: string;
};

/**
 * Multiple image picker with local previews and remove buttons.
 *
 * Files never leave the browser in Phase 1: object URLs are only used to
 * preview the selection. Phase 2 swaps this for the real upload flow.
 */
function ListingImageUpload({
  images,
  onChange,
  error,
}: ListingImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const dragDepth = React.useRef(0);

  // Keep the latest images available to the unmount cleanup.
  const imagesRef = React.useRef(images);
  React.useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Revoke any object URLs still alive when the form unmounts.
  React.useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    };
  }, []);

  function openPicker() {
    inputRef.current?.click();
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return;

    const remaining = MAX_LISTING_IMAGES - images.length;
    if (remaining <= 0) {
      setFileError(
        `You can add up to ${MAX_LISTING_IMAGES} photos per listing.`
      );
      return;
    }

    const incoming = Array.from(fileList);
    const accepted: ListingImageDraft[] = [];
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
        id: createImageId(file),
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      });
    }

    if (accepted.length) {
      onChange([...images, ...accepted]);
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
    setFileError(problems.length ? `Some files were not added: ${problems.join(", ")}.` : null);
  }

  function removeImage(id: string) {
    const target = images.find((image) => image.id === id);
    if (target) URL.revokeObjectURL(target.url);
    setFileError(null);
    onChange(images.filter((image) => image.id !== id));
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

  return (
    <div>
      <FieldTitle className="text-sm font-semibold text-ink">
        Item photos <span aria-hidden="true" className="text-brand">*</span>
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
                {index === 0 ? (
                  <span className="absolute top-2 left-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand-foreground uppercase shadow-sm">
                    Cover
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
                  {formatFileSize(image.size)}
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
        </FieldDescription>
      )}
    </div>
  );
}

export { ListingImageUpload };
