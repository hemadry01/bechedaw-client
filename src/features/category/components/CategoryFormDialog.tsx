"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { MAX_IMAGE_SIZE, uploadImage } from "@/lib/upload-image";
import { createCategory, updateCategory } from "../client";
import type { Category } from "../types";

type CategoryFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Category being edited, or null to create a new one. */
  category: Category | null;
  /** Called after a successful save so the list can refresh. */
  onSaved: () => Promise<void> | void;
};

function CategoryForm({
  category,
  onSaved,
  onClose,
}: {
  category: Category | null;
  onSaved: () => Promise<void> | void;
  onClose: () => void;
}) {
  const [name, setName] = React.useState(category?.name ?? "");
  const [description, setDescription] = React.useState(
    category?.description ?? ""
  );
  const [image, setImage] = React.useState(category?.image ?? "");
  const [imagePreview, setImagePreview] = React.useState<string | null>(
    category?.image ?? null
  );
  const [imageError, setImageError] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [nameError, setNameError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const objectUrlRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  function clearObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  async function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0] ?? null;

    setImageError(null);

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    clearObjectUrl();
    const previewUrl = URL.createObjectURL(file);
    objectUrlRef.current = previewUrl;
    setImagePreview(previewUrl);
    setIsUploading(true);

    try {
      const uploadedUrl = await uploadImage(file);
      setImage(uploadedUrl);
      // The remote URL is equivalent to the local preview, so drop the blob.
      clearObjectUrl();
      setImagePreview(uploadedUrl);
    } catch {
      setImageError("Image upload failed. Please try again.");
      clearObjectUrl();
      setImagePreview(image || null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemoveImage() {
    clearObjectUrl();
    setImage("");
    setImagePreview(null);
    setImageError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isUploading) return;

    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Category name is required.");
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const values = {
      name: trimmedName,
      description: description.trim(),
      image: image.trim(),
    };
    const result = category
      ? await updateCategory(category.id, values)
      : await createCategory(values);

    setIsSaving(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    await onSaved();
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(nameError)}>
          <FieldLabel htmlFor="category-name">Name</FieldLabel>
          <Input
            id="category-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (nameError) setNameError(null);
            }}
            placeholder="e.g. Electronics"
            aria-invalid={Boolean(nameError)}
            className="h-10"
          />
          {nameError ? <FieldError>{nameError}</FieldError> : null}
        </Field>

        <Field>
          <FieldLabel htmlFor="category-description">Description</FieldLabel>
          <Textarea
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What belongs in this category?"
            rows={3}
          />
        </Field>

        <Field data-invalid={Boolean(imageError)}>
          <FieldLabel htmlFor="category-image">Image</FieldLabel>
          <div className="flex items-start gap-3">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-muted">
              {imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreview}
                  alt="Category preview"
                  className="size-full object-cover"
                />
              ) : (
                <span className="px-1 text-center text-[10px] leading-tight text-muted-foreground">
                  No image
                </span>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Input
                id="category-image"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={isUploading}
                aria-invalid={Boolean(imageError)}
                className="h-10 file:h-8"
              />
              {image && !isUploading ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveImage}
                  className="self-start"
                >
                  Remove image
                </Button>
              ) : null}
            </div>
          </div>
          {isUploading ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              Uploading image…
            </p>
          ) : null}
          {imageError ? <FieldError>{imageError}</FieldError> : null}
        </Field>

        {formError ? (
          <p role="alert" className="text-sm font-normal text-destructive">
            {formError}
          </p>
        ) : null}
      </FieldGroup>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving || isUploading}
          className="gap-2 bg-teal text-white hover:bg-teal/90"
        >
          {isSaving ? <Spinner className="size-4" /> : null}
          {category ? "Save changes" : "Create category"}
        </Button>
      </div>
    </form>
  );
}

/** Create/edit dialog for a marketplace category. */
function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSaved,
}: CategoryFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit category" : "New category"}
          </DialogTitle>
          <DialogDescription>
            {category
              ? "Update how this category appears on the marketplace."
              : "Add a category buyers can browse on the marketplace."}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          // Remount the form per category so its fields start from the row values.
          <CategoryForm
            key={category?.id ?? "new"}
            category={category}
            onSaved={onSaved}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export { CategoryFormDialog };
