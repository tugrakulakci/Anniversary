"use client";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { story, samplePhoto, type Side } from "@/lib/booth/story";
import { RequestError } from "@/lib/booth/live";
import { render, jpeg } from "@/lib/booth/photo";

export function Picture({ photo, alt }: { photo: Blob; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const url = URL.createObjectURL(photo);
    ref.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  return <img ref={ref} alt={alt} />;
}

type Props = {
  side: Side;
  index: number;
  left?: Blob;
  hasDraft: boolean;
  save: (photo: Blob) => Promise<void>;
};
export function Capture({ side, index, left, hasDraft, save }: Props) {
  const video = useRef<HTMLVideoElement>(null),
    preview = useRef<HTMLDivElement>(null);
  const stream = useRef<MediaStream | null>(null),
    bitmap = useRef<ImageBitmap | null>(null);
  const generation = useRef(0),
    timer = useRef(0),
    busy = useRef(false);
  const [camera, setCamera] = useState<"off" | "waiting" | "live">("off");
  const [ready, setReady] = useState(false),
    [count, setCount] = useState(0);
  const [crop, setCrop] = useState<number[] | null>(null);
  const [flash, setFlash] = useState(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  function release() {
    generation.current++;
    clearInterval(timer.current);
    timer.current = 0;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    bitmap.current?.close();
    bitmap.current = null;
  }
  function reset() {
    release();
    setReady(false);
    setCount(0);
    setCamera("off");
    setCrop(null);
    setError("");
    setPhoto(null);
    setFlash(false);
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        clearInterval(timer.current);
        timer.current = 0;
        setCount(0);
        if (!bitmap.current) {
          generation.current++;
          stream.current?.getTracks().forEach((t) => t.stop());
          stream.current = null;
          setCamera("off");
          setReady(false);
        }
      }
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      release();
    };
  }, []);
  useEffect(() => {
    if (camera === "live" && video.current)
      video.current.srcObject = stream.current;
  }, [camera]);
  useEffect(() => {
    if (crop && preview.current && bitmap.current)
      preview.current.replaceChildren(
        render(bitmap.current, story.monochrome, ...crop),
      );
  }, [crop]);
  async function start() {
    reset();
    const id = generation.current;
    setCamera("waiting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      if (id !== generation.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      setCamera("live");
    } catch (e) {
      if (id !== generation.current) return;
      setCamera("off");
      setError(
        e instanceof DOMException && e.name === "NotReadableError"
          ? "Kamera meşgul. Diğer uygulamaları kapatıp tekrar dene."
          : "Kameraya erişemedim. İstersen galerinden bir fotoğraf seç.",
      );
    }
  }
  async function gallery(image: File) {
    reset();
    const id = generation.current;
    try {
      const source = await createImageBitmap(image, {
        imageOrientation: "from-image",
      });
      if (id !== generation.current) {
        source.close();
        return;
      }
      bitmap.current = source;
      setCrop([1, 0, 0]);
    } catch {
      if (id === generation.current)
        setError("Bu fotoğrafı açamadım. JPEG veya PNG seç.");
    }
  }
  async function freeze() {
    const id = generation.current;
    try {
      const frame = crop
        ? preview.current!.querySelector("canvas")!
        : render(video.current!, story.monochrome);
      const result = await jpeg(frame);
      if (id === generation.current) {
        reset();
        setPhoto(result);
        setFlash(!crop);
      }
    } catch {
      if (id === generation.current)
        setError("Kare hazır değil. Lütfen tekrar dene.");
    }
  }
  function shutter() {
    if (timer.current || !ready) return;
    let remaining = story.seconds;
    setCount(remaining);
    timer.current = window.setInterval(() => {
      if (document.hidden || --remaining <= 0) {
        clearInterval(timer.current);
        timer.current = 0;
        setCount(0);
        if (!document.hidden) void freeze();
      } else setCount(remaining);
    }, 1000);
  }
  async function confirm() {
    if (!photo || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await save(photo);
      reset();
    } catch (err) {
      setError(
        err instanceof RequestError && err.code
          ? err.message
          : "Bu kare henüz kaydedilmedi.",
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  const expanded = camera === "live" || !!crop || !!photo;
  const pane = (
    <div className="pane viewfinder" data-flash={flash}>
      {photo ? (
        <Picture photo={photo} alt="Çekilen poz" />
      ) : crop ? (
        <div ref={preview} />
      ) : camera === "live" ? (
        <video
          autoPlay
          muted
          playsInline
          ref={video}
          style={{
            transform: "scaleX(-1)",
            filter: story.monochrome ? "grayscale(1)" : "none",
          }}
          onPlaying={(e) =>
            setReady(
              !!(e.currentTarget.videoWidth && e.currentTarget.videoHeight),
            )
          }
        />
      ) : (
        <span>
          {camera === "waiting" ? (
            "İzin bekleniyor…"
          ) : (
            <button
              type="button"
              className="open-camera"
              aria-label="Seçili karede kamerayı aç"
              onClick={start}
            >
              <svg
                aria-hidden="true"
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M3 10h6l3-4h8l3 4h6v16H3Z" />
                <circle cx="16" cy="17" r="5" />
              </svg>
            </button>
          )}
        </span>
      )}
      {!!count && (
        <b role="timer" aria-live="polite">
          {count}
        </b>
      )}
    </div>
  );
  return (
    <>
      <div
        className="pair active"
        data-expanded={expanded}
        style={{ gridRow: `var(--active-row, ${index + 1})` }}
      >
        {side === "left" ? (
          pane
        ) : (
          <div className="pane">
            {left && <Picture photo={left} alt={"Sol poz " + (index + 1)} />}
          </div>
        )}
        {side === "right" ? pane : <div className="pane blank" />}
      </div>
      <aside>
        {error && <p role="alert">{error}</p>}
        {crop && (
          <div className="adjust">
            {["Yakınlaştır", "Yatay kaydır", "Dikey kaydır"].map((name, i) => (
              <label key={name}>
                {name}
                <input
                  type="range"
                  min={i ? -1 : 1}
                  max={i ? 1 : 4}
                  step=".01"
                  value={crop[i]}
                  onChange={(e) =>
                    setCrop(crop.map((v, j) => (j === i ? +e.target.value : v)))
                  }
                />
              </label>
            ))}
          </div>
        )}
        <div className="actions">
          {photo ? (
            <>
              <button disabled={saving} onClick={confirm}>
                {saving
                  ? "Kaydediliyor…"
                  : error
                    ? "Tekrar dene"
                    : "Bunu kullan"}
              </button>
              <button className="plain" disabled={saving} onClick={reset}>
                Tekrar çek
              </button>
            </>
          ) : count ? (
            <button
              onClick={() => {
                clearInterval(timer.current);
                timer.current = 0;
                setCount(0);
              }}
            >
              İptal
            </button>
          ) : (
            <>
              {crop ? (
                <button onClick={freeze}>Kırpmayı onayla</button>
              ) : camera === "off" ? (
                <button onClick={start}>Kamerayı aç</button>
              ) : (
                camera === "live" && (
                  <div className="shutter-group">
                    <button
                      type="button"
                      className="shutter"
                      aria-label="Fotoğraf çek"
                      aria-describedby="timer-delay"
                      disabled={!ready}
                      onClick={shutter}
                    />
                    <span id="timer-delay">{story.seconds} sn</span>
                  </div>
                )
              )}

              <input
                hidden
                ref={file}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void gallery(f);
                  e.target.value = "";
                }}
              />
              <button className="plain" onClick={() => file.current?.click()}>
                Galeriden seç
              </button>
              {(camera !== "off" || crop) && (
                <button className="quiet" onClick={reset}>
                  Vazgeç
                </button>
              )}
              {process.env.NODE_ENV === "development" &&
                camera === "off" &&
                !crop && (
                  <button
                    className="sample"
                    onClick={() => {
                      reset();
                      const id = generation.current;
                      samplePhoto(side, index)
                        .then((blob) => {
                          if (id === generation.current) setPhoto(blob);
                        })
                        .catch(() => setError("Örnek açılamadı."));
                    }}
                  >
                    Örnek kare
                  </button>
                )}
            </>
          )}
        </div>
        {(photo || (hasDraft && !expanded)) && (
          <p className="hint">
            {photo
              ? "Yenilersen onaylanmamış kare silinir."
              : "Sayfayı yenilersen çekimlerin silinir."}
          </p>
        )}
      </aside>
    </>
  );
}
