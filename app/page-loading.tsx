"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Quick page changes finish before this, so they never show a loading screen.
const patience = 300;

// Covers the page when the next one is slow to arrive. This is used instead of
// loading.tsx files, which hold every page change for about 300ms and make a
// first visit wait for JavaScript.
export function PageLoading() {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    let timer = 0;
    function stop() {
      window.clearTimeout(timer);
      setLeaving(null);
    }
    function onClick(event: MouseEvent) {
      // Next.js links cancel the browser's own page change. Other links, and
      // clicks that open a new tab, do not.
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || !event.defaultPrevented) return;
      stop();
      if (new URL(link.href).pathname === pathname) return;
      timer = window.setTimeout(() => setLeaving(pathname), patience);
    }
    window.addEventListener("click", onClick);
    window.addEventListener("popstate", stop);
    // Runs once the next page has arrived.
    return () => {
      stop();
      window.removeEventListener("click", onClick);
      window.removeEventListener("popstate", stop);
    };
  }, [pathname]);

  return <div role="status">
    {leaving === pathname && <div className="page-loading">
      <span className="page-loading-orb" aria-hidden="true"><span className="brand-orb"/></span>
      <p>Take a breath. Your page is on its way.</p>
    </div>}
  </div>;
}
