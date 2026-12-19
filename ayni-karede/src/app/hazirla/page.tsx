"use client";
import { useState } from "react";
import { Capture, Picture } from "@/components/booth/Capture";
export default function Page() {
  const [saved, setSaved] = useState<Blob | null>(null);
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <div className="w-full max-w-[760px]">
      <h1>İlk poz</h1>
      {saved ? (
        <>
          <Picture photo={saved} alt="İlk poz" />
          <button onClick={() => setSaved(null)}>Tekrar çek</button>
        </>
      ) : (
        <Capture
          side="left"
          index={0}
          save={async (photo) => setSaved(photo)}
        />
      )}
    </div>
  );
}
