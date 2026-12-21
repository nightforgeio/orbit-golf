// Banner ads only. AdSense publisher wired; a banner needs a slot ID from the AdSense dashboard.
// ads.txt lives at the site root repo (nightforgeio.github.io).
import { createElement, useEffect } from "react";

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

function pushAd() {
  if (!adsConfigured()) return;
  try {
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle = w.adsbygoogle || []).push({});
  } catch {
    /* ad blocked (adblock/offline) - game must keep working */
  }
}

// Loads AdSense on mount. Banner renders only once a slot ID exists.
export function AdBanner() {
  useEffect(() => {
    if (!AD_CONFIG.enabled) return;
    loadAds();
    if (!adsConfigured()) return;
    document.documentElement.classList.add("has-ads");
    pushAd();
    return () => document.documentElement.classList.remove("has-ads");
  }, []);
  if (!adsConfigured()) return null;
  return createElement(
    "aside",
    { className: "ad-slot", "aria-label": "Advertisement" },
    createElement("ins", {
      className: "adsbygoogle",
      "data-ad-client": AD_CONFIG.client,
      "data-ad-slot": AD_CONFIG.slot,
      "data-ad-format": "auto",
      "data-full-width-responsive": "true",
    }),
  );
}
