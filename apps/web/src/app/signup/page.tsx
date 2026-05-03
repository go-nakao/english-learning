"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

export default function SignupPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async () => {
    setError(null);
    setMessage(null);
    const res = await fetch("/api/backend/auth/users/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        username,
        email,
        password,
        re_password: password,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(JSON.stringify(data, null, 2));
      return;
    }
    setMessage(
      "登録を受け付けました。確認メールのリンクを開くとアカウントが有効化されます。" +
        " 開発環境ではメールはコンソールに出力されます（API コンテナ / runserver のログを確認してください）。",
    );
  }, [username, email, password]);

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 p-8 font-sans">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">アカウント登録</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          メール確認後にログインできるようになります（未確認の間は <code className="text-xs">is_active=False</code>）。
        </p>
        <Link href="/" className="text-sm text-neutral-500 underline">
          ← トップへ
        </Link>
      </header>

      <section className="space-y-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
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
          メールアドレス
          <input
            type="email"
            className="mt-1 w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm dark:border-neutral-700"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="block text-xs text-neutral-600 dark:text-neutral-400">
          パスワード（確認のため同じものが2回送信されます）
          <input
            type="password"
            className="mt-1 w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm dark:border-neutral-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        <button
          type="button"
          className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white dark:bg-neutral-100 dark:text-neutral-900"
          onClick={() => void submit()}
        >
          登録する
        </button>
      </section>

      {error ? (
        <pre className="overflow-auto rounded bg-red-50 p-3 text-xs text-red-900 dark:bg-red-950 dark:text-red-100">
          {error}
        </pre>
      ) : null}

      {message ? (
        <p className="rounded bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          {message}
        </p>
      ) : null}
    </div>
  );
}
