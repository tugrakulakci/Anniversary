import type { Side } from "./story";
type Phase = "draft" | "invited" | "opened" | "completed" | "deleted";
export type Strip = {
  phase: Phase;
  left: (Blob | null)[];
  right: (Blob | null)[];
};
export interface Booth {
  create(): Strip;
  status(): Strip;
  save(side: Side, index: number, photo: Blob): Promise<Strip>;
  invite(): Strip;
  open(): Strip;
  complete(): Strip;
  remove(): Strip;
}
const empty = (): Strip => ({
  phase: "draft",
  left: Array(4).fill(null),
  right: Array(4).fill(null),
});
export function demo(): Booth {
  let strip = empty();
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
    invite: () => transition("draft", "invited"),
    open: () => transition("invited", "opened"),
    complete: () => transition("opened", "completed"),
    remove: () => (strip = { ...empty(), phase: "deleted" }),
  };
}
