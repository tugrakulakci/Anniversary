"use client";
import type { LiveActions } from "@/lib/booth/live";

import { useRouter } from "next/navigation";
import { BoothHeader } from "@/components/booth/BoothHeader";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { demo, type Strip } from "@/lib/booth/session";

import { exchange, type Access } from "@/lib/demo/share";
import { Invitation } from "../demo/Invitation";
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
  live,
  guestKey = "",
}: {
  initial?: ReturnType<typeof demo>;
  guestKey?: string;
  live?: LiveActions;
}) {
  const router = useRouter();
  const [booth] = useState(() => initial ?? demo());
  const [strip, setStrip] = useState(booth.status);
  const studio = useRef<HTMLElement>(null);
  const pendingMotion = useRef<{ from: DOMRect; row: number } | null>(null);
  useLayoutEffect(() => {
    const motion = pendingMotion.current;
    pendingMotion.current = null;
    if (
      !motion ||
      !matchMedia(
        "(max-width:820px) and (prefers-reduced-motion:no-preference)",
      ).matches
    )
      return;
    const row = studio.current?.querySelector<HTMLElement>(
      `[data-row="${motion.row}"]`,
    );
    if (!row) return;
    const target = row.children[strip.phase === "draft" ? 0 : 1];
    const to = target.getBoundingClientRect();
    const { from } = motion;
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    row.classList.add("returning");
    const motionBack = target.animate(
      [
        {
          transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})`,
        },
        { transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
    const cleanup = () => row.classList.remove("returning");
    motionBack.onfinish = cleanup;
    motionBack.oncancel = cleanup;
  }, [strip]);
  const [caption, setCaption] = useState(strip.caption);
  const [index, select] = useState(() =>
    strip.phase === "invited" || strip.phase === "completed"
      ? -1
      : strip[strip.phase === "draft" ? "left" : "right"].indexOf(null),
  );
  const [locked, setLocked] = useState(false);
  const side = strip.phase === "draft" ? "left" : "right";
  const review = index < 0;

  const hasDraft =
    !live &&
    strip.phase !== "completed" &&
    (strip.phase === "invited" || strip[side].some(Boolean));
  useEffect(() => {
    if (!hasDraft) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasDraft]);
  const [access, setAccess] = useState<Access>();
  const [error, setError] = useState("");
  async function finish() {
    if (locked) return;
    setLocked(true);
    setError("");
    try {
      if (live) return await live.finish(caption);
      if (side === "left") {
        const response = await exchange("create", {
          photos: strip.left,
          caption,
        });
        setAccess(await response.json());
        setStrip(booth.invite(caption));
      } else {
        if (guestKey)
          await exchange("finish", { guest: guestKey, photos: strip.right });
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
        publicBooth={live?.publicBooth}
        message={live?.message}
        restart={() => {
          if (live) return live.restart();
          if (initial) {
            router.push("/");
            return;
          }
          setAccess(undefined);
          booth.remove();
          const empty = booth.create();
          setStrip(empty);
          setCaption(empty.caption);

          select(0);
        }}
      />
    );

  const waiting = strip.phase === "invited";
  return (
    <section className="booth" ref={studio}>
      <BoothHeader
        title={waiting ? "Şerit hazır" : review ? "Son kontrol" : undefined}
        current={review ? 4 : index + 1}
        frames={waiting ? strip.left : strip[side]}
      />
      {strip.left.map((_, i) =>
        index === i ? (
          <Capture
            key={side + i}
            side={side}
            index={i}
            left={strip.left[i] ?? undefined}
            hasDraft={hasDraft}
            save={async (photo) => {
              setLocked(true);
              try {
                await live?.save(i + 1, photo);
                const next = await booth.save(side, i, photo);
                const from = studio.current
                  ?.querySelector(".viewfinder")
                  ?.getBoundingClientRect();
                if (from) pendingMotion.current = { from, row: i };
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
            data-row={i}
            style={{ gridRow: `var(--other-row, ${i + 1})` }}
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
          {waiting && live ? (
            live.waiting
          ) : waiting && access ? (
            <Invitation access={access} onResult={setStrip} />
          ) : (
            <>
              <p>
                Değiştirmek istediğin kareye dokun. Onaydan sonra şerit
                kilitlenir.
              </p>
              {side === "left" && (
                <details className="caption-settings">
                  <summary>İsimler ve tarih</summary>
                  <label>
                    İsimler
                    <input
                      type="text"
                      maxLength={60}
                      placeholder={
                        live?.publicBooth ? "Fotoğraf şeridi" : "İkimiz"
                      }
                      disabled={locked}
                      value={caption.names}
                      onChange={(e) =>
                        setCaption({ ...caption, names: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Tarih
                    <input
                      type="date"
                      max="9999-12-31"
                      disabled={locked}
                      value={caption.date}
                      onChange={(e) =>
                        setCaption({ ...caption, date: e.target.value })
                      }
                    />
                  </label>
                </details>
              )}
              {error && <p role="alert">{error}</p>}
              <button disabled={locked} onClick={finish}>
                {locked
                  ? "Hazırlanıyor…"
                  : side === "left"
                    ? "Bağlantı oluştur"
                    : "Şeridi tamamla"}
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
