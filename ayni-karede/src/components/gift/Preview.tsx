"use client";
import { useEffect, useState } from "react";
import { Studio } from "../booth/Studio";
import { demo } from "@/lib/booth/session";
import { samplePhoto } from "@/lib/booth/story";
export function Preview() {
  const [session, setSession] = useState<ReturnType<typeof demo>>();
  useEffect(() => {
    const booth = demo();
    async function preview() {
      for (let i = 0; i < 4; i++)
        await booth.save("left", i, await samplePhoto("left", i));
      booth.invite();
      booth.open();
      setSession(booth);
    }
    void preview();
  }, []);
  return session ? <Studio initial={session} /> : <p>Şerit hazırlanıyor…</p>;
}
