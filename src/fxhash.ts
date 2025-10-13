// fxhash.ts
// Must be imported before any randomness to ensure deterministic behavior.
// This file normalizes fxhash/fxrand for both local dev and fxhash runtime.

declare global {
  interface Window {
    fxhash?: string;
    fxrand?: () => number;
    $fxhashFeatures?: Record<string, string | number | boolean>;
    fxpreview?: () => void;
  }
}

function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashToSeed(h: string): number {
  // Convert a hash-like string to a deterministic 32-bit seed
  let s = 2166136261;
  for (let i = 0; i < h.length; i++) s = Math.imul(s ^ h.charCodeAt(i), 16777619);
  return s >>> 0;
}

const hasFxhashRuntime = typeof window.fxhash !== 'undefined' && typeof window.fxrand !== 'undefined';

if (!hasFxhashRuntime) {
  // Local dev mode: create a deterministic fxhash/fxrand
  const localSeed = (crypto && 'getRandomValues' in crypto)
    ? crypto.getRandomValues(new Uint32Array(1))[0]
    : Math.floor(Math.random() * 2**32);

  const seedHex = localSeed.toString(16).padStart(8, '0');
  window.fxhash = `local-${seedHex}`;
  const rng = mulberry32(localSeed >>> 0);
  window.fxrand = () => rng();

  // Provide a no-op fxpreview for local
  if (!window.fxpreview) window.fxpreview = () => {};
} else {
  // fxhash runtime: use provided fxrand/fxhash
}

// Export a numeric seed derived from fxhash/fxrand for use in p5 noiseSeed/randomSeed.
export const FX_SEED = Math.floor((window.fxrand ? window.fxrand() : Math.random()) * 1e9);
export const FX_HASH = window.fxhash ?? 'unknown';
export const fxrand = () => (window.fxrand ? window.fxrand()! : Math.random());

// Helper to register features in a typesafe way
export function setFeatures(features: Record<string, string | number | boolean>) {
  window.$fxhashFeatures = features;
}

// Helper to signal preview ready (thumbnail)
export function previewReady() {
  if (typeof window.fxpreview === 'function') window.fxpreview();
}

export {};
