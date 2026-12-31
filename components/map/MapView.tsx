"use client";

import {
  useCallback, useEffect, useEffectEvent, useRef, useState,
  type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode,
} from "react";
import { useT } from "@/components/i18n/hooks";
import { MAP_HEIGHT, MAP_WIDTH } from "@/lib/routes-coords";

interface View {
  /** Screen pixels per unit of the drawing */
  k: number;
  x: number;
  y: number;
}

interface Size {
  w: number;
  h: number;
}

export interface MapTarget {
  /** A new key moves the map; the same key leaves it where the visitor dragged it */
  key: string;
  /** What has to be in view, in units of the drawing */
  box: [number, number, number, number];
  /** Where a small screen looks, since not everything fits there */
  center: [number, number];
  /** The center moves with every frame, so nothing else should smooth it */
  following?: boolean;
  /** How much closer a small screen gets than what fits the box */
  phoneZoom?: number;
}

const SMALL = 600;
const PADDING = 64;
const MAX_ZOOM = 9;

/** The map always covers its frame, like a page */
function clampView(view: View, size: Size): View {
  const least = Math.max(size.w / MAP_WIDTH, size.h / MAP_HEIGHT);
  const k = Math.min(Math.max(view.k, least), least * MAX_ZOOM);
  return {
    k,
    x: Math.min(0, Math.max(size.w - MAP_WIDTH * k, view.x)),
    y: Math.min(0, Math.max(size.h - MAP_HEIGHT * k, view.y)),
  };
}

function lookAt([cx, cy]: [number, number], k: number, size: Size): View {
  const least = Math.max(size.w / MAP_WIDTH, size.h / MAP_HEIGHT);
  const scale = Math.max(k, least);
  return clampView({ k: scale, x: size.w / 2 - cx * scale, y: size.h / 2 - cy * scale }, size);
}

function viewFor(target: MapTarget, size: Size): View {
  const small = size.w < SMALL;
  const [x0, y0, x1, y1] = target.box;
  const pad = small ? 40 : PADDING;
  const fit = Math.min((size.w - pad * 2) / (x1 - x0), (size.h - pad * 2) / (y1 - y0));
  return small
    ? lookAt(target.center, fit * (target.phoneZoom ?? 1), size)
    : lookAt([(x0 + x1) / 2, (y0 + y1) / 2], fit, size);
}

/** Zoom around a point of the frame */
function zoomAt(view: View, factor: number, px: number, py: number, size: Size): View {
  const k = clampView({ ...view, k: view.k * factor }, size).k;
  const f = k / view.k;
  return clampView({ k, x: px - (px - view.x) * f, y: py - (py - view.y) * f }, size);
}

const middle = (touches: TouchList, frame: DOMRect) => {
  const [a, b] = [touches[0], touches[1] ?? touches[0]];
  return {
    x: (a.clientX + b.clientX) / 2 - frame.left,
    y: (a.clientY + b.clientY) / 2 - frame.top,
    spread: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
};

/**
 * A map to push around. One finger sideways moves it, one finger up or down still
 * scrolls the page, and two fingers move and zoom. Children are placed in percent
 * of the drawing, so they keep their size when the map grows.
 */
export default function MapView({
  target, children, onPick, label, around,
}: {
  target: MapTarget;
  children: ReactNode;
  /** A click on the map itself: the point in units of the drawing, and the scale */
  onPick?: (x: number, y: number, k: number) => void;
  label: string;
  /** What lies on the frame and doesn't move with the map */
  around?: ReactNode;
}) {
  const t = useT();
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [moved, setMoved] = useState<{ key: string; view: View } | null>(null);
  const [holding, setHolding] = useState(false);
  const dragged = useRef(false);

  const view = !size
    ? null
    : moved?.key === target.key
      ? clampView(moved.view, size)
      : viewFor(target, size);

  const move = useCallback((next: View) => setMoved({ key: target.key, view: next }), [target.key]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ w: width, h: height });
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  /* Touch, and ctrl + wheel: they need to be able to stop the browser */
  const gesture = useRef<{ x: number; y: number; spread: number; fingers: number; mine: boolean } | null>(null);

  const onTouchStart = useEffectEvent((e: TouchEvent) => {
    const at = middle(e.touches, frameRef.current!.getBoundingClientRect());
    gesture.current = { ...at, fingers: e.touches.length, mine: e.touches.length > 1 };
  });

  const onTouchMove = useEffectEvent((e: TouchEvent) => {
    const last = gesture.current;
    if (!last || !view || !size) return;
    const at = middle(e.touches, frameRef.current!.getBoundingClientRect());
    const dx = at.x - last.x;
    const dy = at.y - last.y;
    if (!last.mine) {
      if (Math.hypot(dx, dy) < 6) return;
      // Up or down: this one belongs to the page
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      last.mine = true;
    }
    if (e.cancelable) e.preventDefault();
    setHolding(true);
    const pushed = { k: view.k, x: view.x + dx, y: view.y + dy };
    move(last.fingers > 1 && last.spread > 0
      ? zoomAt(pushed, at.spread / last.spread, at.x, at.y, size)
      : clampView(pushed, size));
    gesture.current = { ...at, fingers: last.fingers, mine: true };
  });

  const onTouchEnd = useEffectEvent((e: TouchEvent) => {
    setHolding(false);
    gesture.current = null;
    if (e.touches.length) onTouchStart(e);
  });

  const onWheel = useEffectEvent((e: WheelEvent) => {
    if (!e.ctrlKey || !view || !size) return;
    e.preventDefault();
    const frame = frameRef.current!.getBoundingClientRect();
    move(zoomAt(view, Math.exp(-e.deltaY / 300), e.clientX - frame.left, e.clientY - frame.top, size));
  });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const start = (e: TouchEvent) => onTouchStart(e);
    const drag = (e: TouchEvent) => onTouchMove(e);
    const end = (e: TouchEvent) => onTouchEnd(e);
    const wheel = (e: WheelEvent) => onWheel(e);
    frame.addEventListener("touchstart", start, { passive: true });
    frame.addEventListener("touchmove", drag, { passive: false });
    frame.addEventListener("touchend", end);
    frame.addEventListener("touchcancel", end);
    frame.addEventListener("wheel", wheel, { passive: false });
    return () => {
      frame.removeEventListener("touchstart", start);
      frame.removeEventListener("touchmove", drag);
      frame.removeEventListener("touchend", end);
      frame.removeEventListener("touchcancel", end);
      frame.removeEventListener("wheel", wheel);
    };
  }, []);

  /* Mouse and pen */
  const mouse = useRef<{ x: number; y: number; view: View } | null>(null);

  const onPointerDown = (e: PointerEvent) => {
    dragged.current = false;
    if (e.pointerType === "touch" || e.button !== 0 || !view) return;
    mouse.current = { x: e.clientX, y: e.clientY, view };
  };
  const onPointerMove = (e: PointerEvent) => {
    const from = mouse.current;
    if (!from || !size) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (!dragged.current) {
      if (Math.hypot(dx, dy) < 5) return;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHolding(true);
    }
    move(clampView({ k: from.view.k, x: from.view.x + dx, y: from.view.y + dy }, size));
  };
  const onPointerUp = () => {
    mouse.current = null;
    setHolding(false);
  };

  /** Letting go after a drag is not a click */
  const onClickCapture = (e: MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.stopPropagation();
    e.preventDefault();
  };

  const onClick = (e: MouseEvent) => {
    if (!onPick || !view || (e.target as Element).closest("button, a")) return;
    const frame = frameRef.current!.getBoundingClientRect();
    onPick((e.clientX - frame.left - view.x) / view.k, (e.clientY - frame.top - view.y) / view.k, view.k);
  };

  /** Tab can reach a marker that is off the edge: bring it in */
  const onFocus = (e: FocusEvent) => {
    const { mapX, mapY } = (e.target as HTMLElement).dataset;
    if (!mapX || !mapY || !view || !size) return;
    const x = Number(mapX) * view.k + view.x;
    const y = Number(mapY) * view.k + view.y;
    if (x < 40 || y < 40 || x > size.w - 40 || y > size.h - 40) {
      move(lookAt([Number(mapX), Number(mapY)], view.k, size));
    }
  };

  const zoomBy = (factor: number) => {
    if (view && size) move(zoomAt(view, factor, size.w / 2, size.h / 2, size));
  };

  return (
    <div className={`map-view${moved?.key === target.key ? " is-moved" : ""}`} role="group" aria-label={label}>
      <div
        ref={frameRef}
        className={`map-view__frame${holding ? " is-held" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
        onClick={onClick}
        onFocus={onFocus}
      >
        <div
          className={`map-view__layer${view ? "" : " is-still"}${target.following && size && size.w < SMALL ? " is-following" : ""}`}
          style={view ? {
            width: MAP_WIDTH * view.k,
            height: MAP_HEIGHT * view.k,
            transform: `translate(${view.x}px, ${view.y}px)`,
          } : undefined}
        >
          {children}
        </div>
      </div>
      {around}
      <div className="map-view__zoom">
        <button type="button" onClick={() => zoomBy(1.5)} aria-label={t("Zoom in")}>+</button>
        <button type="button" onClick={() => zoomBy(1 / 1.5)} aria-label={t("Zoom out")}>−</button>
        <button type="button" onClick={() => setMoved(null)} aria-label={t("Put the map back")} disabled={moved?.key !== target.key}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M5 12a7 7 0 1 0 2.2-5.1M7 3v4.4h4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** Position of a point of the drawing, for things that keep their size */
export function placed([x, y]: [number, number]) {
  return { left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` };
}
