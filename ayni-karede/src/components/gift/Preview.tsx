"use client";
import { useEffect, useState, useRef } from "react";
import { Studio } from "../booth/Studio";
import { demo } from "@/lib/booth/session";
import { samplePhoto } from "@/lib/booth/story";
import { exchange, restore } from "@/lib/booth/share";
export function Preview() {
  const [session, setSession] = useState<{
    booth: ReturnType<typeof demo>;
    guest: string;
  }>();
  const [failed, fail] = useState(false);
  const key = useRef<string | null>(null);
  useEffect(() => {
    key.current ??= location.hash.slice(1);
    if (key.current) history.replaceState(null, "", location.pathname);
    const guest = key.current;
    async function preview() {
      if (guest) return restore(await exchange("open", { guest }));
      if (location.search !== "?ornek=1") throw Error();
      const booth = demo();
      for (let i = 0; i < 4; i++)
        await booth.save("left", i, await samplePhoto("left", i));
      booth.invite();
      booth.open();
      return booth;
    }
    let active = true;
    preview()
      .then((b) => {
        if (active) setSession({ booth: b, guest });
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, []);
  if (failed) return <p>Bağlantı açılamadı. Orijinal bağlantıyı tekrar aç.</p>;
  return session ? (
    <Studio initial={session.booth} guestKey={session.guest} />
  ) : (
    <p>Şerit hazırlanıyor…</p>
  );
}
