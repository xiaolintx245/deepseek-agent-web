# DeepSeek Agent（智学 Agent）

> DeepSeek API をベースにしたキャンパス向け AI 学習アシスタント。

**智学 Agent** はクライアント型 Agent Web アプリケーションです。ユーザーは**自分自身の DeepSeek API Key** を入力するだけで、AI と**多ターン対話**ができます。また、**Electron ラッパー**を同梱しており、デスクトップアプリとしてパッケージ化できるほか、開発中はブラウザで直接デバッグすることも可能です。

他の言語版：[English](README.md) · [简体中文](README.zh-CN.md)

## 主な機能

- 🔑 **自分の API Key を利用**：「設定」で自分の DeepSeek API Key を入力します。キーはブラウザ内（localStorage）にのみ保存され、第三者には一切送信されません（DeepSeek 公式 API にのみ送信されます）。
- 💬 **多ターン対話**：毎回のリクエストに完全なメッセージ履歴が含まれ、文脈が自動的に維持されます。
- ⚡ **ストリーミング出力**：SSE ベースで AI の応答をトークン単位で表示。Pro モデルでは**推論プロセス**も表示されます。
- 🎓 **ロール別学習**：「中学生」（学科系）と「職業学校生」（技術系）を選択可能。ロールごとに専用のシステムプロンプトが設定されます。
- 📚 **教科クイックコマンドとプロンプトテンプレート**：数学・国語・英語・理科系・歴史・プログラミング・ネットワーク・電子電気・機械製図・オフィスアプリなど、各分野のプリセットプロンプトをワンクリックで入力できます。
- 🌗 **ライト / ダークテーマ**：システム設定に自動追従し、手動での切り替えにも対応。
- 🗂️ **マルチセッション管理**：複数の会話をローカルに保存し、いつでも切り替え・名前変更・削除が可能。会話を**Markdown としてエクスポート**もできます。
- 📊 **学習統計**：セッション数やメッセージ数などの学習データを表示する統計パネル。
- 🖥️ **Electron デスクトップ版**：Windows / macOS / Linux 向けにワンクリックでパッケージ化。開発時はブラウザも利用可能。

## 技術スタック

- フロントエンド：React 18 + Vite 5 + TypeScript + Tailwind CSS + Ant Design 6
- バックエンド：Express（DeepSeek の Chat Completions API へメッセージを転送し、ストリームを返す軽量なステートレスプロキシ）
- デスクトップ：Electron + electron-builder

> バックエンドは**ステートレスプロキシ**として設計されています。毎回のリクエストでフロントエンドが完全な履歴と API Key を送信し、バックエンドは転送のみ行い、セッションを保存しません。そのため、ブラウザと Electron で完全に同じ動作になります。

## クイックスタート（ブラウザ開発）

```bash
# 1. 依存関係をインストール
npm install

# 2. 開発サーバーを起動（Express バックエンド + Vite フロントエンドを同時に起動）
npm run dev
```

ブラウザで **http://localhost:5173** を開き、「設定」で DeepSeek API Key を入力してください（キーの取得先：<https://platform.deepseek.com/api_keys>）。入力後すぐに会話を開始できます。

- フロントエンド（Vite）：http://localhost:5173
- バックエンド API（Express）：http://localhost:3001 、API プレフィックスは `/api`

## バックエンド / フロントエンド単独起動

```bash
npm run dev:server   # Express のみ（ポート 3001）
npm run dev:client   # Vite のみ（ポート 5173、バックエンドの起動が必要）
```

## 静的サイトとしてビルド

```bash
npm run build        # 出力先は dist/
npm run preview      # ビルド結果をプレビュー
```

本番モードでは、Express が `dist/` を直接配信し、`/api` エンドポイントも提供します：

```bash
npm run build && npm run start   # http://localhost:3001 にアクセス
```

## Electron デスクトップ版

```bash
# 開発モード：dev サーバーを自動起動し、Electron ウィンドウを開く（事前に npm install で electron をインストール）
npm run electron:dev

# または手動：先に npm run dev、別ターミナルで npm run electron

# 配布用パッケージを作成（出力先は release/）
npm run dist
```

パッケージ設定は `package.json` の `build` フィールドにあります（`asar: false`、`dist/`・`server/`・`electron/`・`node_modules/` を含む）。

## ディレクトリ構成

```
deepseek-agent-web/
├── server/                 # Express バックエンド（DeepSeek プロキシ、SSE ストリーミング）
│   ├── app.mjs             # Express アプリを作成（API + 静的ファイル配信）
│   └── index.mjs           # 単独起動エントリポイント（npm run dev:server / start）
├── src/                    # React フロントエンド
│   ├── App.tsx
│   ├── components/         # Sidebar / Header / ChatMessages / ChatInput / SettingsPage / RightPanel ...
│   ├── hooks/              # useChat / useSessions / useSettings / useTheme / useModels / useStats ...
│   ├── pages/ChatPage.tsx
│   ├── config.ts           # アプリ設定、ロール、教科、プロンプトテンプレート、日替わりメッセージ
│   └── types.ts
├── electron/               # Electron メインプロセスとプリロードスクリプト
│   ├── main.cjs
│   └── preload.cjs
├── vite.config.ts          # ポートと /api プロキシの設定
└── tailwind.config.js
```

## API リファレンス

### `GET /api/health`

ヘルスチェック。

```json
{ "status": "ok", "provider": "deepseek", "timestamp": "..." }
```

### `GET /api/models`

利用可能なモデルの一覧を返します：

```json
{
  "models": [
    { "id": "deepseek-v4-flash", "name": "DeepSeek V4 Flash", "description": "..." },
    { "id": "deepseek-v4-pro", "name": "DeepSeek V4 Pro", "description": "..." }
  ],
  "defaultModel": "deepseek-v4-flash"
}
```

### `POST /api/chat`

リクエストボディ：

```json
{
  "apiKey": "sk-...",
  "model": "deepseek-v4-flash",
  "systemPrompt": "任意のシステムプロンプト",
  "messages": [{ "role": "user", "content": "こんにちは" }],
  "temperature": 0.7,
  "maxTokens": 2048
}
```

レスポンスは SSE ストリームで、以下のイベントタイプがあります：

- `data: {"type":"text","content":"..."}` — テキストの増分
- `data: {"type":"reasoning","content":"..."}` — 推論プロセス（DeepSeek V4 Pro、任意）
- `data: {"type":"error","message":"..."}` — エラー
- `data: {"type":"done"}` — ストリーム終了

> バックエンドは DeepSeek へのリクエスト時に常に `thinking: { type: 'enabled' }` と `reasoning_effort: 'high'` を有効にして転送します。

## ライセンス

本プロジェクトは CodeBuddy SDK の `codebuddy-chat-web` スキャフォールドを基に改造したものです。
