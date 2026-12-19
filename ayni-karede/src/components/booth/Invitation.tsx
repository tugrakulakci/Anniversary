import { useEffect, useState } from "react";
import { exchange, restore, type Access } from "@/lib/booth/share";
import type { Strip } from "@/lib/booth/session";
export function Invitation({
  access,
  onResult,
}: {
  access: Access;
  onResult: (s: Strip) => void;
}) {
  const link = location.origin + "/davet#" + access.guest;
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  useEffect(() => {
    let active = true;
    let timer: number;
    async function poll() {
      if (!active) return;
      try {
        if (!document.hidden) {
          const response = await exchange(
            "poll",
            access.guest,
            undefined,
            access.owner,
          );
          if (response.status === 200) {
            const booth = await restore(response);
            if (active) onResult(booth.status());
            return;
          }
          setMessage("");
        }
      } catch (e) {
        if (!active) return;
        if (e instanceof Error && e.message === "404") {
          setMessage("Prova sona erdi.");
          return;
        }
        setMessage("Bağlantı bekleniyor…");
      }
      if (active) timer = window.setTimeout(poll, 5000);
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [access, onResult]);
  return (
    <>
      <p>
        Yerel prova · Bağlantı bu bilgisayarda, sunucu açıkken en fazla 1 saat
        çalışır.
      </p>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          } catch {
            window.prompt("Bağlantıyı kopyala", link);
          }
        }}
      >
        Bağlantıyı kopyala
      </button>
      <a className="plain" href={link} target="_blank" rel="noreferrer">
        Yeni sekmede aç
      </a>
      <p className="feedback" role="status">
        {copied ? "Bağlantı kopyalandı." : message || "Diğer yarı bekleniyor…"}
      </p>
    </>
  );
}
