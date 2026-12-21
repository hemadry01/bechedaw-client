import {
  CheckCircle2,
  Circle,
  ImageIcon,
  Lightbulb,
  MapPin,
  Tag,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  LISTING_CONDITION_OPTIONS,
  type ListingOption,
} from "../data";
import type { ListingDraft, ListingImageDraft } from "../types";
import { LocalImagePreview } from "./LocalImagePreview";

function formatPreviewPrice(value: string): string {
  const amount = Number(value);
  if (!value.trim() || !Number.isFinite(amount) || amount < 0) return "৳ 0";

  return `৳ ${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function ListingPreviewCard({
  values,
  images,
  categories,
}: {
  values: ListingDraft;
  images: ListingImageDraft[];
  categories: ListingOption[];
}) {
  const category = categories.find(
    (option) => option.value === values.category
  );
  const condition = LISTING_CONDITION_OPTIONS.find(
    (option) => option.value === values.condition
  );

  return (
    <section
      aria-labelledby="listing-preview-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,28,45,0.04)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="listing-preview-heading"
          className="text-sm font-bold tracking-[-0.01em] text-ink"
        >
          Live preview
        </h2>
        <Badge
          variant="outline"
          className="border-slate-200 text-[10px] font-semibold tracking-wide text-subtle uppercase"
        >
          Buyer view
        </Badge>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200/80">
        <div className="relative aspect-[4/3] bg-[#f5f6f8]">
          {images[0] ? (
            <LocalImagePreview
              src={images[0].url}
              alt="Cover preview"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-slate-300">
              <ImageIcon className="size-9" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase">
                Photo preview
              </span>
            </div>
          )}

          {condition ? (
            <Badge className="absolute top-3 left-3 h-auto bg-brand px-2.5 py-1 text-[11px] font-semibold text-brand-foreground capitalize shadow-sm">
              {condition.label}
            </Badge>
          ) : null}

          {images.length > 1 ? (
            <span className="absolute right-3 bottom-3 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
              1 / {images.length}
            </span>
          ) : null}
        </div>

        <div className="space-y-1.5 p-4">
          <h3
            className={cn(
              "line-clamp-2 text-sm font-bold tracking-[-0.01em]",
              values.title.trim() ? "text-ink" : "text-slate-400"
            )}
          >
            {values.title.trim() || "Your listing title"}
          </h3>
          <p className="text-lg font-bold tracking-[-0.01em] text-brand">
            {formatPreviewPrice(values.price)}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {values.location.trim() || "Location"}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Tag className="size-3.5 shrink-0" aria-hidden="true" />
            {category?.label ?? "Category"}
          </p>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        Updates as you type. Nothing is published from this design preview.
      </p>
    </section>
  );
}

function ReadinessChecklist({
  values,
  images,
}: {
  values: ListingDraft;
  images: ListingImageDraft[];
}) {
  const items = [
    { label: "At least one photo", done: images.length > 0 },
    { label: "Title (5+ characters)", done: values.title.trim().length >= 5 },
    {
      label: "Description (20+ characters)",
      done: values.description.trim().length >= 20,
    },
    { label: "Valid price", done: Number(values.price) > 0 },
    { label: "Category selected", done: Boolean(values.category) },
    { label: "Condition selected", done: Boolean(values.condition) },
    { label: "Location added", done: Boolean(values.location.trim()) },
  ];
  const doneCount = items.filter((item) => item.done).length;
  const percent = Math.round((doneCount / items.length) * 100);

  return (
    <section
      aria-labelledby="listing-readiness-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,28,45,0.04)]"
    >
      <h2
        id="listing-readiness-heading"
        className="text-sm font-bold tracking-[-0.01em] text-ink"
      >
        Listing readiness
      </h2>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        {doneCount} of {items.length} checks complete
      </p>

      <Progress
        value={percent}
        aria-label="Listing readiness"
        className="mt-3 gap-2 [&_[data-slot=progress-indicator]]:bg-brand [&_[data-slot=progress-track]]:h-1.5"
      />

      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li
            key={item.label}
            className={cn(
              "flex items-center gap-2 text-xs",
              item.done ? "text-ink" : "text-muted-foreground"
            )}
          >
            {item.done ? (
              <CheckCircle2
                className="size-3.5 shrink-0 text-brand"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="size-3.5 shrink-0 text-slate-300"
                aria-hidden="true"
              />
            )}
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ListingTips() {
  return (
    <section
      aria-labelledby="listing-tips-heading"
      className="rounded-2xl border border-brand/15 bg-brand-soft/60 p-5"
    >
      <h2
        id="listing-tips-heading"
        className="flex items-center gap-2 text-sm font-bold text-ink"
      >
        <Lightbulb className="size-4 text-brand" aria-hidden="true" />
        Tips for a great listing
      </h2>
      <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
        <li>Use natural light and clear photos from several angles.</li>
        <li>Mention scratches, missing parts or repairs honestly.</li>
        <li>Pick the closest category so buyers can find your item.</li>
      </ul>
    </section>
  );
}

/** Sticky right rail of the Listing Create page. */
function ListingPreviewAside({
  values,
  images,
  categories,
}: {
  values: ListingDraft;
  images: ListingImageDraft[];
  categories: ListingOption[];
}) {
  return (
    <aside
      aria-label="Listing preview and tips"
      className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-24"
    >
      <ListingPreviewCard
        values={values}
        images={images}
        categories={categories}
      />
      <ReadinessChecklist values={values} images={images} />
      <ListingTips />
    </aside>
  );
}

export { ListingPreviewAside };
