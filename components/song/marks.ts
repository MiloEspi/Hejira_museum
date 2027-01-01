"use client";

import { useSyncExternalStore } from "react";

/** Where each chord starts and ends in a video, marked by ear. Kept in this browser until they go into lib/guitar.ts. */
export type Marks = Record<string, [number, number][]>;

const KEY = "hejira-chord-marks";
const NONE: Marks = {};
const listeners = new Set<() => void>();
let read: Marks | undefined;

const all = () => {
  if (!read) {
    try {
      read = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Marks;
    } catch {
      read = {};
    }
  }
  return read;
};

const listen = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function save(move: string, chords: [number, number][]) {
  read = { ...all(), [move]: chords };
  localStorage.setItem(KEY, JSON.stringify(read));
  listeners.forEach((listener) => listener());
}

export const useMarks = () => useSyncExternalStore(listen, all, () => NONE);

/** The page is for marking when its address ends in ?ajustar */
export const useTuningUp = () => useSyncExternalStore(listen, () => location.search.includes("ajustar"), () => false);
