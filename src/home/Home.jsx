import { Link, useLocation } from "react-router-dom";
import { signupSource } from "../lib/pageMeta.js";
import { useEffect, useRef, useState } from "react";
import { useStill } from "./useStill.js";
import { loadScene } from "./loadScene.js";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
import SignUp from "./SignUp.jsx";
import "./home.css";

// The opening screen. The band does the talking: it speaks in the first person,
// and the scene behind the words lets a visitor hold a phone to it.

export default function Home() {
  const { still } = useStill();
  const [name, setName] = useState("Sam");
  const [mode, setMode] = useState("wait");
  const [failed, setFailed] = useState(false);
  const section = useRef(null);
  const canvas = useRef(null);
  const handle = useRef(null);
  const scene = useRef(null);
  const latest = useRef({ still, name });

  useEffect(() => {
    latest.current = { still, name };
    scene.current?.setStill(still);
    scene.current?.setName(name.trim());
  }, [still, name]);

  useEffect(() => {
    let gone = false;
    loadScene()
      .then((createScene) => {
        if (gone) return;
        scene.current = createScene({
          canvas: canvas.current,
          section: section.current,
          handle: handle.current,
          onState: setMode,
        });
        scene.current.setName(latest.current.name.trim());
        scene.current.setStill(latest.current.still);
        if (import.meta.env.DEV) window.vividaScene = scene.current;
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  const shown = name.trim() || "Sam";

  return (
    <>
    <Header />
    <main id="top">
    <section className="vh" ref={section}>
      <canvas ref={canvas} className="vh-canvas" aria-hidden="true" />

      <h1 className="vh-title">
        <span className="vh-he">He won’t tell you his name.</span>{" "}
        <span className="vh-i">I will.</span>
      </h1>

      <div className="vh-copy">
        <p>
          I’m a soft band for kids who can’t tell a stranger who they are.{" "}
          <button type="button" className="vh-hold" onClick={() => scene.current?.hold()}>
            Hold a phone to me
          </button>{" "}
          and you get a name and a number to call.
        </p>
        <p className="vh-swap">
          <label htmlFor="vh-kid">Put a name on me</label>
          <input
            id="vh-kid"
            value={name}
            maxLength={12}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && scene.current?.hold()}
          />
        </p>
        <p className="vh-notyet">
          I’m not made yet. <a href="#signup">Tell me when you are</a>.{" "}
          Care workers get more, and <Link to="/whisper">I whisper it</Link>.
        </p>
        <p className="vh-render">
          Computer render. The first bands aren’t made yet, and Sam is made up.
        </p>
      </div>

      <button
        ref={handle}
        type="button"
        className="vh-phone"
        onClick={(e) => e.detail === 0 && scene.current?.hold()}
        aria-label="Hold the phone to the band"
        hidden={failed}
      />

      <p className="sr-only" role="status">
        {mode === "card"
          ? `The phone shows: This is ${shown}. Six years old. Hears you, won’t answer. Likes trains. Call Mom.`
          : ""}
      </p>
    </section>
    <SignUp source={signupSource(useLocation().pathname)} />
    </main>
    <Footer />
    </>
  );
}
