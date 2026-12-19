import { readCaption, type Caption } from "../booth/caption";
import { demo, type Strip } from "../booth/session";
export type Access = { guest: string; owner: string };
export async function exchange(
  action: "create" | "open" | "finish" | "poll",
  {
    guest = "",
    photos,
    owner = "",
    caption,
  }: {
    guest?: string;
    photos?: Strip["left"];
    owner?: string;
    caption?: Caption;
  } = {},
) {
  const body = photos ? new FormData() : undefined;
  for (const photo of photos ?? []) {
    if (!photo) throw Error();
    body!.append("photo", photo);
  }
  if (body && caption) {
    body.set("names", caption.names.trim());
    body.set("date", caption.date);
  }
  const response = await fetch("/api/prova", {
    method: "POST",
    headers: { "x-action": action, "x-key": guest, "x-owner": owner },
    body,
    cache: "no-store",
  });
  if (!response.ok) throw Error(String(response.status));
  return response;
}
export async function restore(response: Response) {
  const data = await response.formData();
  const booth = demo();
  for (const side of ["left", "right"] as const) {
    const files = data.getAll(side);
    if (!files.length && side === "right") break;
    for (const [i, file] of files.entries()) {
      if (typeof file === "string") throw Error();
      await booth.save(side, i, file);
    }
    if (side === "left") {
      booth.invite(readCaption(data));
      booth.open();
    } else booth.complete();
  }
  return booth;
}
