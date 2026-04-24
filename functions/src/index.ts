import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { GoogleGenerativeAI } from "@google/generative-ai";

const geminiApiKey = defineSecret("GEMINI_API_KEY");

type BusinessData = {
  date?: string;
  department?: string;
  category?: string;
  amount?: number | string;
  status?: string;
  person?: string;
  memo?: string;
};

type GeminiResult = {
  summary: string;
  problems: string[];
  causes: string[];
  actions: string[];
  priority: "高" | "中" | "低" | string;
  nextStep: string;
};

export const analyzeBusinessData = onRequest(
  {
    region: "asia-northeast1",
    secrets: [geminiApiKey],
    cors: true,
  },
  async (req, res) => {
    try {
      if (req.method !== "POST") {
        res.status(405).json({
          error: "POSTメソッドのみ対応しています。",
        });
        return;
      }

      const rows = req.body.rows as BusinessData[];

      if (!rows || !Array.isArray(rows) || rows.length === 0) {
        res.status(400).json({
          error: "分析対象のデータがありません。",
        });
        return;
      }

      const compactRows = rows.slice(0, 50).map((row) => ({
        date: row.date ?? "",
        department: row.department ?? "",
        category: row.category ?? "",
        amount: Number(row.amount ?? 0),
        status: row.status ?? "",
        person: row.person ?? "",
        memo: row.memo ?? "",
      }));

      const genAI = new GoogleGenerativeAI(geminiApiKey.value());

      const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  generationConfig: {
    temperature: 0.3,
  },
});
      const prompt = `
あなたは中小企業向けの業務改善コンサルタントです。

以下の業務CSVデータを分析し、経営者や現場責任者が次に取るべき行動が分かるように、日本語で具体的に提案してください。

必ずJSONのみで返してください。
Markdown、説明文、コードブロックは禁止です。

返答形式は必ず以下にしてください。

{
  "summary": "全体評価を200文字以内で書く",
  "problems": ["問題点1", "問題点2", "問題点3"],
  "causes": ["原因仮説1", "原因仮説2", "原因仮説3"],
  "actions": ["改善アクション1", "改善アクション2", "改善アクション3"],
  "priority": "高",
  "nextStep": "最初にやるべきことを1つ書く"
}

priority は「高」「中」「低」のいずれかにしてください。

業務データ:
${JSON.stringify(compactRows, null, 2)}
`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      const cleanedText = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      let parsed: GeminiResult;

      try {
        parsed = JSON.parse(cleanedText) as GeminiResult;
      } catch (parseError) {
        console.error("JSON parse失敗:", parseError);
        console.error("Gemini raw response:", cleanedText);

        parsed = {
          summary:
            "AIからのレスポンス解析に失敗しました。ただし、データ送信自体は実行されています。再分析またはプロンプト調整が必要です。",
          problems: [
            "AIレスポンスがJSON形式ではありませんでした。",
            "分析結果の自動表示に失敗しました。",
            "Functions側でレスポンス整形が必要です。",
          ],
          causes: [
            "GeminiがJSON以外の文章を返した可能性があります。",
            "レスポンスに不要な文字列が含まれた可能性があります。",
            "モデル出力が想定形式と異なった可能性があります。",
          ],
          actions: [
            "もう一度AI分析を実行する。",
            "FunctionsのログでGemini raw responseを確認する。",
            "プロンプトをさらに厳密なJSON指定に調整する。",
          ],
          priority: "中",
          nextStep: "Cloud RunのログでGemini raw responseを確認してください。",
        };
      }

      res.status(200).json(parsed);
    } catch (error) {
      console.error("Gemini分析エラー:", error);

      res.status(500).json({
        error: "Gemini分析中にエラーが発生しました。",
        detail:
          error instanceof Error ? error.message : "不明なエラーが発生しました。",
      });
    }
  }
);