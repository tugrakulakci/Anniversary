"use client";
import { useEffect, useRef, useState } from "react";
import { story } from "@/lib/booth/story";
export function Envelope({ onOpen }: { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function open() {
    if (timer.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onOpen();
    setOpening(true);
    timer.current = window.setTimeout(onOpen, 950);
  }
  return (
    <section className="invitation">
      <div aria-hidden className={"envelope " + (opening ? "opening" : "")}>
        <div className="flap" />
        <div className="card">
          <div className="film">
            {["☾", "♡", "✧", "☼"].map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <em>{story.salutation},</em>
        </div>
        <div className="pocket" />
        <i className="recipient">{story.salutation}</i>
        <div className="seal">♥</div>
      </div>
      <h1>{story.cover}</h1>
      <button disabled={opening} onClick={open}>
        Zarfı aç{" "}
        <span aria-hidden className="ml-4">
          →
        </span>
      </button>
    </section>
  );
}
