"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [me, setMe] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async () => {
    setError(null);
    setMe(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(JSON.stringify(data));
      return;
    }
    const meRes = await fetch("/api/backend/accounts/me");
    const meJson = await meRes.json().catch(() => ({}));
    if (!meRes.ok) {
      setError(JSON.stringify(meJson));
      return;
    }
    setMe(JSON.stringify(meJson, null, 2));
  }, [username, password]);

  const logout = useCallback(async () => {
    setError(null);
    setMe(null);
    await fetch("/api/auth/logout", { method: "POST" });
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 p-8 font-sans">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">English Learning</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Next.js が Cookie を握り、Django API にプロキシします。
        </p>
      </header>

      <section className="space-y-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
        <h2 className="text-sm font-medium text-neutral-800 dark:text-neutral-200">ログイン（開発用）</h2>
        <label className="block text-xs text-neutral-600 dark:text-neutral-400">
          ユーザー名
          <input
            className="mt-1 w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm dark:border-neutral-700"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </label>
        <label className="block text-xs text-neutral-600 dark:text-neutral-400">
          パスワード
          <input
            type="password"
            className="mt-1 w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm dark:border-neutral-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white dark:bg-neutral-100 dark:text-neutral-900"
            onClick={() => void login()}
          >
            ログイン
          </button>
          <button
            type="button"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-600"
            onClick={() => void logout()}
          >
            ログアウト
          </button>
        </div>
      </section>

      {error ? (
        <pre className="overflow-auto rounded bg-red-50 p-3 text-xs text-red-900 dark:bg-red-950 dark:text-red-100">
          {error}
        </pre>
      ) : null}

      {me ? (
        <section className="space-y-2">
          <h2 className="text-sm font-medium">GET /api/backend/accounts/me</h2>
          <pre className="overflow-auto rounded bg-neutral-50 p-3 text-xs dark:bg-neutral-950">{me}</pre>
        </section>
      ) : null}

      <nav className="flex flex-wrap gap-x-4 gap-y-2 border-t border-neutral-200 pt-6 text-sm dark:border-neutral-800">
        <Link href="/signup" className="text-neutral-700 underline dark:text-neutral-300">
          アカウント登録（メール確認）
        </Link>
        <Link href="/admin/users" className="text-neutral-700 underline dark:text-neutral-300">
          ユーザー一覧（スタッフ）
        </Link>
        <a
          href="http://localhost:8000/admin/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-neutral-700 underline dark:text-neutral-300"
        >
          Django 管理画面（別タブ）
        </a>
      </nav>
    </div>
  );
}
