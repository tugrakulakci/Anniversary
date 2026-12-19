"use client";
import { useState } from "react";
import { demo, type Strip } from "@/lib/booth/session";
import { story } from "@/lib/booth/story";
import { Result } from "../gift/Result";
import { Envelope } from "../gift/Envelope";
import { Capture, Picture } from "./Capture";

function Row({ strip, i }: { strip: Strip; i: number }) {
  return (
    <>
      {(["left", "right"] as const).map((s) => (
        <span key={s}>
          {strip[s][i] ? (
            <Picture
              photo={strip[s][i]}
              alt={(s === "left" ? "L" : "R") + (i + 1)}
            />
          ) : null}
        </span>
      ))}
    </>
  );
}

export function Studio({ initial }: { initial?: ReturnType<typeof demo> }) {
  const [booth] = useState(() => initial ?? demo());
  const [strip, setStrip] = useState(booth.status);
  const [index, select] = useState(0);
  const [guest, setGuest] = useState(false);
  const [locked, setLocked] = useState(false);
  const side = strip.phase === "draft" ? "left" : "right";
  const review = index < 0;
  function finish() {
    if (side === "left") setStrip(booth.invite());
    else setStrip(booth.complete());
  }
  if (strip.phase === "invited" && !guest)
    return (
      <section>
        <p className="kicker">Hazırlayan · 4 / 4</p>
        <h1>Sol taraf hazır.</h1>
        <p className="mb-6">Bu provada daveti aynı ekranda açabilirsin.</p>
        {process.env.NODE_ENV === "development" && (
          <button onClick={() => setGuest(true)}>Davetli görünümüne geç</button>
        )}
        <p className="note">Sayfayı yenilersen şerit silinir.</p>
      </section>
    );
  if (strip.phase === "invited")
    return (
      <Envelope
        onOpen={() => {
          setStrip(booth.open());
          select(0);
        }}
      />
    );
  if (strip.phase === "completed")
    return (
      <Result
        strip={strip}
        restart={() => {
          booth.remove();
          setStrip(booth.create());
          setGuest(false);
          select(0);
        }}
      />
    );
  return (
    <section className="w-full max-w-[960px]">
      <p className="kicker">
        {side === "left" ? "Hazırlayan" : "Davetli"} ·{" "}
        {review ? "4" : index + 1} / 4
      </p>
      <h1>
        {review ? "Son bir bakış" : story.poses[index][side === "left" ? 0 : 1]}
      </h1>
      <div className={review ? "review" : "studio"}>
        {!review && (
          <div className="min-w-0">
            <Capture
              key={side + index}
              side={side}
              index={index}
              left={strip.left[index] ?? undefined}
              save={async (photo) => {
                setLocked(true);
                try {
                  const next = await booth.save(side, index, photo);
                  setStrip(next);
                  select(next[side].indexOf(null));
                } finally {
                  setLocked(false);
                }
              }}
            />
          </div>
        )}
        <nav aria-label="Pozlar">
          {story.poses.map((_, i) => (
            <button
              key={i}
              disabled={locked}
              aria-current={index === i ? "step" : undefined}
              aria-label={
                i + 1 + ". pozu " + (strip[side][i] ? "yenile" : "seç")
              }
              onClick={() => select(i)}
            >
              <Row strip={strip} i={i} />
              <strong>
                {i + 1}
                {strip[side][i] ? " ✓" : ""}
              </strong>
            </button>
          ))}
        </nav>
      </div>
      {review ? (
        <>
          <p className="my-4">
            Değiştirmek istediğin kareye dokun.
            <br />
            Bundan sonra pozları değiştiremeyeceksin.
          </p>
          <button onClick={finish}>
            {side === "left" ? "Davet oluştur" : "Şeridi tamamla"}
          </button>
        </>
      ) : (
        !strip[side].includes(null) && (
          <button className="plain" onClick={() => select(-1)}>
            Kontrole dön
          </button>
        )
      )}
      <p className="note">
        Yerel prova · Sayfayı yenilersen tüm pozlar silinir.
      </p>
    </section>
  );
}
