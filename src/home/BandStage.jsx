import { useEffect, useRef } from "react";
import { loadScene } from "./loadScene.js";
import { useStill } from "./useStill.js";

// One big band lying across the page, with words in its scales. It is a
// picture of something the page also says in text, so it is hidden from
// screen readers.

export default function BandStage({ design = "coral", words, talking = true, restart = true, shed = null, oldWords = "", straight = false, className = "" }) {
  const { still } = useStill();
  const box = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const latest = useRef(null);

  useEffect(() => {
    latest.current = { design, words, talking, restart, still, shed, oldWords, straight };
  });

  useEffect(() => {
    let gone = false;
    const start = () =>
      loadScene()
        .then((createScene) => {
          if (gone) return;
          const now = latest.current;
          const s = createScene({ canvas: canvas.current, section: box.current, design: now.design, straight: now.straight });
          if (now.shed !== null) s.setShed(now.shed, now.oldWords);
          s.say(now.words, { on: now.talking });
          s.setStill(now.still);
          scene.current = s;
          if (import.meta.env.DEV) (window.vividaStages ??= []).push(s);
        })
        .catch(() => {}); // No WebGL: the words around the band still say it all.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: "500px" },
    );
    near.observe(box.current);
    return () => {
      gone = true;
      near.disconnect();
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.setDesign(design), [design]);
  useEffect(
    () => scene.current?.say(words, { on: talking, restart: latest.current.restart }),
    [words, talking],
  );
  useEffect(() => {
    if (shed !== null) scene.current?.setShed(shed, oldWords);
  }, [shed, oldWords]);
  useEffect(() => scene.current?.setStill(still), [still]);

  return (
    <div ref={box} className={`vh-stage ${className}`} aria-hidden="true">
      <canvas ref={canvas} className="vh-canvas" />
    </div>
  );
}
