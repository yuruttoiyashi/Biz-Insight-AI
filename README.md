# Biz Insight AI

CSVデータから業務課題を可視化し、Gemini AIが改善提案を生成する業務改善支援アプリです。

## 概要

Biz Insight AI は、CSV形式の業務データをアップロードすることで、業務状況の可視化とAIによる改善提案を行うポートフォリオアプリです。

売上合計・平均金額・改善対象件数などを自動集計し、グラフによって部署別・カテゴリ別の傾向を確認できます。

さらに、Firebase Functions 経由で Gemini API と連携し、CSVデータから問題点・原因仮説・改善アクションを自動生成します。

## 開発背景

現場業務では、CSVや表計算ソフトに多くのデータが蓄積されていても、そのデータから課題を見つけ、改善アクションに落とし込むまでに時間がかかります。

本アプリでは、CSV取込・可視化・AI分析を一連の流れにすることで、現場責任者や経営者が次に取るべき行動を判断しやすくすることを目的に開発しました。

## 主な機能

- CSVファイルのアップロード
- CSVデータのプレビュー表示
- Firestoreへの業務データ保存
- 総件数・金額合計・平均金額・改善対象件数の自動集計
- 部署別件数グラフ
- ステータス別割合グラフ
- カテゴリ別金額グラフ
- 遅延・未対応・不足・待ち状態の要注意データ抽出
- Firebase Functions 経由で Gemini API を呼び出し
- AIによる業務課題・原因仮説・改善アクション生成

## 使用技術

| 分類 | 技術 |
|---|---|
| フロントエンド | React / Vite / TypeScript |
| スタイリング | Tailwind CSS |
| グラフ | Recharts |
| CSV解析 | PapaParse |
| データベース | Firebase Firestore |
| サーバーレス | Firebase Functions |
| AI | Gemini API |
| デプロイ | Vercel / Firebase Functions |

## アプリ構成

```text
src/
├─ lib/
│  └─ firebase.ts
├─ pages/
│  ├─ HomePage.tsx
│  ├─ UploadPage.tsx
│  ├─ DashboardPage.tsx
│  ├─ AnalysisPage.tsx
│  └─ FirebaseTestPage.tsx
├─ App.tsx
├─ main.tsx
└─ index.css

functions/
└─ src/
   └─ index.ts
