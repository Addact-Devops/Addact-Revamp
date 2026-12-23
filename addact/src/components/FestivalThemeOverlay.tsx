"use client";

import React, { useEffect, useRef, useState } from "react";
import SnowfallWrapper from "@/components/organisms/SnowfallWrapper";

export type FestivalEffect =
  | "none"
  | "snow"
  | "confetti"
  | "diyas"
  | "fireworks"
  | "holi"
  | "petals"
  | "tricolor"
  | "stars"
  | "gifts";

export interface FestivalThemeData {
  name?: string;
  primaryColor?: string;
  accentColor?: string;
  bannerText?: string;
  bannerLink?: string;
  effect?: FestivalEffect;
  particleCount?: number;
  effectZIndex?: number;
  particleSize?: number;
  mascotImage?: { url?: string };
}

export default function FestivalThemeOverlay({ theme }: { theme: FestivalThemeData | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const htmlContainerRef = useRef<HTMLDivElement | null>(null);
  const [mascotHtml, setMascotHtml] = useState<string>("");

  useEffect(() => {
    const url = theme?.mascotImage?.url;
    if (!url || !/\.html?(\?|$)/i.test(url)) {
      setMascotHtml("");
      return;
    }
    let cancelled = false;
    fetch(`/api/mascot-html?url=${encodeURIComponent(url)}`)
      .then((r) => (r.ok ? r.text() : ""))
      .then((html) => {
        if (!cancelled) setMascotHtml(html);
      })
      .catch(() => {
        if (!cancelled) setMascotHtml("");
      });
    return () => {
      cancelled = true;
    };
  }, [theme?.mascotImage?.url]);

  useEffect(() => {
    const container = htmlContainerRef.current;
    if (!container || !mascotHtml) return;
    container.innerHTML = mascotHtml;
    const scripts = Array.from(container.querySelectorAll("script"));
    for (const oldScript of scripts) {
      const newScript = document.createElement("script");
      if (oldScript.src) {
        newScript.src = oldScript.src;
      } else {
        newScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    }
    return () => {
      container.innerHTML = "";
    };
  }, [mascotHtml]);

  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    if (theme.primaryColor) root.style.setProperty("--festival-primary", theme.primaryColor);
    if (theme.accentColor) root.style.setProperty("--festival-accent", theme.accentColor);
    if (theme.bannerText) {
      document.body.style.paddingTop = "36px";
    }
    return () => {
      root.style.removeProperty("--festival-primary");
      root.style.removeProperty("--festival-accent");
      document.body.style.paddingTop = "";
    };
  }, [theme]);

  useEffect(() => {
    if (!theme?.effect || theme.effect === "none" || theme.effect === "snow") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const eff = theme.effect;
    const isRising = eff === "diyas" || eff === "fireworks";
    const isCircle = eff === "diyas" || eff === "holi" || eff === "stars" || eff === "fireworks";
    const paletteMap: Record<string, string[]> = {
      diyas: ["#FACC15", "#F59E0B", "#FB923C", "#FEF08A"],
      holi: ["#EC4899", "#A855F7", "#22C55E", "#FACC15", "#38BDF8", "#F97316"],
      petals: ["#FDA4AF", "#F472B6", "#FBCFE8", "#FDE047"],
      tricolor: ["#FF9933", "#FFFFFF", "#138808"],
      stars: ["#FEF08A", "#E0F2FE", "#FACC15", "#FFFFFF"],
      gifts: ["#EF4444", "#22C55E", "#FACC15", "#3B82F6"],
      fireworks: ["#FACC15", "#EC4899", "#38BDF8", "#22C55E", "#F97316"],
      confetti: ["#3C4CFF", "#FACC15", "#EC4899", "#22C55E", "#38BDF8"],
    };
    const colors = paletteMap[eff] || paletteMap.confetti;

    const rawCount = theme.particleCount ?? (eff === "holi" ? 45 : 50);
    const count = Math.min(500, Math.max(10, rawCount));
    const baseSize = Math.min(15, Math.max(1, theme.particleSize ?? (eff === "holi" ? 6 : eff === "diyas" ? 3 : 5)));
    const spawnParticle = () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * (eff === "petals" ? 0.9 : isRising ? 0.5 : 1.2),
      vy: isRising ? -(0.4 + Math.random() * 1.1) : 1.0 + Math.random() * 1.8,
      size: baseSize * (0.6 + Math.random() * 0.8),
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.1,
    });

    const particles = Array.from({ length: count }).map(spawnParticle);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        if (isRising && p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        } else if (!isRising && p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        if (eff === "gifts") {
          ctx.font = `${Math.round(p.size * 4)}px serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🎁", 0, 0);
        } else if (isCircle) {
          ctx.shadowBlur = eff === "diyas" || eff === "stars" || eff === "fireworks" ? 10 : 0;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [theme?.effect, theme?.particleCount, theme?.particleSize, theme?.mascotImage?.url]);

  if (!theme) return null;

  return (
    <>
      {(theme.effect === "snow" || theme.effect === "gifts") && (
        <>
          <SnowfallWrapper
            snowflakeCount={Math.min(500, Math.max(10, theme.particleCount ?? 220))}
            zIndex={theme.effectZIndex ?? 9999}
            maxRadius={Math.min(15, Math.max(1, theme.particleSize ?? 3))}
          />
          <div
            aria-hidden="true"
            style={{ zIndex: (theme.effectZIndex ?? 9999) - 2 }}
            className="pointer-events-none fixed bottom-0 inset-x-0 h-14 md:h-20 overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 90"
              preserveAspectRatio="none"
              className="w-full h-full blur-[2px]"
            >
              <defs>
                <linearGradient id="snowGradBack" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="snowGradFront" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
                </linearGradient>
              </defs>
              <path
                d="M0,42 C160,18 320,62 500,36 C680,10 880,58 1080,32 C1260,12 1360,46 1440,28 L1440,90 L0,90 Z"
                fill="url(#snowGradBack)"
              />
              <path
                d="M0,58 C220,34 420,76 660,50 C900,24 1140,70 1440,44 L1440,90 L0,90 Z"
                fill="url(#snowGradFront)"
              />
            </svg>
          </div>
        </>
      )}

      {theme.effect && theme.effect !== "none" && theme.effect !== "snow" && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "fixed",
            width: "100vw",
            height: "100vh",
            top: 0,
            left: 0,
            pointerEvents: "none",
            zIndex: theme.effectZIndex ?? 9999,
          }}
        />
      )}
      {theme.mascotImage?.url && (
        <>
          <style>{`
            @keyframes festival-walk {
              0% { transform: translateX(-15vw); }
              100% { transform: translateX(110vw); }
            }
            .festival-mascot-walk {
              animation: festival-walk 14s linear infinite;
            }
          `}</style>
          {/\.html?(\?|$)/i.test(theme.mascotImage.url) ? (
            mascotHtml ? (
              <div
                ref={htmlContainerRef}
                style={{ zIndex: (theme.effectZIndex ?? 9999) - 1 }}
                className="relative"
              />
            ) : null
          ) : (
            <img
              src={theme.mascotImage.url}
              alt={theme.name || "Festival mascot"}
              style={{ zIndex: (theme.effectZIndex ?? 9999) - 1 }}
              className="pointer-events-none fixed bottom-2 left-0 w-24 md:w-32 h-auto object-contain select-none festival-mascot-walk"
            />
          )}
        </>
      )}
    </>
  );
}
