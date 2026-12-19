import { BoothHeader } from "@/components/booth/BoothHeader";
import { useEffect, useState } from "react";
import { story } from "@/lib/booth/story";
import { formatDate } from "@/lib/booth/caption";
import type { Strip } from "@/lib/booth/session";
import { printStrip } from "@/lib/booth/download";

export function Result({
  strip,
  restart,
  publicBooth = false,
  message,
}: {
  strip: Strip;
  restart: () => void;
  publicBooth?: boolean;
  message?: import("@/lib/booth/live").Message;
}) {
  const [letter, show] = useState(false);
  const [printed, setPrinted] = useState(false);
  const [url, setUrl] = useState("");
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    async function prepare() {
      const blob = await printStrip(strip, controller.signal);
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      const photo = new Image();
      photo.src = objectUrl;
      await photo.decode();
      if (!controller.signal.aborted) setUrl(objectUrl);
    }
    prepare().catch(() => {
      if (!controller.signal.aborted) fail(true);
    });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [strip, attempt]);

  if (strip.phase !== "completed") return null;
  if (letter)
    return (
      <section>
        <article className="letter">
          <h1>{message?.salutation ?? story.salutation},</h1>
          <p>{message?.text ?? story.letter}</p>
          <footer>{message?.author ?? story.owner}</footer>
        </article>
        <button onClick={() => show(false)}>Şeride dön</button>
      </section>
    );
  const caption = [strip.caption.names, formatDate(strip.caption.date)]
    .filter(Boolean)
    .join(" · ");
  return (
    <section className="booth print" data-printing={!!url && !printed}>
      <BoothHeader title={publicBooth ? "Şerit hazır" : "İkimiz"} />
      <div className="strip">
        {url ? (
          <img
            src={url}
            alt={"Dört karelik fotoğraf şeridi · " + caption}
            width={1920}
            height={4020}
            onAnimationEnd={() => setPrinted(true)}
          />
        ) : failed ? (
          <div role="alert">
            <p>Şerit hazırlanamadı.</p>
            <button
              onClick={() => {
                fail(false);
                retry((n) => n + 1);
              }}
            >
              Tekrar dene
            </button>
          </div>
        ) : (
          <p role="status">Fotoğraflarımız hazırlanıyor…</p>
        )}
      </div>
      <aside>
        {url ? (
          <a
            className="download"
            href={url}
            download="duet.png"
            onClick={() => setRequested(true)}
          >
            Şeridi kaydet
          </a>
        ) : (
          <button disabled>Şeridi kaydet</button>
        )}
        {requested && url && (
          <p className="feedback" role="status">
            İndirme istendi. Dosya görünmüyorsa{" "}
            <a href={url} target="_blank" rel="noreferrer">
              tam boy aç
            </a>
            .
          </p>
        )}
        {!publicBooth && (
          <button
            className="plain"
            onClick={() => {
              if (url) setPrinted(true);
              show(true);
            }}
          >
            Mektubunu aç
          </button>
        )}
        <button className="quiet" onClick={restart}>
          Başa dön
        </button>
      </aside>
    </section>
  );
}
