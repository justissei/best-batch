"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Animasi scroll sinematik halaman utama (pin + zoom besar ala trailer, memakai visual BEST BATCH sendiri):
 * - Desktop (≥1024px): Hero di-pin, watermark `BATCH` membesar lalu memudar, teks naik keluar,
 *   bingkai visual sedikit membesar. Di layar kecil Hero tidak di-pin (lebih tinggi dari viewport).
 * - Judul `<h2>` tiap section muncul (slide-up) saat masuk layar.
 * - Seluruhnya dimatikan bila pengguna memilih `prefers-reduced-motion`.
 * Tidak pernah menganimasikan `<header>` (lihat CLAUDE.md).
 *
 * Digunakan oleh: src/app/[locale]/page.tsx
 */
export function HomeScrollFx({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          motionOk: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desktop, motionOk } = ctx.conditions as { desktop: boolean; motionOk: boolean };
          if (!motionOk) return;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: "[data-hero]",
              start: "top top",
              end: desktop ? "+=80%" : "bottom top",
              pin: desktop,
              scrub: 1,
            },
          });
          tl.fromTo(
            "[data-hero-mark]",
            { x: 0, y: 0, xPercent: -50, yPercent: -50, rotation: -3, scale: 1, autoAlpha: 1 },
            { rotation: 0, scale: 7, autoAlpha: 0, ease: "power2.in" },
            0
          )
            .to("[data-hero-copy]", { yPercent: -25, autoAlpha: 0, ease: "none" }, 0)
            .fromTo("[data-hero-visual]", { scale: 0.92 }, { scale: 1.04, ease: "none" }, 0);

          ScrollTrigger.batch(gsap.utils.toArray<HTMLElement>("section h2", scope.current), {
            start: "top 88%",
            once: true,
            onEnter: (els) =>
              gsap.from(els, { autoAlpha: 0, y: 40, duration: 0.8, stagger: 0.12, ease: "power3.out" }),
          });
        }
      );
    },
    { scope }
  );

  return <div ref={scope}>{children}</div>;
}
