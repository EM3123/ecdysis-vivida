import { useEffect, useRef } from "react";
import { motionAllowed } from "./motion.js";

// What is on the band crossing to the phone, as points that leave the circle on
// the band and land on the screen where the card opens. It plays once for each
// read. The card is already in the page by then, so nothing waits for this.

const COUNT = 170;
const LIFE = 1.15; // seconds until the last point has landed
const COLORS = ["#ff6a4d", "#ffc940", "#1c2a9c"];

export default function DataStream({ from, to, play }) {
  const canvas = useRef(null);

  useEffect(() => {
    if (!play || !motionAllowed() || !from.current || !to.current) return;
    const c = canvas.current;
    const x = c.getContext("2d");
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const box = c.getBoundingClientRect();
    c.width = box.width * scale;
    c.height = box.height * scale;
    const a = from.current.getBoundingClientRect();
    const b = to.current.getBoundingClientRect();
    // The circle is 53% across and 81% down in every render of the band.
    const sx = a.left - box.left + a.width * 0.53;
    const sy = a.top - box.top + a.height * 0.81;
    const points = Array.from({ length: COUNT }, (_, i) => {
      const turn = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 260;
      return {
        x: sx,
        y: sy,
        vx: Math.cos(turn) * speed,
        vy: Math.sin(turn) * speed - 120,
        tx: b.left - box.left + b.width * (0.14 + Math.random() * 0.7),
        ty: b.top - box.top + b.height * (0.1 + Math.random() * 0.45),
        wait: Math.random() * 0.4,
        size: 1.5 + Math.random() * 2.5,
        color: COLORS[i % COLORS.length],
      };
    });
    let frame = 0;
    let last = 0;
    let age = 0;
    const tick = (now) => {
      const dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
      last = now;
      age += dt;
      x.setTransform(scale, 0, 0, scale, 0, 0);
      x.clearRect(0, 0, box.width, box.height);
      if (age > LIFE) return;
      for (const p of points) {
        if (age < p.wait) continue;
        // A spring to the landing spot, with enough drag to stop there.
        p.vx += ((p.tx - p.x) * 90 - p.vx * 13) * dt;
        p.vy += ((p.ty - p.y) * 90 - p.vy * 13) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        x.globalAlpha = Math.min(1, (LIFE - age) * 4);
        x.fillStyle = p.color;
        x.beginPath();
        x.arc(p.x, p.y, p.size, 0, 7);
        x.fill();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      x.clearRect(0, 0, c.width, c.height);
    };
  }, [play, from, to]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full"
    />
  );
}
