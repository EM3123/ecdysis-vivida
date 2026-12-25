import { useEffect, useRef } from "react";
import { cx } from "../ui/logic.js";
import { BLEED, createParticles } from "./particles.js";
import { motionAllowed } from "./motion.js";

// A picture that gathers out of particles, and sheds into the next picture when
// `src` changes. The real <img> is the child. It is what shows without WebGL,
// with motion paused or reduced, and whenever the particles are at rest, so the
// canvas is never the only copy of anything.

const phone = () => window.matchMedia("(pointer: coarse)").matches;

async function loaded(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

export default function ParticleImage({ src, className, children }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const engine = useRef(null);

  // One engine for as long as the picture is on the page. It is only built the
  // first time the picture comes into view.
  useEffect(() => {
    const el = box.current;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && motionAllowed()) engine.current?.resume();
      else engine.current?.stop();
    });
    seen.observe(el);
    // The pause button and the setting for less motion both show the plain image.
    const paused = new MutationObserver(() => {
      if (!motionAllowed()) {
        engine.current?.stop();
        el.dataset.particles = "rest";
      }
    });
    paused.observe(document.documentElement, {
      attributeFilter: ["data-motion"],
    });
    return () => {
      seen.disconnect();
      paused.disconnect();
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!motionAllowed() || !window.WebGL2RenderingContext) return;
    let current = true;
    const first = !engine.current;
    if (first) el.dataset.particles = "wait";
    const plain = () => {
      if (current) el.dataset.particles = "rest";
    };
    const run = async () => {
      const img = await loaded(src);
      if (!current || !motionAllowed()) return plain();
      if (!engine.current) {
        const c = canvas.current;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        c.width = Math.round(c.clientWidth * scale);
        c.height = Math.round(c.clientHeight * scale);
        engine.current = createParticles(c, {
          count: phone() ? 32000 : 70000,
          onRest: () => {
            el.dataset.particles = "rest";
          },
        });
      }
      if (!engine.current) return plain();
      engine.current.show(img);
      el.dataset.particles = "on";
    };

    if (!first) {
      run().catch(plain);
      return () => {
        current = false;
      };
    }
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        run().catch(plain);
      },
      { threshold: 0.35 },
    );
    near.observe(el);
    return () => {
      current = false;
      near.disconnect();
    };
  }, [src]);

  const onPointerMove = (e) => {
    if (!engine.current || e.pointerType !== "mouse" || !motionAllowed())
      return;
    const r = box.current.getBoundingClientRect();
    const speed = Math.hypot(e.movementX, e.movementY);
    if (speed < 2) return;
    engine.current.push(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      1 - ((e.clientY - r.top) / r.height) * 2,
      Math.min(0.5, speed / 40),
    );
    box.current.dataset.particles = "on";
  };

  return (
    <div
      ref={box}
      className={cx("particle-image", className)}
      onPointerMove={onPointerMove}
    >
      {children}
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          inset: `${-BLEED * 100}%`,
          width: `${(1 + BLEED * 2) * 100}%`,
          height: `${(1 + BLEED * 2) * 100}%`,
        }}
      />
    </div>
  );
}
