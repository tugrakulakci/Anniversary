import type { Caption } from "./caption";
import type { Strip } from "./session";
export type Role = "owner" | "guest";
export type Info = Caption & {
  id: string;
  status: "draft" | "invited" | "completed";
  revision: number;
  inviteVersion: number;
  created_at: string;
  expires_at: string;
  left: number[];
  right: number[];
  count: number;
};
export type Message = { author: string; salutation: string; text: string };
export type LiveActions = {
  publicBooth?: boolean;
  save: (pos: number, blob: Blob) => Promise<void>;
  finish: (caption: Caption) => Promise<void>;
  waiting: React.ReactNode;
  restart: () => void;
  message?: Message;
};
export class RequestError extends Error {
  constructor(readonly code: number) {
    super(
      (
        {
          401: "Oturumun sona erdi.",
          403: "Bu bağlantı geçersiz. Yeni davet iste.",
          404: "Şeride artık erişilemiyor.",
          409: "Şerit başka bir ekranda değişti.",
          413: "Daha küçük bir fotoğraf seç.",
          415: "Bu fotoğrafı açamadım.",
          422: "Altı şeridin var. Yeni bir şerit için eskilerden birini sil.",
          429: "Çok fazla deneme yaptın. 15 dakika sonra tekrar dene.",
        } as Record<number, string>
      )[code] || "Bağlantı kurulamadı. Tekrar dene.",
    );
  }
}
export async function api(
  role: Role,
  path: string,
  method = "GET",
  body?: BodyInit,
  revision?: number,
  requestId?: string,
) {
  const response = await fetch("/api/" + path, {
    method,
    body,
    cache: "no-store",
    headers: {
      "x-role": role,
      ...(revision !== undefined ? { "x-revision": String(revision) } : {}),
      ...(requestId ? { "x-request-id": requestId } : {}),
    },
  }).catch(() => {
    throw new RequestError(0);
  });
  if (!response.ok) throw new RequestError(response.status);
  return response;
}
export async function loadStrip(role: Role, info: Info, publicBooth = false) {
  const path = "booths/" + info.id;
  const strip: Strip = {
    phase:
      info.status === "invited" && role === "guest" ? "opened" : info.status,
    caption: { names: info.names, date: info.date },
    left: Array(4).fill(null),
    right: Array(4).fill(null),
  };
  for (const side of ["left", "right"] as const) {
    await Promise.all(
      info[side].map(async (pos) => {
        const photo = await api(role, path + "/photos/" + side + "/" + pos);
        strip[side][pos - 1] = await photo.blob();
      }),
    );
  }
  const message: Message | undefined =
    !publicBooth && info.status === "completed"
      ? await (await api(role, path + "/letter")).json()
      : undefined;
  return { strip, message };
}
