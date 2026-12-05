"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { ICON_NAMES, type IconItem, type IconName, type Photo } from "@/lib/content";
import ContentIcon, { CONTENT_ICONS } from "@/app/components/ContentIcon";
import ImageUploader, { SingleImage } from "../../_ui/ImageUploader";
import { btn, Field, inputCls, selectCls } from "../../_ui/ui";

// Small form pieces for the page editors. Every change is handed back whole,
// so the parent keeps one draft object per page.

export function TextInput({
  id,
  label,
  value,
  onChange,
  hint,
  optional,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint} optional={optional} className={className}>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </Field>
  );
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  rows = 3,
  hint,
  optional,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint} optional={optional} className={className}>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} py-2`} />
    </Field>
  );
}

/** Up, Down and Remove for one row of a list. */
function RowTools({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <button type="button" disabled={index === 0} onClick={() => onMove(index - 1)} className={`${btn.ghost} min-h-9 px-2.5`}>
        Up
      </button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(index + 1)} className={`${btn.ghost} min-h-9 px-2.5`}>
        Down
      </button>
      <button type="button" onClick={onRemove} className={`${btn.ghost} min-h-9 px-2.5 text-red-700`}>
        Remove
      </button>
    </div>
  );
}

export const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

/** Icon + title + short text rows (highlights, promises). */
export function IconItemsEditor({
  id,
  items,
  onChange,
  max,
  addLabel,
}: {
  id: string;
  items: IconItem[];
  onChange: (v: IconItem[]) => void;
  max: number;
  addLabel: string;
}) {
  const set = (i: number, patch: Partial<IconItem>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-lg border border-line p-3">
          <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <Field label="Icon" htmlFor={`${id}-${i}-icon`}>
              <div className="flex items-center gap-2">
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-sand text-ink">
                  <ContentIcon name={it.icon} className="size-6" strokeWidth={1.4} />
                </span>
                <select
                  id={`${id}-${i}-icon`}
                  value={it.icon}
                  onChange={(e) => set(i, { icon: e.target.value as IconName })}
                  className={selectCls}
                >
                  {ICON_NAMES.map((n) => (
                    <option key={n} value={n}>
                      {CONTENT_ICONS[n].label}
                    </option>
                  ))}
                </select>
              </div>
            </Field>
            <TextInput id={`${id}-${i}-title`} label="Title" value={it.title} onChange={(v) => set(i, { title: v })} />
            <TextInput
              id={`${id}-${i}-text`}
              label="Short text"
              optional
              value={it.text}
              onChange={(v) => set(i, { text: v })}
              className="sm:col-span-2"
            />
          </div>
          <div className="mt-2 flex justify-end">
            <RowTools
              index={i}
              count={items.length}
              onMove={(to) => onChange(move(items, i, to))}
              onRemove={() => onChange(items.filter((_, j) => j !== i))}
            />
          </div>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, { icon: "hide", title: "", text: "" }])} className={btn.secondary}>
          {addLabel}
        </button>
      )}
    </div>
  );
}

/** Title + text rows (process steps). */
export function StepsEditor({
  id,
  steps,
  onChange,
  max,
}: {
  id: string;
  steps: { title: string; text: string }[];
  onChange: (v: { title: string; text: string }[]) => void;
  max: number;
}) {
  const set = (i: number, patch: Partial<{ title: string; text: string }>) =>
    onChange(steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-3">
      {steps.map((s, i) => (
        <div key={i} className="rounded-lg border border-line p-3">
          <p className="mb-2 text-xs font-semibold text-muted">Step {i + 1}</p>
          <div className="grid gap-3">
            <TextInput id={`${id}-${i}-title`} label="Title" value={s.title} onChange={(v) => set(i, { title: v })} />
            <TextArea id={`${id}-${i}-text`} label="Text" rows={2} optional value={s.text} onChange={(v) => set(i, { text: v })} />
          </div>
          <div className="mt-2 flex justify-end">
            <RowTools
              index={i}
              count={steps.length}
              onMove={(to) => onChange(move(steps, i, to))}
              onRemove={() => onChange(steps.filter((_, j) => j !== i))}
            />
          </div>
        </div>
      ))}
      {steps.length < max && (
        <button type="button" onClick={() => onChange([...steps, { title: "", text: "" }])} className={btn.secondary}>
          Add step
        </button>
      )}
    </div>
  );
}

/** Paragraph list (story). */
export function ParagraphsEditor({ id, value, onChange, max }: { id: string; value: string[]; onChange: (v: string[]) => void; max: number }) {
  return (
    <div className="space-y-3">
      {value.map((p, i) => (
        <div key={i}>
          <TextArea
            id={`${id}-${i}`}
            label={`Paragraph ${i + 1}`}
            rows={4}
            value={p}
            onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))}
          />
          <div className="mt-1 flex justify-end">
            <RowTools
              index={i}
              count={value.length}
              onMove={(to) => onChange(move(value, i, to))}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
            />
          </div>
        </div>
      ))}
      {value.length < max && (
        <button type="button" onClick={() => onChange([...value, ""])} className={btn.secondary}>
          Add paragraph
        </button>
      )}
    </div>
  );
}

/** One photo with its description (alt text). */
export function PhotoEditor({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: Photo;
  onChange: (v: Photo) => void;
}) {
  return (
    <div className="grid gap-3">
      <SingleImage label={label} hint={hint} folder="pages" aspect="aspect-[3/2]" value={value.src} onChange={(src) => onChange({ ...value, src })} />
      <TextInput
        id={`${id}-alt`}
        label="Photo description"
        hint="Describe what is in the photo, for people using screen readers and for Google."
        value={value.alt}
        onChange={(alt) => onChange({ ...value, alt })}
      />
    </div>
  );
}

/** Several photos (upload, drag to reorder) with a description for each. */
export function PhotosEditor({
  id,
  label,
  hint,
  value,
  onChange,
  max,
}: {
  id: string;
  label: string;
  hint?: string;
  value: Photo[];
  onChange: (v: Photo[]) => void;
  max: number;
}) {
  const onUrls = (urls: string[]) => {
    // Keep each photo's description when photos are reordered or removed.
    const pool = [...value];
    onChange(
      urls.map((src) => {
        const i = pool.findIndex((p) => p.src === src);
        const alt = i >= 0 ? pool.splice(i, 1)[0].alt : "";
        return { src, alt };
      }),
    );
  };
  return (
    <div className="space-y-3">
      <ImageUploader label={label} hint={hint} folder="pages" max={max} value={value.map((p) => p.src)} onChange={onUrls} />
      {value.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Photo descriptions</p>
          {value.map((p, i) => (
            <div key={`${p.src}-${i}`} className="flex items-center gap-3">
              <span className="relative size-11 shrink-0 overflow-hidden rounded-md bg-sand">
                <Image src={p.src} alt="" fill sizes="44px" className="object-cover" />
              </span>
              <label htmlFor={`${id}-${i}-alt`} className="sr-only">
                Description of photo {i + 1}
              </label>
              <input
                id={`${id}-${i}-alt`}
                value={p.alt}
                placeholder={`What is in photo ${i + 1}?`}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                className={inputCls}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
