"use client";

import { useEffect, useRef, useState } from "react";
import type { PreviewMessage } from "../preview/PreviewFrame";

const DEVICES = {
  mobile: { label: "Mobile", width: 390 },
  desktop: { label: "Desktop", width: 1440 },
};

type Device = keyof typeof DEVICES;

/**
 * A thin-bordered box that shows the real storefront component with the
 * form's unsaved changes. The page runs inside an iframe at a true phone or
 * desktop width, so every breakpoint looks exactly as on the live site.
 */
export default function LivePreview({
  message,
  title = "Live preview",
  height = "min(78vh, 900px)",
  defaultDevice = "desktop",
}: {
  message: PreviewMessage;
  title?: string;
  height?: string;
  defaultDevice?: Device;
}) {
  const [device, setDevice] = useState<Device>(defaultDevice);
  const [scale, setScale] = useState(1);
  const [ready, setReady] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const width = DEVICES[device].width;

  // Fit the chosen width into the box.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, box.clientWidth / width)));
    ro.observe(box);
    return () => ro.disconnect();
  }, [width]);

  // The frame says when it is ready; then send it the draft on every change.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === "ae-preview-ready") setReady(true);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => {
    if (!ready) return;
    frameRef.current?.contentWindow?.postMessage({ type: "ae-preview", message }, window.location.origin);
  }, [message, ready]);

  return (
    <section aria-label={title} className="rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2">
        <p className="text-sm font-semibold">{title}</p>
        <div role="group" aria-label="Preview size" className="flex rounded-md border border-line p-0.5">
          {(Object.keys(DEVICES) as Device[]).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className="min-h-9 rounded px-3 text-xs font-semibold text-muted aria-pressed:bg-forest aria-pressed:text-white"
            >
              {DEVICES[d].label}
            </button>
          ))}
        </div>
      </div>
      <div ref={boxRef} className="relative overflow-hidden bg-[#ece6da]" style={{ height }}>
        <iframe
          ref={frameRef}
          src="/admin/preview"
          title={`${title} (${DEVICES[device].label})`}
          className="absolute left-1/2 top-0 origin-top border-0 bg-cream"
          style={{
            width,
            height: `calc(${height} / ${scale})`,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        />
      </div>
    </section>
  );
}
