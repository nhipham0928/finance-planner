"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  speed: number;
  color: string;
}

interface CrossStar {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  decay: number;
}

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  wobble: number;
  wobbleSpeed: number;
  opacity: number;
}

const STAR_COLORS = ["#E2E8F0", "#CBD5E1", "#F6D68E", "#94A3B8"];

export function CelestialBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(false);

  useEffect(() => {
    if (resolvedTheme) {
      isDarkRef.current = resolvedTheme === "dark";
    }
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    isDarkRef.current = document.documentElement.classList.contains("dark");

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let animationId = 0;

    let stars: Star[] = [];
    let crossStars: CrossStar[] = [];
    const shootingStars: ShootingStar[] = [];
    let snowflakes: Snowflake[] = [];

    function initStarfield() {
      stars = [];
      crossStars = [];

      const starCount = Math.floor((width * height) / 7500);
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.1 + 0.3,
          alpha: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.02 + 0.005,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        });
      }

      const crossCount = Math.max(4, Math.floor(width / 220));
      for (let i = 0; i < crossCount; i++) {
        crossStars.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.8),
          size: Math.random() * 5 + 5,
          alpha: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.015 + 0.005,
          color: "#E5BE6C",
        });
      }
    }

    function initSnowflakes() {
      snowflakes = [];
      const count = Math.max(32, Math.floor(width / 32));

      for (let i = 0; i < count; i++) {
        snowflakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 6 + 5,
          speedY: Math.random() * 1.1 + 0.65,
          speedX: Math.random() * 0.6 + 0.2,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: Math.random() * 0.025 + 0.012,
          opacity: Math.random() * 0.4 + 0.45,
        });
      }
    }

    function drawCrossStar(
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      alpha: number,
      color: string
    ) {
      c.save();
      c.translate(x, y);
      c.globalAlpha = Math.max(0, Math.min(1, alpha));

      const glow = c.createRadialGradient(0, 0, 0, 0, 0, size * 1.2);
      glow.addColorStop(0, color);
      glow.addColorStop(1, "transparent");
      c.fillStyle = glow;
      c.beginPath();
      c.arc(0, 0, size * 1.2, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, -size);
      c.quadraticCurveTo(0, 0, size * 0.16, 0);
      c.quadraticCurveTo(0, 0, 0, size);
      c.quadraticCurveTo(0, 0, -size * 0.16, 0);
      c.quadraticCurveTo(0, 0, 0, -size);
      c.fill();

      c.beginPath();
      c.moveTo(-size * 0.7, 0);
      c.quadraticCurveTo(0, 0, 0, size * 0.12);
      c.quadraticCurveTo(0, 0, size * 0.7, 0);
      c.quadraticCurveTo(0, 0, 0, -size * 0.12);
      c.quadraticCurveTo(0, 0, -size * 0.7, 0);
      c.fill();

      c.restore();
    }

    function drawSnowflake(c: CanvasRenderingContext2D, p: Snowflake) {
      c.save();
      c.translate(p.x, p.y);
      c.globalAlpha = p.opacity;

      const radGrad = c.createRadialGradient(0, 0, 0, 0, 0, p.size * 0.75);
      radGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      radGrad.addColorStop(0.45, "rgba(125, 211, 252, 0.8)");
      radGrad.addColorStop(1, "rgba(186, 230, 253, 0)");

      c.fillStyle = radGrad;
      c.beginPath();
      c.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
      c.fill();

      c.restore();
    }

    function renderFrame(animate: boolean) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      if (!isDarkRef.current) {
        // CHẾ ĐỘ SÁNG: BÔNG TUYẾT RƠI
        for (const p of snowflakes) {
          if (animate) {
            p.y += p.speedY;
            p.x += Math.sin(p.wobble) * 0.9 + p.speedX;
            p.wobble += p.wobbleSpeed;

            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            if (p.x > width + 20) {
              p.x = -20;
            }
          }
          drawSnowflake(ctx, p);
        }
      } else {
        // CHẾ ĐỘ TỐI: BẦU TRỜI SAO & SAO BĂNG
        for (const star of stars) {
          if (animate) star.alpha += star.speed;
          const currentAlpha = 0.1 + 0.35 * Math.abs(Math.sin(star.alpha));
          ctx.fillStyle = star.color;
          ctx.globalAlpha = currentAlpha;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const cs of crossStars) {
          if (animate) cs.alpha += cs.speed;
          const currentAlpha = 0.16 + 0.28 * Math.abs(Math.sin(cs.alpha));
          drawCrossStar(ctx, cs.x, cs.y, cs.size, currentAlpha, cs.color);
        }

        if (animate) {
          if (Math.random() < 0.007 && shootingStars.length < 2) {
            shootingStars.push({
              x: Math.random() * width,
              y: Math.random() * (height * 0.35),
              length: Math.random() * 80 + 60,
              speed: Math.random() * 9 + 7,
              angle: Math.PI / 4,
              opacity: 1,
              decay: 0.015,
            });
          }

          for (let i = shootingStars.length - 1; i >= 0; i--) {
            const ss = shootingStars[i];
            ctx.save();
            ctx.globalAlpha = ss.opacity;
            const endX = ss.x - Math.cos(ss.angle) * ss.length;
            const endY = ss.y - Math.sin(ss.angle) * ss.length;

            const trail = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
            trail.addColorStop(0, "#FFFFFF");
            trail.addColorStop(0.3, "#F6D68E");
            trail.addColorStop(1, "transparent");

            ctx.strokeStyle = trail;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(endX, endY);
            ctx.stroke();
            ctx.restore();

            ss.x += Math.cos(ss.angle) * ss.speed;
            ss.y += Math.sin(ss.angle) * ss.speed;
            ss.opacity -= ss.decay;

            if (ss.opacity <= 0 || ss.x > width + 100 || ss.y > height + 100) {
              shootingStars.splice(i, 1);
            }
          }
        }
      }

      if (animate) {
        animationId = window.requestAnimationFrame(() => renderFrame(true));
      }
    }

    function resizeCanvas() {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initStarfield();
      initSnowflakes();
      if (prefersReducedMotion) {
        renderFrame(false);
      }
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let startTimer: number | undefined;
    if (prefersReducedMotion) {
      renderFrame(false);
    } else {
      startTimer = window.setTimeout(() => {
        renderFrame(true);
      }, 300);
    }

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (startTimer !== undefined) window.clearTimeout(startTimer);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}