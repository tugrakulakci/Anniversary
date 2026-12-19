import { useState } from "react";
import { story } from "@/lib/booth/story";
import { Picture } from "../booth/Capture";
import type { Strip } from "@/lib/booth/session";
import { download } from "@/lib/booth/download";

export function Result({
  strip,
  restart,
}: {
  strip: Strip;
  restart: () => void;
}) {
  const [letter, show] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, fail] = useState(false);
  if (strip.phase !== "completed") return null;
  return letter ? (
    <section>
      <article className="letter">
        <h1>{story.salutation},</h1>
        <p>{story.letter}</p>
        <footer>{story.owner}</footer>
      </article>
      <button onClick={() => show(false)}>Şeride dön</button>
    </section>
  ) : (
    <section className="booth print">
      <header>
        <span className="star" aria-hidden>
          ✳
        </span>
        <h1>İkimiz</h1>
      </header>
      <div className="strip">
        {strip.left.map((photo, i) => (
          <div
            key={i}
            className="pair"
            style={{ gridColumn: 1, aspectRatio: 2 }}
          >
            <span>
              <Picture photo={photo!} alt={"L" + (i + 1)} />
            </span>
            <span>
              <Picture photo={strip.right[i]!} alt={"R" + (i + 1)} />
            </span>
          </div>
        ))}
      </div>
      <aside>
        <button
          disabled={saving}
          onClick={async () => {
            fail(false);
            setSaving(true);
            try {
              await download(strip);
            } catch {
              fail(true);
            } finally {
              setSaving(false);
            }
          }}
        >
          {saving ? "Hazırlanıyor…" : "Şeridi kaydet"}
        </button>
        {failed && <p role="alert">İndirme hazırlanamadı. Tekrar dene.</p>}
        <button className="plain" onClick={() => show(true)}>
          Mektubunu aç
        </button>
        <button className="plain" onClick={restart}>
          Başa dön
        </button>
      </aside>
    </section>
  );
}
