"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CheckIcon, ChevronDownIcon } from "./Icons";

/** `hint` (e.g. a product count) shows on the right inside the open menu only. */
export type DropdownOption = { value: string; label: string; hint?: string };

/**
 * Styled single-select dropdown (button + listbox), used instead of a native
 * <select> so the open menu matches the site. Keyboard: Up/Down/Home/End to
 * move, Enter/Space to choose, Esc to close, type a letter to jump.
 */
export default function Dropdown({
  label,
  value,
  options,
  onChange,
  highlight = false,
}: {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  /** Marks the control as an active filter. */
  highlight?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const selected = options[selectedIndex];

  const openList = (index = selectedIndex) => {
    setActive(index);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (index: number) => {
    onChange(options[index].value);
    close();
  };

  // Focus the list when it opens; keep the active option in view.
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  // Close on a click or tap outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openList();
    }
  };

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1;
    const keys: Record<string, () => void> = {
      ArrowDown: () => setActive((i) => Math.min(last, i + 1)),
      ArrowUp: () => setActive((i) => Math.max(0, i - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => close(),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    } else if (e.key === "Tab") {
      setOpen(false);
    } else if (e.key.length === 1) {
      // Type-ahead: jump to the next option starting with that letter.
      const ch = e.key.toLowerCase();
      for (let step = 1; step <= options.length; step++) {
        const i = (active + step) % options.length;
        if (options[i].label.toLowerCase().startsWith(ch)) {
          setActive(i);
          break;
        }
      }
    }
  };

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <span id={`${id}-label`} className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
        {label}
      </span>
      <button
        ref={buttonRef}
        id={`${id}-button`}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-button`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKey}
        className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-md border bg-white px-3 text-left sm:px-3.5 text-sm font-medium shadow-sm transition-colors outline-none hover:border-forest/50 focus-visible:ring-2 focus-visible:ring-forest/30 sm:text-base ${
          highlight || open ? "border-forest" : "border-line"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        {/* Chevron kept here on request: exception to the no-arrows rule, dropdown filters only. */}
        <ChevronDownIcon
          className={`size-4 shrink-0 text-muted sm:size-5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
          onBlur={(e) => {
            if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
          }}
          className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-72 min-w-max overflow-y-auto rounded-lg border border-line bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(31,41,55,0.25)] outline-none"
        >
          {options.map((o, i) => {
            const isSelected = i === selectedIndex;
            return (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => choose(i)}
                onMouseMove={() => active !== i && setActive(i)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-md px-3 text-sm sm:text-base ${
                  i === active ? "bg-cream" : ""
                } ${isSelected ? "font-semibold text-forest" : "text-ink"}`}
              >
                <span className="whitespace-nowrap">{o.label}</span>
                <span className="flex shrink-0 items-center gap-2">
                  {o.hint && <span className="text-sm font-normal text-muted tabular-nums">{o.hint}</span>}
                  <CheckIcon className={`size-4 ${isSelected ? "" : "invisible"}`} strokeWidth={2.4} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
