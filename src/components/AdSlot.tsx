import { useEffect } from 'react';
import { site } from '../data/site';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let scriptLoaded = false;

function ensureAdSenseScript(clientId: string) {
  if (scriptLoaded || typeof document === 'undefined' || !clientId) return;
  if (document.querySelector('script[data-adsense-client]')) {
    scriptLoaded = true;
    return;
  }
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  s.crossOrigin = 'anonymous';
  s.setAttribute('data-adsense-client', clientId);
  document.head.appendChild(s);
  scriptLoaded = true;
}

/**
 * Clean Google AdSense slot.
 * Stays invisible until `site.adsenseClientId` (e.g. 'ca-pub-XXXXXXXXXXXXXXXX')
 * is configured in `src/data/site.ts`, keeping the layout clean before approval.
 */
export default function AdSlot({
  slot = 'auto',
  format = 'auto',
  className = '',
}: {
  slot?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
}) {
  const clientId = site.adsenseClientId.trim();

  useEffect(() => {
    if (!clientId) return;
    ensureAdSenseScript(clientId);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ignore duplicate push during hot reload */
    }
  }, [clientId, slot]);

  if (!clientId) return null;

  return (
    <div
      className={`overflow-hidden rounded-3xl border border-black/[0.06] bg-apple-bg/50 p-4 text-center ${className}`}
    >
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-apple-gray">
        Sponsored
      </p>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
