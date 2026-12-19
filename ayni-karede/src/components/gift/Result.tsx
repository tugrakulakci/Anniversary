import { useState } from "react";
import { story } from "@/lib/booth/story";
import { Picture } from "../booth/Capture";
import type { Strip } from "@/lib/booth/session";

export function Result({
  strip,
  restart,
}: {
  strip: Strip;
  restart: () => void;
}) {
  const [letter, show] = useState(false);
  if (strip.phase !== "completed") return null;
  return letter ? (
    <section>
      <article className="letter">
        <h1>{story.salutation},</h1>
        <p>{story.letter}</p>
        <footer>♥　{story.owner}</footer>
      </article>
      <button onClick={() => show(false)}>Şeride dön</button>
    </section>
  ) : (
    <section>
      <p className="kicker">04 / 04　·　Hatıra</p>
      <h1>Artık aynı karedeyiz.</h1>
      <div className="strip">
        {strip.left.map((photo, i) => (
          <div key={i}>
            <span>
              <Picture photo={photo!} alt={"L" + (i + 1)} />
            </span>
            <span>
              <Picture photo={strip.right[i]!} alt={"R" + (i + 1)} />
            </span>
          </div>
        ))}
        <em>
          {story.names} {story.date}
        </em>
      </div>
      <div className="actions">
        <button onClick={() => show(true)}>Mektubunu aç</button>
        <button className="plain" onClick={restart}>
          Başa dön
        </button>
      </div>
      <p className="note">Yerel prova · Yenilediğinde şerit silinir.</p>
    </section>
  );
}
