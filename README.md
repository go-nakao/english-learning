# English Learning（モノレポ）

Next.js（Web）と Django（REST API）、MySQL を想定した個人用英語学習アプリの土台です。

## 構成

- `apps/web` … Next.js 15（App Router）。`/api/auth/*` と `/api/backend/*` が Django への BFF です。
- `apps/api` … Django 6 + DRF + SimpleJWT + **Djoser**（サインアップ・メールによる有効化）。
- `infra/compose/docker-compose.yml` … MySQL・API・Web の開発用スタック。

認証は JWT（`access` / `refresh`）で、Web では httpOnly Cookie に載せます（詳細は実装参照）。

## 前提

- Docker（Compose）
- またはローカルで Node 22+・Python 3.12+（SQLite で API のみ起動も可）

## Docker Compose で起動

```bash
cd infra/compose
docker compose up --build
```

- Web: http://localhost:3000  
- API: http://localhost:8000  
- MySQL: localhost:3306（ユーザー `app` / パスワード `app`、DB `english_learning`）

初回は API コンテナが `migrate` を実行します。

### 管理ユーザー作成（Docker）

```bash
cd infra/compose
docker compose exec api python manage.py createsuperuser
```

ログイン API は Django のデフォルトどおり **`username` と `password`** です。

### サインアップとメール確認

- Web: http://localhost:3000/signup から登録（**メール・ユーザー名・パスワード**）。
- 登録直後は **未確認のため `is_active=False`**。確認メールの URL を開くと有効化されます。
- **開発環境**では `EMAIL_BACKEND` がコンソールのため、**API のログにメール本文が出力**されます（リンクをコピーしてブラウザで開いてください）。
- 確認リンクはフロントの **`/activate/<uid>/<token>`** に飛ぶ想定です（`FRONTEND_PUBLIC_HOST` で組み立て）。

### ユーザー管理

1. **Django 管理画面**（一覧・編集・権限）: http://localhost:8000/admin/ … `createsuperuser` で入ります。
2. **スタッフ向け JSON 一覧 API**: `GET /api/v1/admin/users/`（`is_staff=True` の JWT のみ）。Web では http://localhost:3000/admin/users からプロキシ経由で閲覧。

## ローカル開発（SQLite のみ・API）

MySQL 関連の環境変数を **設定しない** と、`config.settings.development` は SQLite（`apps/api/db.sqlite3`）を使います。

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements/base.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

別ターミナルで Web:

```bash
cd apps/web
cp .env.local.example .env.local
npm install
npm run dev
```

`.env.local` の `BACKEND_INTERNAL_URL` は API の URL に合わせてください（デフォルト `http://127.0.0.1:8000`）。

## API の主なパス

| 説明 | メソッド | パス |
|------|----------|------|
| トークン取得 | POST | `/api/v1/auth/token/` |
| リフレッシュ | POST | `/api/v1/auth/token/refresh/` |
| 自分の情報 | GET | `/api/v1/accounts/me/` |
| ヘルスチェック | GET | `/api/v1/learning/health/` |
| ユーザー登録（Djoser） | POST | `/api/v1/auth/users/` |
| メール確認（Djoser） | POST | `/api/v1/auth/users/activation/` |
| ユーザー一覧（スタッフ） | GET | `/api/v1/admin/users/` |

Web からは **`/api/backend/...`** にプロキシされます（例: `GET /api/backend/accounts/me`、`POST /api/backend/auth/users/`）。

### メール送信（本番・SMTP）

API の環境変数で指定します（開発のデフォルトはコンソール出力）。

- `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`
- `DEFAULT_FROM_EMAIL`
- 確認リンク用: `FRONTEND_PUBLIC_HOST`（例 `app.example.com`）、`FRONTEND_PUBLIC_PROTOCOL`（`https`）

## メモ

- DB ドライバは **PyMySQL**（Mac などで `mysqlclient` がビルドできない環境でも動きやすいため）。
- 本番用設定は `config.settings.production` と環境変数で組み立ててください。
