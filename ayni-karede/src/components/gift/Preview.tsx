"use client";
import { useState } from "react";
import { Envelope } from "./Envelope";
export function Preview() {
  const [opened, setOpened] = useState(false);
  return opened ? (
    <p>Kamerayı aç</p>
  ) : (
    <Envelope onOpen={() => setOpened(true)} />
  );
}
