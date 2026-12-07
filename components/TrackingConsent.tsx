"use client";

import { useEffect } from "react";

const metaId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const googleId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
const googleAdsTagId = "AW-966610935";
const googleConversionId = googleId ?? googleAdsTagId;
const googleLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL;

type TrackingWindow = Window & {
  fbq?: PixelFunction;
  _fbq?: PixelFunction;
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
  __surabhiConfiguredGoogleIds?: Set<string>;
};

type PixelFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: (...args: unknown[]) => void;
  loaded: boolean;
  version: string;
};

function loadScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

export function TrackingConsent() {
  useEffect(() => {
    const tracked = window as TrackingWindow;

    if (metaId && !tracked.fbq) {
      const pixel = ((...args: unknown[]) => {
        if (pixel.callMethod) pixel.callMethod(...args);
        else pixel.queue.push(args);
      }) as PixelFunction;
      pixel.queue = [];
      pixel.push = pixel;
      pixel.loaded = true;
      pixel.version = "2.0";
      tracked.fbq = pixel;
      tracked._fbq = pixel;
      loadScript("https://connect.facebook.net/en_US/fbevents.js");
      pixel("init", metaId);
      pixel("track", "PageView");
    }

    const googleIds = [
      ...new Set([googleId, googleAdsTagId].filter((id): id is string => Boolean(id))),
    ];
    if (googleIds.length > 0) {
      tracked.dataLayer = tracked.dataLayer ?? [];
      if (!tracked.gtag) {
        tracked.gtag = (...args: unknown[]) => {
          tracked.dataLayer?.push(args);
        };
        loadScript(
          `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleIds[0])}`,
        );
        tracked.gtag("js", new Date());
      }

      const configuredIds = (tracked.__surabhiConfiguredGoogleIds ??= new Set<string>());
      for (const id of googleIds) {
        if (configuredIds.has(id)) continue;
        tracked.gtag("config", id);
        configuredIds.add(id);
      }
    }

    const onLead = () => {
      if (metaId) tracked.fbq?.("track", "Lead");
      if (googleLabel) {
        tracked.gtag?.("event", "conversion", { send_to: `${googleConversionId}/${googleLabel}` });
      }
    };
    window.addEventListener("surabhi:lead-success", onLead);
    return () => window.removeEventListener("surabhi:lead-success", onLead);
  }, []);

  return null;
}
