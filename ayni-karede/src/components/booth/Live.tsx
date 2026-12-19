"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  api,
  loadStrip,
  RequestError,
  type Info,
  type Role,
  type Message,
} from "@/lib/booth/live";
import { demo, type Booth } from "@/lib/booth/session";
import { Studio } from "./Studio";
import { BoothHeader } from "./BoothHeader";
const stamp = (value: string) =>
  new Date(value).toLocaleString("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  });
const labels = {
  draft: "Taslak",
  invited: "Davet edildi",
  completed: "Tamamlandı",
};
type Current = { info: Info; booth: Booth; message?: Message };
export function Live({
  role,
  publicBooth = false,
}: {
  role: Role;
  publicBooth?: boolean;
}) {
  const router = useRouter();
  const owner = role === "owner";
  const [list, setList] = useState<Info[]>();
  const [current, setCurrent] = useState<Current>();
  const [busy, setBusy] = useState(true);
  const [login, setLogin] = useState(false);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [copied, copy] = useState(false);
  const [count, setCount] = useState(0);
  const inviteVersion = useRef(0);
  const revision = useRef(0);
  const invite = useRef<string | null>(null);
  const started = useRef(false);
  const requests = useRef(new WeakMap<Blob, string>());
  const open = useCallback(
    async (id?: string) => {
      const info: Info = await (
        await api(role, id ? "booths/" + id : "current")
      ).json();
      const { strip, message } = await loadStrip(role, info, publicBooth);
      inviteVersion.current = info.inviteVersion;
      revision.current = info.revision;
      setCount(info.count);
      setCurrent({ info, booth: demo(strip), message });
    },
    [role, publicBooth],
  );
  const run = useCallback(
    async (task: () => Promise<void>) => {
      setBusy(true);
      setError("");
      try {
        await task();
      } catch (err) {
        if (err instanceof RequestError) {
          if (err.code === 401 && owner) {
            setLogin(true);
            setCurrent(undefined);
            setList(undefined);
          }
          if ([403, 404].includes(err.code)) setCurrent(undefined);
          setError(err.message);
        } else setError("İşlem tamamlanamadı. Tekrar dene.");
      } finally {
        setBusy(false);
      }
    },
    [owner],
  );
  const enter = useCallback(async () => {
    setLink("");
    copy(false);
    if (owner) {
      try {
        if (!publicBooth && invite.current !== null) {
          await api(role, "owner/login", "POST", invite.current);
          invite.current = null;
        }
        const items = await (await api(role, "booths")).json();
        setList(items);
        setCurrent(undefined);
        setLogin(false);
      } catch (err) {
        if (err instanceof RequestError && err.code === 401) {
          if (invite.current !== null)
            setError("Başlangıç bağlantısı geçersiz.");
          if (publicBooth) {
            await api(role, "visitor/start", "POST");
            setList([]);
            setCurrent(undefined);
            setLogin(false);
            return;
          }
          setLogin(true);
          setList(undefined);
          setCurrent(undefined);
          return;
        }
        throw err;
      }
    } else {
      if (invite.current !== null) {
        await api(role, "invite/exchange", "POST", invite.current);
        invite.current = null;
      }
      await open();
    }
  }, [open, role, owner, publicBooth]);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (location.hash) {
      invite.current = location.hash.slice(1);
      history.replaceState(null, "", location.pathname);
    }
    void run(enter);
  }, [owner, run, enter]);
  const info = current?.info;
  const base = "booths/" + info?.id;
  useEffect(() => {
    if (!owner || info?.status !== "invited") return;
    let stopped = false,
      pending = false,
      timer = 0,
      delay = 5000;
    async function poll() {
      window.clearTimeout(timer);
      if (stopped || pending || document.hidden) return;
      pending = true;
      try {
        const next: Info = await (await api(role, base)).json();
        if (stopped) return;
        if (next.status === "completed") {
          await open(next.id);
          return;
        }
        if (next.inviteVersion !== inviteVersion.current) {
          setLink("");
          copy(false);
        }
        inviteVersion.current = next.inviteVersion;
        revision.current = next.revision;
        setCount(next.count);
        delay = 5000;
      } catch (err) {
        if (err instanceof RequestError && [401, 403, 404].includes(err.code)) {
          if (!stopped) void run(enter);
          return;
        }
        delay = Math.min(delay * 2, 60000);
      } finally {
        pending = false;
      }
      if (!stopped) timer = window.setTimeout(poll, delay);
    }
    timer = window.setTimeout(poll, delay);
    document.addEventListener("visibilitychange", poll);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [owner, info, base, role, run, enter, open]);
  const alert = error && <p role="alert">{error}</p>;
  if (!current || !info)
    return (
      <section className="access">
        <BoothHeader />
        {login && publicBooth ? (
          <button onClick={() => run(enter)}>Fotokabini aç</button>
        ) : login ? (
          <p>
            Şeritlerini görmek veya yeni bir şerit başlatmak için kişisel
            başlangıç bağlantını aç.
          </p>
        ) : list ? (
          <>
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const { id } = await (
                    await api(role, "booths", "POST")
                  ).json();
                  await open(id);
                })
              }
            >
              Yeni şerit başlat
            </button>
            {publicBooth && (
              <p className="hint">
                Şeritlerine bu tarayıcıdan iki gün boyunca ulaşabilirsin.
              </p>
            )}
            {list.map((item) => (
              <button
                className="plain"
                disabled={busy}
                key={item.id}
                onClick={() => run(() => open(item.id))}
              >
                {item.names} · {labels[item.status]}
                <small>{stamp(item.created_at)}</small>
              </button>
            ))}
            {!publicBooth && (
              <button
                disabled={busy}
                className="quiet"
                onClick={() =>
                  run(async () => {
                    await api(role, "logout", "POST");
                    setList(undefined);
                    setLogin(true);
                  })
                }
              >
                Çıkış yap
              </button>
            )}
          </>
        ) : busy ? (
          <p>Şerit hazırlanıyor…</p>
        ) : (
          <button onClick={() => run(enter)}>Tekrar dene</button>
        )}
        {alert}
      </section>
    );
  const back = () => {
    if (owner) void run(enter);
    else router.push("/");
  };
  const refresh = (err: unknown) => {
    if (
      err instanceof RequestError &&
      [401, 403, 404, 409].includes(err.code)
    ) {
      void run(async () => {
        if (err.code === 409) await open(info.id);
        else {
          setCurrent(undefined);
          if (owner) await enter();
        }
        setError(err.message);
      });
    }
  };
  async function issue(data?: FormData) {
    const next = await (
      await api(role, base + "/invite", "POST", data, revision.current)
    ).json();
    revision.current = next.revision;
    inviteVersion.current = next.inviteVersion;
    setLink(next.link);
    copy(false);
  }
  const share = link && (
    <>
      <p>
        Bağlantıyı bilen herkes fotoğrafları görebilir ve şeridi tamamlayabilir.
      </p>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            copy(true);
          } catch {
            window.prompt("Bağlantıyı kopyala", link);
          }
        }}
      >
        {copied ? "Bağlantı kopyalandı" : "Bağlantıyı kopyala"}
      </button>
      {typeof navigator.share === "function" && (
        <button
          className="plain"
          onClick={() =>
            navigator
              .share({
                text: "Birlikte çekilmediğimiz dört fotoğrafımız var. Tamamlar mısın?",
                url: link,
              })
              .catch(() => {})
          }
        >
          Paylaş
        </button>
      )}
    </>
  );
  return (
    <>
      <Studio
        key={info.id + ":" + info.revision}
        initial={current.booth}
        live={{
          publicBooth,
          message: current.message,
          restart: back,
          waiting: (
            <>
              {share}
              <p className="hint">Diğer yarı bekleniyor · {count} / 4</p>
            </>
          ),
          save: async (pos, blob) => {
            const id = requests.current.get(blob) ?? crypto.randomUUID();
            requests.current.set(blob, id);
            try {
              const saved = await (
                await api(
                  role,
                  base + "/photos/" + pos,
                  "PUT",
                  blob,
                  revision.current,
                  id,
                )
              ).json();
              revision.current = saved.revision;
            } catch (err) {
              refresh(err);
              throw err;
            }
          },
          finish: async (caption) => {
            try {
              if (owner) {
                const data = new FormData();
                data.set("names", caption.names);
                data.set("date", caption.date);
                await issue(data);
              } else
                await api(
                  role,
                  base + "/complete",
                  "POST",
                  undefined,
                  revision.current,
                );
              await open(info.id);
            } catch (err) {
              refresh(err);
              throw err;
            }
          },
        }}
      />
      <div className="manage">
        {alert}
        {owner && info.status === "completed" && share}
        <p>
          Onaylanan kareler kaydedilir. Erişim {stamp(info.expires_at)}{" "}
          tarihinde Türkiye saatiyle sona erer.
        </p>
        {owner && (
          <>
            <button className="quiet" disabled={busy} onClick={back}>
              Şeritlerim
            </button>
            {info.status !== "draft" && (
              <button
                className="quiet"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Önceki bağlantı ve davetli oturumu kapanır. Onaylı fotoğraflar ve indirilmiş kopyalar kalır. Yeni bağlantı oluşturulsun mu?",
                    )
                  )
                    void run(async () => {
                      await issue();
                    });
                }}
              >
                Yeni bağlantı oluştur
              </button>
            )}
            <button
              className="quiet"
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    info.names +
                      " · " +
                      stamp(info.created_at) +
                      " şeridi silinsin mi? İkiniz de erişimi kaybedeceksiniz. İndirilen kopyalar kalır.",
                  )
                )
                  void run(async () => {
                    await api(
                      role,
                      base,
                      "DELETE",
                      undefined,
                      revision.current,
                    );
                    await enter();
                  });
              }}
            >
              Şeridi sil
            </button>
          </>
        )}
      </div>
    </>
  );
}
