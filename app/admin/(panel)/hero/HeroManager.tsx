"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import type { HeroSlide, StoreData } from "@/lib/types";
import { deleteHeroSlide, reorderHeroSlides, saveHeroSlide, type HeroInput } from "../../_actions/catalog";
import { SingleImage } from "../../_ui/ImageUploader";
import LivePreview from "../../_ui/LivePreview";
import { useRunAction } from "../../_ui/Toast";
import { Badge, btn, Card, EmptyState, Field, inputCls, Toggle } from "../../_ui/ui";

const blank: HeroInput = {
  eyebrow: "",
  title: "",
  subtitle: "",
  buttonLabel: "Shop Collection",
  buttonHref: "/shop",
  imageDesktop: "",
  imageMobile: "",
  imageAlt: "",
  isActive: true,
};

export default function HeroManager({ slides, store }: { slides: HeroSlide[]; store: StoreData }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [d, setD] = useState<HeroInput | null>(null);

  const message = useMemo(() => {
    // While editing, preview just that slide; otherwise the live carousel.
    const draft: HeroSlide | null = d
      ? { ...d, id: d.id ?? "draft", title: d.title || "Your heading", sortOrder: 0, imageDesktop: d.imageDesktop }
      : null;
    const list = draft ? (draft.imageDesktop ? [draft] : []) : slides.filter((s) => s.isActive);
    return { kind: "hero" as const, store, slides: list };
  }, [d, slides, store]);

  const move = (i: number, dir: -1 | 1) => {
    const ids = slides.map((s) => s.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    start(async () => void (await run(() => reorderHeroSlides(ids), "Order saved")));
  };

  const set = <K extends keyof HeroInput>(k: K, v: HeroInput[K]) => setD((x) => (x ? { ...x, [k]: v } : x));

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-5">
        {d ? (
          <Card className="p-4 sm:p-5">
            <h2 className="mb-4 font-semibold">{d.id ? "Edit slide" : "New slide"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Small line above the heading" htmlFor="h-eyebrow" optional className="sm:col-span-2">
                <input id="h-eyebrow" value={d.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} placeholder="HANDCRAFTED LEATHER GOODS" className={inputCls} />
              </Field>
              <Field label="Heading" htmlFor="h-title" className="sm:col-span-2">
                <input id="h-title" value={d.title} onChange={(e) => set("title", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Text" htmlFor="h-sub" optional className="sm:col-span-2">
                <textarea id="h-sub" rows={3} value={d.subtitle} onChange={(e) => set("subtitle", e.target.value)} className={`${inputCls} py-2`} />
              </Field>
              <Field label="Button text" htmlFor="h-btn" optional>
                <input id="h-btn" value={d.buttonLabel} onChange={(e) => set("buttonLabel", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Button opens" htmlFor="h-href" hint="e.g. /shop or /shop?category=tote-bags" optional>
                <input id="h-href" value={d.buttonHref} onChange={(e) => set("buttonHref", e.target.value)} className={inputCls} />
              </Field>
              <SingleImage
                label="Wide photo (tablet and desktop)"
                hint="16:9, at least 1600 × 900. The subject should sit on the right."
                value={d.imageDesktop}
                onChange={(v) => set("imageDesktop", v)}
                folder="hero"
                aspect="aspect-[16/9]"
              />
              <SingleImage
                label="Tall photo (phones)"
                hint="3:4, at least 1080 × 1440. Optional: without it phones use the wide photo."
                value={d.imageMobile}
                onChange={(v) => set("imageMobile", v)}
                folder="hero"
                aspect="aspect-[3/4]"
              />
              <Field label="Photo description" htmlFor="h-alt" hint="For screen readers and search engines" className="sm:col-span-2">
                <input id="h-alt" value={d.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} className={inputCls} />
              </Field>
              <div className="sm:col-span-2">
                <Toggle checked={d.isActive} onChange={(v) => set("isActive", v)} label="Show on the home page" />
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => start(async () => void ((await run(() => saveHeroSlide(d), d.id ? "Slide saved" : "Slide added")) && setD(null)))}
                className={btn.primary}
              >
                {pending ? "Saving…" : d.id ? "Save Changes" : "Add Slide"}
              </button>
              <button type="button" onClick={() => setD(null)} className={btn.secondary}>
                Cancel
              </button>
            </div>
          </Card>
        ) : (
          <button type="button" onClick={() => setD(blank)} className={btn.primary}>
            Add Slide
          </button>
        )}

        {slides.length === 0 ? (
          <EmptyState title="No slides yet.">Without a slide, the home page starts with the features strip.</EmptyState>
        ) : (
          <ol className="space-y-3">
            {slides.map((s, i) => (
              <li key={s.id} className="rounded-xl border border-line bg-white p-3">
                <div className="flex gap-3">
                  <span className="relative aspect-[16/9] w-32 shrink-0 overflow-hidden rounded-md bg-forest">
                    <Image src={s.imageDesktop} alt="" fill sizes="128px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-semibold">{s.title}</span>
                    <span className="mt-1 flex gap-1">
                      <Badge tone={s.isActive ? "green" : "grey"}>{s.isActive ? "Showing" : "Hidden"}</Badge>
                      {!s.imageMobile && <Badge tone="amber">No phone photo</Badge>}
                    </span>
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <button type="button" disabled={pending || i === 0} onClick={() => move(i, -1)} className={btn.ghost} aria-label="Move slide earlier">
                    Earlier
                  </button>
                  <button type="button" disabled={pending || i === slides.length - 1} onClick={() => move(i, 1)} className={btn.ghost} aria-label="Move slide later">
                    Later
                  </button>
                  <button type="button" onClick={() => setD({ ...s })} className={`${btn.secondary} ml-auto`}>
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => confirm("Delete this slide?") && start(async () => void (await run(() => deleteHeroSlide(s.id), "Slide deleted")))}
                    className={btn.danger}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="xl:sticky xl:top-6">
        <LivePreview message={message} title={d ? "This slide on the home page" : "Home page banner"} height="min(60vh, 640px)" />
      </div>
    </div>
  );
}
