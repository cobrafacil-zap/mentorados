"use client";

import Script from "next/script";

interface TikTokPixelProps {
  pixelId?: string | null;
}

type Ttq = {
  track?: (event: string, props?: Record<string, unknown>) => void;
  page?: () => void;
  [key: string]: unknown;
};

declare global {
  interface Window {
    ttq?: Ttq;
  }
}

/** Sanitiza o ID para nunca injetar código arbitrário no script inline. */
function safePixelId(pixelId: string): string {
  return pixelId.replace(/[^A-Za-z0-9_-]/g, "");
}

/**
 * Dispara um evento do TikTok Pixel (ex.: ClickButton no botão de entrar no grupo).
 * É no-op quando o pixel não está instalado/ativo naquela página.
 */
export function trackTikTokEvent(event: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    window.ttq?.track?.(event, props);
  } catch {
    // Nunca bloquear a ação do usuário por falha de tracking.
  }
}

export function TikTokPixel({ pixelId }: TikTokPixelProps) {
  const id = pixelId ? safePixelId(pixelId) : "";
  if (!id) return null;

  const pixelCode = `
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var a=d.createElement("script");a.type="text/javascript",a.async=!0,a.src=r+"?sdkid="+e+"&lib="+t;var s=d.getElementsByTagName("script")[0];s.parentNode.insertBefore(a,s)};
  ttq.load('${id}');
  ttq.page();
}(window, document, 'ttq');
  `;

  return (
    <Script
      id={`tiktok-pixel-${id}`}
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: pixelCode }}
    />
  );
}
