"use client";
import { useState } from "react";
import { Envelope } from "./Envelope";
import { Studio } from "../booth/Studio";
import { demo } from "@/lib/booth/session";
import { samplePhoto } from "@/lib/booth/story";

export function Preview() {
  const [booth] = useState(demo);
  const [opened, setOpened] = useState(false);
  async function open() {
    for (let i = 0; i < 4; i++)
      await booth.save("left", i, samplePhoto("left", i));
    booth.invite();
    booth.open();
    setOpened(true);
  }
  return opened ? <Studio initial={booth} /> : <Envelope onOpen={open} />;
}
