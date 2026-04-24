import { useNavigate } from "react-router-dom";

function HomePage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="rounded-3xl bg-white p-8 shadow md:p-12">
          <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Portfolio App / AI Business Consulting Tool
              </p>

              <h1 className="mt-4 text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
                Biz Insight AI
              </h1>

              <p className="mt-5 text-xl font-semibold text-slate-700">
                CSVデータから業務課題を可視化し、
                Gemini AIが改善提案を生成する業務改善支援アプリ
              </p>

              <p className="mt-5 leading-8 text-slate-600">
                売上・対応状況・遅延・未対応などの業務データをCSVで取り込み、
                ダッシュボードで自動集計。さらにGemini APIと連携し、
                問題点・原因仮説・改善アクションをAIが提案します。
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate("/upload")}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow hover:bg-blue-700"
                >
                  デモを開始する
                </button>

                <button
                  onClick={() => navigate("/dashboard")}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ダッシュボードを見る
                </button>

                <button
                  onClick={() => navigate("/analysis")}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  AI分析を見る
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 p-6 text-white shadow">
              <p className="text-sm font-semibold text-blue-300">
                What this app does
              </p>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">STEP 1</p>
                  <p className="mt-1 font-semibold">
                    CSVデータをアップロード
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">STEP 2</p>
                  <p className="mt-1 font-semibold">
                    KPI・グラフで業務状況を可視化
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">STEP 3</p>
                  <p className="mt-1 font-semibold">
                    Gemini AIが改善アクションを提案
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm font-semibold text-blue-600">Feature 01</p>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              CSV業務データ取込
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              PapaParseを使用し、CSVを読み込んでプレビュー表示。
              Firestoreにも保存できる構成にしています。
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm font-semibold text-blue-600">Feature 02</p>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              業務ダッシュボード
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              総件数・金額合計・平均金額・改善対象件数を自動集計し、
              Rechartsでグラフ化します。
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm font-semibold text-blue-600">Feature 03</p>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Gemini AI分析
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              Firebase Functions経由でGemini APIを呼び出し、
              問題点・原因・改善アクションを自動生成します。
            </p>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow">
          <h2 className="text-2xl font-bold text-slate-900">
            使用技術
          </h2>

          <div className="mt-6 flex flex-wrap gap-3">
            {[
              "React",
              "Vite",
              "TypeScript",
              "Tailwind CSS",
              "Firebase Firestore",
              "Firebase Functions",
              "Gemini API",
              "PapaParse",
              "Recharts",
            ].map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-blue-600 p-8 text-white shadow">
          <h2 className="text-2xl font-bold">
            開発背景
          </h2>

          <p className="mt-4 leading-8 text-blue-50">
            現場業務では、CSVや表計算ソフトに蓄積されたデータがあっても、
            そのデータから課題を見つけ、改善アクションに落とし込むまでに時間がかかります。
            本アプリでは、CSV取込・可視化・AI分析を一連の流れにすることで、
            現場責任者や経営者が次に取るべき行動を判断しやすくすることを目的に開発しました。
          </p>
        </section>
      </div>
    </main>
  );
}

export default HomePage;