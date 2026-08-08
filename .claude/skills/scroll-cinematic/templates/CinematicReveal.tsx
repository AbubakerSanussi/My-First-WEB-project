/**
 * CinematicReveal.tsx — optional React / Next.js drop-in.
 *
 * Same engine as templates/scroll-cinematic.js, expressed as a component. Use
 * this only when the target project is already React; the plain HTML template
 * is the default and has zero build step.
 *
 *   <CinematicReveal
 *     frameCount={179}
 *     framePath={(i) => `/frames/spin/frame_${String(i).padStart(4, "0")}.jpg`}
 *     bg="#0a0a12"
 *     heightVh={500}
 *     lines={[
 *       { in: 0.02, out: 0.22, content: <h1>Opening headline</h1> },
 *       { in: 0.34, out: 0.55, content: <h2>Second beat</h2> },
 *     ]}
 *   />
 *
 * Next.js note: frames belong in /public/frames/... and this is a client
 * component — keep the "use client" directive at the top.
 */

"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type RevealLine = {
  /** progress (0–1) at which the line is fully in */
  in: number;
  /** progress (0–1) after which it fades out */
  out?: number;
  /** length of the fade ramp in progress units */
  fade?: number;
  content: ReactNode;
};

export type CinematicRevealProps = {
  frameCount: number;
  framePath: (index: number) => string;
  bg?: string;
  /** Section height in vh — taller means a slower scrub. 420–600 is the range. */
  heightVh?: number;
  lines?: RevealLine[];
  className?: string;
  /** Called once every frame has loaded (or errored). */
  onLoaded?: () => void;
};

const DPR_CAP = 2;

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;

export default function CinematicReveal({
  frameCount,
  framePath,
  bg = "#000",
  heightVh = 500,
  lines = [],
  className,
  onLoaded,
}: CinematicRevealProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(-1);
  const progressRef = useRef(0);

  const [loadedCount, setLoadedCount] = useState(0);
  const [ready, setReady] = useState(false);
  const [opacities, setOpacities] = useState<number[]>(() => lines.map(() => 0));

  const loaded = frameCount > 0 && loadedCount >= frameCount;

  /* -- draw ------------------------------------------------------------- */

  const draw = useCallback(
    (index: number, allowFallback = true) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d", { alpha: false });
      if (!canvas || !ctx) return;

      const { width: cw, height: ch } = canvas;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      const img = imagesRef.current[index];
      if (!img?.complete || !img.naturalWidth) {
        if (!allowFallback) return;
        // Fall back to the nearest decoded frame instead of flashing background.
        for (let d = 1; d < frameCount; d++) {
          const a = imagesRef.current[index - d];
          const b = imagesRef.current[index + d];
          if (a?.complete && a.naturalWidth) return draw(index - d, false);
          if (b?.complete && b.naturalWidth) return draw(index + d, false);
        }
        return;
      }

      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    },
    [bg, frameCount]
  );

  /* -- preload ---------------------------------------------------------- */

  useEffect(() => {
    const images: HTMLImageElement[] = [];
    let cancelled = false;
    let settled = 0;

    const done = () => {
      if (cancelled) return;
      settled += 1;
      setLoadedCount(settled);
      if (settled === 1) setReady(true);
      if (settled === frameCount) onLoaded?.();
    };

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = done;
      img.onerror = done; // a missing frame must not stall the sequence
      img.src = framePath(i + 1);
      images[i] = img;
    }

    imagesRef.current = images;
    return () => {
      cancelled = true;
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      imagesRef.current = [];
    };
  }, [frameCount, framePath, onLoaded]);

  /* -- first paint ------------------------------------------------------ */

  useEffect(() => {
    if (ready) draw(0);
  }, [ready, draw]);

  /* -- sizing (HiDPI, capped) ------------------------------------------- */

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      canvas.width = Math.round((canvas.clientWidth || window.innerWidth) * dpr);
      canvas.height = Math.round((canvas.clientHeight || window.innerHeight) * dpr);
      currentFrameRef.current = -1; // geometry changed: force a repaint
      draw(Math.max(0, currentFrameRef.current));
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("orientationchange", resize, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
    };
  }, [draw]);

  /* -- rAF scrub loop --------------------------------------------------- */

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      const el = sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const onScreen = rect.bottom > -200 && rect.top < window.innerHeight + 200;

        if (onScreen) {
          const scrollable = rect.height - window.innerHeight;
          const p = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
          progressRef.current = p;

          const frame = clamp(Math.round(p * (frameCount - 1)), 0, frameCount - 1);
          if (frame !== currentFrameRef.current) {
            currentFrameRef.current = frame;
            draw(frame);
          }

          setOpacities((prev) => {
            let changed = false;
            const next = lines.map((line, i) => {
              const outAt = line.out ?? 1;
              const fade = Math.max(0.001, line.fade ?? 0.08);
              let o: number;
              if (p < line.in) o = clamp((p - (line.in - fade)) / fade, 0, 1);
              else if (p > outAt) o = clamp(1 - (p - outAt) / fade, 0, 1);
              else o = 1;
              if (Math.abs(o - (prev[i] ?? 0)) > 0.01) changed = true;
              return changed ? o : prev[i] ?? o;
            });
            return changed ? next : prev;
          });
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [draw, frameCount, lines]);

  /* -- markup ----------------------------------------------------------- */

  const sectionStyle: CSSProperties = { position: "relative", height: `${heightVh}vh`, background: bg };
  const stageStyle: CSSProperties = { position: "sticky", top: 0, height: "100vh", overflow: "hidden" };
  const canvasStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    display: "block",
    opacity: ready ? 1 : 0,
    transition: "opacity .6s ease",
  };
  const overlayStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    padding: "0 clamp(1.25rem, 5vw, 4rem)",
    zIndex: 2,
  };

  return (
    <section ref={sectionRef} className={className} style={sectionStyle}>
      <div style={stageStyle}>
        <canvas ref={canvasRef} style={canvasStyle} />

        {lines.length > 0 && (
          <div style={overlayStyle}>
            {lines.map((line, i) => (
              <div
                key={i}
                style={{
                  gridArea: "1 / 1",
                  maxWidth: "34ch",
                  opacity: opacities[i] ?? 0,
                  transform: `translate3d(0, ${(1 - (opacities[i] ?? 0)) * 24}px, 0)`,
                  pointerEvents: (opacities[i] ?? 0) > 0.5 ? "auto" : "none",
                  willChange: "opacity, transform",
                }}
              >
                {line.content}
              </div>
            ))}
          </div>
        )}

        {!loaded && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: "3.5rem",
              transform: "translateX(-50%)",
              width: "min(220px, 50vw)",
              zIndex: 3,
            }}
          >
            <div style={{ height: 2, background: "rgba(255,255,255,.15)", borderRadius: 2, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  background: "#fff",
                  transformOrigin: "left center",
                  transform: `scaleX(${frameCount ? loadedCount / frameCount : 0})`,
                  transition: "transform .2s linear",
                }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
