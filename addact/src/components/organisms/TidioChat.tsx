"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

export default function TidioChat() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const trigger = () => setShouldLoad(true);
    const events = ["scroll", "pointerdown", "keydown", "mousemove"] as const;
    events.forEach((ev) => window.addEventListener(ev, trigger, { once: true, passive: true }));
    const timer = window.setTimeout(trigger, 5000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, trigger));
      window.clearTimeout(timer);
    };
  }, []);

  if (!shouldLoad) return null;

  return (
    <Script
      id="tidio-chat"
      src="//code.tidio.co/4b6kabbasns1b4k2ccn43s27qzbegiau.js"
      strategy="lazyOnload"
      async
    />
  );
}
