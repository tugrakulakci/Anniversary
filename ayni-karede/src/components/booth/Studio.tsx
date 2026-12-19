"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { demo, type Strip } from "@/lib/booth/session";

import { exchange, type Access } from "@/lib/booth/share";
import { Invitation } from "./Invitation";
import { Result } from "../gift/Result";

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

export function Studio({
  initial,
  guestKey = "",
}: {
  initial?: ReturnType<typeof demo>;
  guestKey?: string;
}) {
  const router = useRouter();
  const [booth] = useState(() => initial ?? demo());
  const [strip, setStrip] = useState(booth.status);
  const [index, select] = useState(0);
  const [locked, setLocked] = useState(false);
  const side = strip.phase === "draft" ? "left" : "right";
  const review = index < 0;

  const [access, setAccess] = useState<Access>();
  const [error, setError] = useState("");
  async function finish() {
    if (locked) return;
    setLocked(true);
    setError("");
    try {
      if (side === "left") {
        const response = await exchange("create", "", strip.left);
        setAccess(await response.json());
        setStrip(booth.invite());
      } else {
        if (guestKey) await exchange("finish", guestKey, strip.right);
        setStrip(booth.complete());
      }
    } catch (e) {
      setError(
        e instanceof Error && e.message === "409"
          ? "Şerit zaten tamamlandı. Bağlantıyı yeniden aç."
          : "Şerit kaydedilemedi. Lütfen tekrar dene.",
      );
    } finally {
      setLocked(false);
    }
  }
  if (strip.phase === "completed")
    return (
      <Result
        strip={strip}
        restart={() => {
          if (initial) {
            router.push("/");
            return;
          }
          setAccess(undefined);
          booth.remove();
          setStrip(booth.create());

          select(0);
        }}
      />
    );

  const waiting = strip.phase === "invited";
  return (
    <section className="booth">
      <header>
        <span className="star" aria-hidden>
          ✳
        </span>
        <h1>
          {waiting ? (
            "Şerit hazır"
          ) : review ? (
            "Son kontrol"
          ) : (
            <>
              Aynı <br />
              Karede
            </>
          )}
        </h1>
        <p className="counter">
          {waiting
            ? "04 / 04"
            : review
              ? "04 / 04"
              : "0" + (index + 1) + " / 04"}
        </p>
      </header>
      {strip.left.map((_, i) =>
        index === i ? (
          <Capture
            key={side + i}
            side={side}
            index={i}
            left={strip.left[i] ?? undefined}
            save={async (photo) => {
              setLocked(true);
              try {
                const next = await booth.save(side, i, photo);
                setStrip(next);
                select(next[side].indexOf(null));
              } finally {
                setLocked(false);
              }
            }}
          />
        ) : (
          <button
            className="pair"
            key={i}
            style={{ gridRow: i + 1 }}
            disabled={locked || waiting}
            aria-label={
              i + 1 + ". kareyi " + (strip[side][i] ? "yenile" : "seç")
            }
            onClick={() => select(i)}
          >
            <Row strip={strip} i={i} />
          </button>
        ),
      )}
      {review && (
        <aside>
          {waiting && access ? (
            <Invitation access={access} onResult={setStrip} />
          ) : (
            <>
              <p>
                Karelere dokunarak yeniden çekebilirsin. Onaydan sonra
                seçimlerin sabitlenir.
              </p>
              {error && <p role="alert">{error}</p>}
              <button disabled={locked} onClick={finish}>
                {side === "left" ? "Bağlantı oluştur" : "Şeridi tamamla"}
              </button>
            </>
          )}
        </aside>
      )}
      {!review && !strip[side].includes(null) && (
        <button className="back plain" onClick={() => select(-1)}>
          Kontrole dön
        </button>
      )}
    </section>
  );
}
