import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

// The band turns toward the pointer, the way an object turns in a hand. It is
// the only thing on the hero that follows the reader, and it settles when they
// leave. With motion paused or reduced it stays still.

const SPRING = { stiffness: 140, damping: 16, mass: 0.6 };

function motionAllowed() {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "off") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function BandTilt({ className = "", children }) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, SPRING);
  const sy = useSpring(py, SPRING);
  const rotateY = useTransform(sx, [-1, 1], [-22, 22]);
  const rotateX = useTransform(sy, [-1, 1], [18, -18]);

  const onMove = (e) => {
    if (!motionAllowed()) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      className={className}
      style={{ perspective: 900 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        {children}
      </motion.div>
    </div>
  );
}
