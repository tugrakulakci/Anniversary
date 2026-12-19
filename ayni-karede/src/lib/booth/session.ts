import type { Caption } from "./caption";
import { story } from "./story";
import type { Side } from "./story";
type Phase = "draft" | "invited" | "opened" | "completed" | "deleted";
export type Strip = {
  phase: Phase;
  caption: Caption;
  left: (Blob | null)[];
  right: (Blob | null)[];
};
export interface Booth {
  create(): Strip;
  status(): Strip;
  save(side: Side, index: number, photo: Blob): Promise<Strip>;
  invite(caption?: Caption): Strip;
  open(): Strip;
  complete(): Strip;
  remove(): Strip;
}
const empty = (): Strip => ({
  phase: "draft",
  caption: { names: story.names, date: story.date },
  left: Array(4).fill(null),
  right: Array(4).fill(null),
});
export function demo(initial?: Strip): Booth {
  let strip = initial ?? empty();
  function transition(from: Phase, phase: Phase) {
    if (
      strip.phase !== from ||
      strip.left.includes(null) ||
      (phase === "completed" && strip.right.includes(null))
    )
      throw Error("Şerit hazır değil.");
    return (strip = { ...strip, phase });
  }
  return {
    create: () => (strip = empty()),
    status: () => strip,
    async save(side, index, photo) {
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index > 3 ||
        strip.phase !== (side === "left" ? "draft" : "opened") ||
        !photo.size
      )
        throw Error("Geçersiz poz.");
      return (strip = {
        ...strip,
        [side]: strip[side].map((old, i) => (i === index ? photo : old)),
      });
    },
    invite(caption = strip.caption) {
      transition("draft", "invited");
      return (strip = {
        ...strip,
        caption: { ...caption, names: caption.names.trim() || "İkimiz" },
      });
    },
    open: () => transition("invited", "opened"),
    complete: () => transition("opened", "completed"),
    remove: () => (strip = { ...empty(), phase: "deleted" }),
  };
}
