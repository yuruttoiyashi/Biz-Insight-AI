import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type BusinessData = {
  date: string;
  department: string;
  category: string;
  amount: string | number;
  status: string;
  person: string;
  memo: string;
};

type GeminiAnalysisResult = {
  summary: string;
  problems: string[];
  causes: string[];
  actions: string[];
  priority: "高" | "中" | "低" | string;
  nextStep: string;
};

const GEMINI_FUNCTION_URL =
  "https://analyzebusinessdata-bc63uszrlq-an.a.run.app";

function AnalysisPage() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<BusinessData[]>([]);
  const [analysisResult, setAnalysisResult] =
    useState<GeminiAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedData = localStorage.getItem("csvData");

    if (savedData) {
      setRows(JSON.parse(savedData));
    }
  }, []);

  const totalCount = rows.length;

  const totalAmount = useMemo(() => {
    return rows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
  }, [rows]);

  const averageAmount =
    totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

  const riskCount = rows.filter(
    (row) =>
      row.status === "遅延" ||
      row.status === "未対応" ||
      String(row.memo || "").includes("不足") ||
      String(row.memo || "").includes("待ち")
  ).length;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError("");
    setAnalysisResult(null);

    try {
      const response = await fetch(GEMINI_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rows,
        }),
      });

      if (!response.ok) {
        throw new Error("AI分析リクエストに失敗しました。");
      }

      const data = (await response.json()) as GeminiAnalysisResult;
      setAnalysisResult(data);
    } catch (error) {
      console.error(error);
      setError(
        "AI分析中にエラーが発生しました。FunctionsのURLやGemini API設定を確認してください。"
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (rows.length === 0) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow">
          <p className="text-sm font-semibold text-blue-600">Biz Insight AI</p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            AI分析レポート
          </h1>

          <p className="mt-4 text-slate-600">
            まだCSVデータが読み込まれていません。
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/")}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Homeへ戻る
            </button>

            <button
              onClick={() => navigate("/upload")}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              CSVをアップロードする
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-8 shadow md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              Biz Insight AI
            </p>

            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              AI業務分析レポート
            </h1>

            <p className="mt-3 text-slate-600">
              Gemini APIを使って、業務課題・原因・改善策を自動分析します。
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/")}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Homeへ戻る
            </button>

            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              ダッシュボードへ戻る
            </button>

            <button
              onClick={() => navigate("/upload")}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              CSVを再取込
            </button>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isAnalyzing ? "AI分析中..." : "Geminiで分析する"}
            </button>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">総件数</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalCount}件
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">金額合計</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalAmount.toLocaleString()}円
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">平均金額</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {averageAmount.toLocaleString()}円
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">改善対象</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {riskCount}件
            </p>
          </div>
        </section>

        {!analysisResult && !isAnalyzing && (
          <section className="rounded-2xl bg-white p-8 shadow">
            <h2 className="text-2xl font-bold text-slate-900">
              Gemini分析を開始
            </h2>

            <p className="mt-4 leading-8 text-slate-700">
              上部の「Geminiで分析する」ボタンを押すと、現在読み込まれているCSVデータを
              Firebase Functions経由でGemini APIに送信し、業務改善レポートを生成します。
            </p>
          </section>
        )}

        {isAnalyzing && (
          <section className="rounded-2xl bg-white p-8 shadow">
            <h2 className="text-2xl font-bold text-slate-900">
              AI分析中です...
            </h2>

            <p className="mt-4 leading-8 text-slate-700">
              Geminiが業務データを分析しています。少し待ってください。
            </p>
          </section>
        )}

        {error && (
          <section className="rounded-2xl bg-red-50 p-6 text-red-700 shadow">
            {error}
          </section>
        )}

        {analysisResult && (
          <>
            <section className="rounded-2xl bg-white p-8 shadow">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-blue-600 px-4 py-3 text-lg font-bold text-white">
                  AI
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold text-slate-900">
                      Gemini総合評価
                    </h2>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${
                        analysisResult.priority === "高"
                          ? "bg-red-50 text-red-600"
                          : analysisResult.priority === "中"
                          ? "bg-orange-50 text-orange-600"
                          : "bg-green-50 text-green-600"
                      }`}
                    >
                      優先度：{analysisResult.priority}
                    </span>
                  </div>

                  <p className="mt-4 leading-8 text-slate-700">
                    {analysisResult.summary}
                  </p>
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow">
                <h3 className="text-xl font-bold text-slate-900">
                  検出された問題点
                </h3>

                <ul className="mt-4 space-y-3">
                  {analysisResult.problems.map((problem, index) => (
                    <li
                      key={index}
                      className="rounded-xl bg-red-50 p-4 text-red-700"
                    >
                      {problem}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow">
                <h3 className="text-xl font-bold text-slate-900">
                  原因の仮説
                </h3>

                <ul className="mt-4 space-y-3">
                  {analysisResult.causes.map((cause, index) => (
                    <li
                      key={index}
                      className="rounded-xl bg-orange-50 p-4 text-orange-700"
                    >
                      {cause}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-2xl bg-white p-8 shadow">
              <h2 className="text-2xl font-bold text-slate-900">
                改善アクション
              </h2>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {analysisResult.actions.map((action, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                  >
                    <p className="text-sm font-semibold text-blue-600">
                      ACTION {index + 1}
                    </p>
                    <p className="mt-2 font-semibold text-slate-800">
                      {action}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-blue-50 p-8 shadow">
              <h2 className="text-2xl font-bold text-blue-900">
                最初にやるべきこと
              </h2>

              <p className="mt-4 leading-8 text-blue-800">
                {analysisResult.nextStep}
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default AnalysisPage;