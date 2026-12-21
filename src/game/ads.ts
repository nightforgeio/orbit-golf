// Banner ads only, tuned so an ad never covers the game.
// Rules: menu screens only (never while playing), one slim bottom bar that
// reserves its own space, and nothing rendered until a slot ID exists.
// ads.txt lives at the site root repo (nightforgeio.github.io).
import { createElement, useEffect, useRef } from "react";

export const AD_CONFIG = {
  enabled: true,
  client: "ca-pub-7346141027210206",
  slot: "", // paste the banner slot ID here when created in AdSense
};

export const adsConfigured = () =>
  AD_CONFIG.enabled && AD_CONFIG.client.startsWith("ca-pub-") && AD_CONFIG.slot !== "";

let loaded = false;
function loadAds() {
  if (loaded) return;
  loaded = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CONFIG.client}`;
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
}

function pushAd(el: HTMLElement | null) {
  if (!adsConfigured()) return;
  // Re-mounting a screen must not push twice into the same <ins>.
  if (el && el.hasAttribute("data-adsbygoogle-status")) return;
  try {
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle = w.adsbygoogle || []).push({});
  } catch {
    /* ad blocked (adblock/offline) - the game must keep working */
  }
}

// Loads AdSense on mount and marks the document so CSS can reserve space.
// Renders nothing until a slot ID exists, so the game is unchanged today.
export function AdBanner() {
  const ins = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!AD_CONFIG.enabled) return;
    loadAds();
    if (!adsConfigured()) return;
    document.documentElement.classList.add("has-ads");
    pushAd(ins.current);
    return () => document.documentElement.classList.remove("has-ads");
  }, []);
  if (!adsConfigured()) return null;
  return createElement(
    "aside",
    { className: "ad-slot", "aria-label": "Advertisement" },
    createElement("ins", {
      ref: ins,
      className: "adsbygoogle",
      "data-ad-client": AD_CONFIG.client,
      "data-ad-slot": AD_CONFIG.slot,
      "data-ad-format": "horizontal",
      "data-full-width-responsive": "false",
    }),
  );
}
