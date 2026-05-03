"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Row = {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  date_joined: string | null;
  last_login: string | null;
};

export default function AdminUsersPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const res = await fetch("/api/backend/admin/users/");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setRows(null);
      setError(JSON.stringify(data, null, 2));
      return;
    }
    const results = Array.isArray(data.results) ? data.results : [];
    setRows(results as Row[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 p-8 font-sans">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">ユーザー一覧（スタッフ）</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            JWT でログインしたうえで <code className="text-xs">is_staff=True</code> のユーザーだけが閲覧できます。
          </p>
          <Link href="/" className="text-sm text-neutral-500 underline">
            ← トップへ
          </Link>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-600"
            onClick={() => void load()}
          >
            再読み込み
          </button>
          <a
            href="http://localhost:8000/admin/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white dark:bg-neutral-100 dark:text-neutral-900"
          >
            Django 管理画面
          </a>
        </div>
      </header>

      {error ? (
        <pre className="overflow-auto rounded bg-amber-50 p-3 text-xs text-amber-950 dark:bg-amber-950 dark:text-amber-100">
          {error}
        </pre>
      ) : null}

      {rows ? (
        <div className="overflow-auto rounded border border-neutral-200 dark:border-neutral-800">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
              <tr>
                <th className="px-2 py-2 font-medium">ID</th>
                <th className="px-2 py-2 font-medium">ユーザー名</th>
                <th className="px-2 py-2 font-medium">メール</th>
                <th className="px-2 py-2 font-medium">active</th>
                <th className="px-2 py-2 font-medium">staff</th>
                <th className="px-2 py-2 font-medium">superuser</th>
                <th className="px-2 py-2 font-medium">登録</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-neutral-100 dark:border-neutral-900">
                  <td className="px-2 py-2">{r.id}</td>
                  <td className="px-2 py-2">{r.username}</td>
                  <td className="px-2 py-2">{r.email}</td>
                  <td className="px-2 py-2">{r.is_active ? "✓" : "—"}</td>
                  <td className="px-2 py-2">{r.is_staff ? "✓" : "—"}</td>
                  <td className="px-2 py-2">{r.is_superuser ? "✓" : "—"}</td>
                  <td className="px-2 py-2 whitespace-nowrap text-xs text-neutral-600">
                    {r.date_joined ? new Date(r.date_joined).toLocaleString("ja-JP") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !error ? (
        <p className="text-sm text-neutral-600">読み込み中…</p>
      ) : null}
    </div>
  );
}
