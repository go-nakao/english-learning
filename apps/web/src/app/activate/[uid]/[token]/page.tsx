"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function ActivatePage() {
  const params = useParams<{ uid: string; token: string }>();
  const uid = params.uid ?? "";
  const token = params.token ?? "";

  const ran = useRef(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [detail, setDetail] = useState<string | null>(null);

  useEffect(() => {
    if (!uid || !token || ran.current) return;
    ran.current = true;

    void (async () => {
      setStatus("loading");
      setDetail(null);
      const res = await fetch("/api/backend/auth/users/activation/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ uid, token }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("err");
        setDetail(JSON.stringify(data, null, 2));
        return;
      }
      setStatus("ok");
      setDetail(JSON.stringify(data, null, 2));
    })();
  }, [uid, token]);

  const retry = () => {
    void (async () => {
      setStatus("loading");
      setDetail(null);
      const res = await fetch("/api/backend/auth/users/activation/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ uid, token }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("err");
        setDetail(JSON.stringify(data, null, 2));
        return;
      }
      setStatus("ok");
      setDetail(JSON.stringify(data, null, 2));
    })();
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 p-8 font-sans">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">メール確認</h1>
        <Link href="/" className="text-sm text-neutral-500 underline">
          ← トップへ
        </Link>
      </header>

      {!uid || !token ? (
        <p className="text-sm text-red-600">リンクが不正です。</p>
      ) : status === "loading" ? (
        <p className="text-sm text-neutral-600">確認処理中です…</p>
      ) : status === "ok" ? (
        <section className="space-y-2">
          <p className="text-sm text-emerald-700 dark:text-emerald-400">
            アカウントを有効化しました。<Link href="/">ログインへ</Link>
          </p>
          {detail ? (
            <pre className="overflow-auto rounded bg-neutral-50 p-3 text-xs dark:bg-neutral-950">{detail}</pre>
          ) : null}
        </section>
      ) : status === "err" ? (
        <section className="space-y-2">
          <p className="text-sm text-red-600">確認に失敗しました。</p>
          {detail ? (
            <pre className="overflow-auto rounded bg-red-50 p-3 text-xs text-red-900 dark:bg-red-950">{detail}</pre>
          ) : null}
          <button
            type="button"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-600"
            onClick={() => retry()}
          >
            再試行
          </button>
        </section>
      ) : (
        <p className="text-sm text-neutral-600">準備中です。</p>
      )}
    </div>
  );
}
