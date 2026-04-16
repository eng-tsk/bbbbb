# Copilot Web Chat

GitHub Copilot SDK を使ったブラウザベースの AI チャット Web アプリ。

## アーキテクチャ

```
Browser (React + Vite)
    ↕ WebSocket (/ws proxy)
Backend (Express + ws)
    ↕ @github/copilot-sdk
Copilot CLI (JSON-RPC)
```

## 起動方法

### 開発環境（バックエンド + フロントエンド同時起動）

```bash
cd 2.copilotWebRelay
npm install          # ルートの依存関係（concurrently）
npm run install:all  # backend/frontend の依存関係
npm run dev          # バックエンド (port 3001) + フロントエンド (port 5173) 同時起動
```

ブラウザで http://localhost:5173 を開く。

### 個別起動

```bash
# バックエンドのみ
cd backend && npm run dev

# フロントエンドのみ
cd frontend && npm run dev
```

## 機能

- モダンなダークテーマ チャット UI
- GitHub Copilot SDK (`gpt-5` モデル) を使った AI チャット
- WebSocket によるストリーミングレスポンス
- Markdown レンダリング（コードブロック、GFM 対応）
- Enter で送信 / Shift+Enter で改行
- 接続状態インジケータ
- ストリーミング中のカーソルアニメーション

## 必要条件

- Node.js 18+
- GitHub Copilot サブスクリプション（または `COPILOT_GITHUB_TOKEN` / `GH_TOKEN` 環境変数）
- Copilot CLI の認証済み（`copilot` コマンドが使用可能な状態）
