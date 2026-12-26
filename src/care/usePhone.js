import { useCallback, useEffect, useRef, useState } from "react";
import { unlock } from "./lock.js";
import { LOCKED } from "./sam.js";
import { rowsFrom, sentence, tipAt, TIPS } from "./whispers.js";
import { createWhisperScreen, H, SKIN_TOP } from "./whisperScreen.js";

// One phone being held to the band: its tap, its screen, and the thumb on it.
// `phoneKey` is the key the phone holds, or null for a stranger's phone, which
// is left with the locked text exactly as it came off the band.

const TAPPED = 1.25; // seconds until the phone reaches the band
const READ = 2; // and until the card is up
// Screen readers press with a pointer that has no size, and can't hold it down.
const isVirtual = (e) =>
  (e.width === 0 && e.height === 0) ||
  (e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "mouse");

const THUMB = 62; // how far above a fingertip the words sit, so it can't cover them

export function usePhone({ phoneKey, still, near }) {
  const canvas = useRef(null);
  const mirror = useRef(null);
  const run = useRef(null);
  const [mode, setMode] = useState("wait");
  const [tip, setTip] = useState(-1);
  const [rows, setRows] = useState(() => rowsFrom("", true));
  const live = useRef({ rows, still, near });

  useEffect(() => {
    live.current = { rows, still, near };
    run.current?.wake();
  }, [rows, still, near]);

  // What this phone can make of what it was given.
  useEffect(() => {
    let gone = false;
    const show = (r) => !gone && setRows(r);
    if (!phoneKey) show(rowsFrom(LOCKED, false));
    else
      unlock(LOCKED, phoneKey)
        .then((text) => show(rowsFrom(text, true)))
        .catch(() => show(rowsFrom(LOCKED, false)));
    return () => {
      gone = true;
    };
  }, [phoneKey]);

  useEffect(() => {
    const screen = createWhisperScreen(canvas.current, Math.min(3, (window.devicePixelRatio || 1) * 1.25));
    const small = mirror.current;
    const g = small.getContext("2d");
    g.imageSmoothingQuality = "high";
    const s = { t: 0, time: 0, tip: -1, col: 0, held: 0, calling: 0, mode: "", last: 0, raf: 0 };

    const frame = (now) => {
      s.raf = 0;
      const { rows: words, still: calm, near: close } = live.current;
      const dt = Math.min(0.05, s.last ? (now - s.last) / 1000 : 0.016);
      s.last = now;
      s.time += dt;
      if (calm) s.t = Math.max(s.t, READ + 1);
      else if (close) s.t += dt;
      s.held = s.tip < 0 ? 0 : s.held + (calm ? 1 : dt);
      s.calling = Math.max(0, s.calling - dt);
      const next = s.t < TAPPED ? "wait" : s.t < READ ? "read" : "card";
      if (next !== s.mode) {
        s.mode = next;
        setMode(next);
      }
      const moving = screen.step(calm ? 1 : dt, s, words);
      screen.draw({ mode: next, t: s.t - (next === "read" ? TAPPED : READ), time: s.time, rows: words, calling: s.calling > 0 });
      g.drawImage(canvas.current, 0, 0, small.width, small.height);
      if ((close && s.t < READ + 0.6) || moving || s.tip >= 0 || s.calling > 0) s.raf = requestAnimationFrame(frame);
      else s.last = 0;
    };
    const wake = () => {
      if (!s.raf) s.raf = requestAnimationFrame(frame);
    };
    run.current = { s, wake };
    wake();
    return () => {
      cancelAnimationFrame(s.raf);
      run.current = null;
    };
  }, []);

  const open = useCallback((next, col = 9) => {
    const { s, wake } = run.current;
    if (s.mode !== "card" || s.tip === next) return;
    if (s.tip < 0) s.held = 0;
    s.tip = next;
    s.col = col;
    setTip(next);
    wake();
  }, []);
  const close = useCallback(() => {
    if (!run.current) return;
    run.current.s.tip = -1;
    setTip(-1);
    run.current.wake();
  }, []);

  // Nothing stays open once the phone is put down, locked or switched away.
  useEffect(() => {
    window.addEventListener("blur", close);
    document.addEventListener("visibilitychange", close);
    return () => {
      window.removeEventListener("blur", close);
      document.removeEventListener("visibilitychange", close);
    };
  }, [close]);

  const last = useRef(0); // where arrow keys start from
  const pressed = useRef(false);
  const lifted = useRef(-1e4); // when a real press last ended
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const point = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const unit = (H - SKIN_TOP) / box.height;
    const y = (e.clientY - box.top) * unit - (e.pointerType === "mouse" ? 0 : THUMB);
    last.current = tipAt(y / (H - SKIN_TOP));
    open(last.current, Math.floor(((e.clientX - box.left) / box.width) * 20));
  };

  const hold = {
    onPointerDown: (e) => {
      if (e.button !== 0 || isVirtual(e)) return;
      pressed.current = true;
      clearTimeout(timer.current);
      e.currentTarget.setPointerCapture(e.pointerId);
      point(e);
    },
    onPointerMove: (e) => e.currentTarget.hasPointerCapture(e.pointerId) && point(e),
    onPointerUp: (e) => {
      if (pressed.current) lifted.current = e.timeStamp;
      pressed.current = false;
      close();
    },
    onPointerCancel: close,
    onLostPointerCapture: close,
    onContextMenu: (e) => e.preventDefault(),
    onBlur: close,
    onKeyDown: (e) => {
      const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      const press = e.key === " " || e.key === "Enter";
      if (!press && !move) return;
      e.preventDefault();
      clearTimeout(timer.current);
      if (move) last.current = Math.min(TIPS - 1, Math.max(0, last.current + move));
      open(last.current);
    },
    onKeyUp: (e) => {
      if (e.key === " ") e.preventDefault();
      close();
    },
    // A screen reader sends a bare click and can't hold, so each one opens the
    // next whisper for a few seconds.
    onClick: (e) => {
      if (e.timeStamp - lifted.current < 400) return;
      clearTimeout(timer.current);
      open(last.current);
      last.current = (last.current + 1) % TIPS;
      timer.current = setTimeout(close, 5000);
    },
  };

  const call = () => {
    run.current.s.calling = 2.4;
    run.current.wake();
  };

  return { canvas, mirror, mode, tip, hold, call, said: tip < 0 ? "" : sentence(rows, tip) };
}
