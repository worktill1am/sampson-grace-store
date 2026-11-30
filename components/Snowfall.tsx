"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Flake = {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
  layer: 0 | 1 | 2;
};

const STORAGE_KEY = "sgp-snow-paused";

function targetFlakeCount(width: number): number {
  if (width < 640) return 220;
  if (width < 1024) return 380;
  return 560;
}

function createFlake(width: number, height: number, scatterY: boolean): Flake {
  const roll = Math.random();
  const layer: 0 | 1 | 2 = roll < 0.5 ? 0 : roll < 0.84 ? 1 : 2;

  const radius =
    layer === 0
      ? 1.2 + Math.random() * 1.0
      : layer === 1
        ? 2.2 + Math.random() * 1.6
        : 3.8 + Math.random() * 2.2;

  const speedY =
    layer === 0
      ? 22 + Math.random() * 23
      : layer === 1
        ? 45 + Math.random() * 37
        : 80 + Math.random() * 45;

  const opacity =
    layer === 0
      ? 0.32 + Math.random() * 0.2
      : layer === 1
        ? 0.48 + Math.random() * 0.24
        : 0.62 + Math.random() * 0.26;

  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -radius * 2 - Math.random() * 40,
    radius,
    speedY,
    swayAmp: 10 + Math.random() * 28,
    swaySpeed: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    opacity,
    layer,
  };
}

function makeSprite(layer: 0 | 1 | 2): HTMLCanvasElement {
  const size = layer === 0 ? 16 : layer === 1 ? 24 : 36;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;

  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  if (layer === 2) {
    grad.addColorStop(0, "rgba(255, 253, 250, 0.98)");
    grad.addColorStop(0.45, "rgba(255, 253, 250, 0.72)");
    grad.addColorStop(0.82, "rgba(224, 214, 198, 0.24)");
    grad.addColorStop(1, "rgba(255, 253, 250, 0)");
  } else if (layer === 1) {
    grad.addColorStop(0, "rgba(255, 253, 250, 1)");
    grad.addColorStop(0.55, "rgba(255, 253, 250, 0.65)");
    grad.addColorStop(1, "rgba(255, 253, 250, 0)");
  } else {
    grad.addColorStop(0, "rgba(255, 253, 250, 1)");
    grad.addColorStop(0.7, "rgba(255, 253, 250, 0.45)");
    grad.addColorStop(1, "rgba(255, 253, 250, 0)");
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

export function Snowfall() {
  const path = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(false);

  // Sync initial preference after mount to keep SSR/hydration clean
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const storedPaused = sessionStorage.getItem(STORAGE_KEY) === "1";
    setRunning(!mq.matches && !storedPaused);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setRunning(false);
      } else {
        setRunning(sessionStorage.getItem(STORAGE_KEY) !== "1");
      }
    };
    mq.addEventListener("change", onMotionChange);
    return () => mq.removeEventListener("change", onMotionChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!running) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const sprites = [makeSprite(0), makeSprite(1), makeSprite(2)] as const;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakes: Flake[] = Array.from({ length: targetFlakeCount(width) }, () =>
      createFlake(width, height, true),
    );

    const syncCount = () => {
      resize();
      const desired = targetFlakeCount(width);
      while (flakes.length < desired) flakes.push(createFlake(width, height, true));
      if (flakes.length > desired) flakes.length = desired;
    };

    window.addEventListener("resize", syncCount);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      if (document.visibilityState === "hidden") {
        lastTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const breeze = 12 + Math.sin(elapsed * 0.25) * 6;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const swayX = Math.sin(elapsed * f.swaySpeed + f.phase) * f.swayAmp;
        f.x += breeze * dt * (f.layer === 0 ? 0.55 : f.layer === 1 ? 0.85 : 1.15);

        let drawX = f.x + swayX;
        const pad = f.radius * 3;
        if (f.y > height + pad) {
          f.y = -pad;
          f.x = Math.random() * width;
          drawX = f.x + swayX;
        }
        if (f.x > width + pad) f.x -= width + pad * 2;
        if (f.x < -pad) f.x += width + pad * 2;

        if (drawX > width + pad) drawX -= width + pad * 2;
        if (drawX < -pad) drawX += width + pad * 2;

        const d = f.radius * 2.4;
        ctx.globalAlpha = f.opacity;
        ctx.drawImage(sprites[f.layer], drawX - d / 2, f.y - d / 2, d, d);
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncCount);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [running]);

  function toggleSnow() {
    setRunning((prev) => {
      const next = !prev;
      sessionStorage.setItem(STORAGE_KEY, next ? "0" : "1");
      return next;
    });
  }

  return (
    <>
      <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />
      <button
        type="button"
        className={path === "/order" ? "snow-toggle-btn snow-toggle-order" : "snow-toggle-btn"}
        onClick={toggleSnow}
      >
        <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
          <path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5L4.9 17.5" />
          <path d="M9.5 4.2L12 6.6l2.5-2.4M9.5 19.8L12 17.4l2.5 2.4" />
        </svg>
        <span>{running ? "Pause snow" : "Play snow"}</span>
      </button>
    </>
  );
}
