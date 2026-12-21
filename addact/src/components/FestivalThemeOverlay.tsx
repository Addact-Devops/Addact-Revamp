"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import SnowfallWrapper from "@/components/organisms/SnowfallWrapper";

export interface FestivalThemeData {
  name?: string;
  primaryColor?: string;
  accentColor?: string;
  bannerText?: string;
  bannerLink?: string;
  effect?: "none" | "snow" | "confetti" | "diyas";
}

export default function FestivalThemeOverlay({ theme }: { theme: FestivalThemeData | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    if (theme.primaryColor) root.style.setProperty("--festival-primary", theme.primaryColor);
    if (theme.accentColor) root.style.setProperty("--festival-accent", theme.accentColor);
    return () => {
      root.style.removeProperty("--festival-primary");
      root.style.removeProperty("--festival-accent");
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

    const isDiyas = theme.effect === "diyas";
    const colors = isDiyas
      ? ["#FACC15", "#F59E0B", "#FB923C", "#FEF08A"]
      : ["#3C4CFF", "#FACC15", "#EC4899", "#22C55E", "#38BDF8"];

    const particles = Array.from({ length: isDiyas ? 35 : 55 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * (isDiyas ? 0.4 : 1.2),
      vy: isDiyas ? -(0.3 + Math.random() * 0.7) : 1.2 + Math.random() * 1.8,
      size: isDiyas ? 2 + Math.random() * 3 : 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.1,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        if (isDiyas && p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        } else if (!isDiyas && p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        if (isDiyas) {
          ctx.shadowBlur = 10;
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
  }, [theme?.effect]);

  if (!theme) return null;

  return (
    <>
      {theme.bannerText && (
        <div
          className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl text-center py-2.5 px-5 text-xs md:text-sm font-semibold text-white z-50 rounded-full shadow-xl border border-white/15 backdrop-blur-md"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryColor || "#3C4CFF"} 0%, #1E1B4B 50%, ${theme.primaryColor || "#3C4CFF"} 100%)`,
          }}
        >
          {theme.bannerLink ? (
            <Link href={theme.bannerLink} className="hover:underline inline-flex items-center gap-2">
              <span>{theme.bannerText}</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 border border-white/25">
                Explore →
              </span>
            </Link>
          ) : (
            <span>{theme.bannerText}</span>
          )}
        </div>
      )}

      {theme.effect === "snow" && <SnowfallWrapper />}

      {theme.effect && theme.effect !== "none" && theme.effect !== "snow" && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
        />
      )}
    </>
  );
}
