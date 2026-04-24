import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Papa from "papaparse";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

type BusinessData = {
  date: string;
  department: string;
  category: string;
  amount: string;
  status: string;
  person: string;
  memo: string;
};

function UploadPage() {
  const navigate = useNavigate();

  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<BusinessData[]>([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const saveRowsToFirestore = async (parsedRows: BusinessData[]) => {
    setIsSaving(true);
    setSaveMessage("");

    try {
      for (const row of parsedRows) {
        await addDoc(collection(db, "businessRows"), {
          date: row.date || "",
          department: row.department || "",
          category: row.category || "",
          amount: Number(row.amount || 0),
          status: row.status || "",
          person: row.person || "",
          memo: row.memo || "",
          createdAt: serverTimestamp(),
        });
      }

      setSaveMessage(`Firestoreに${parsedRows.length}件保存しました。`);
    } catch (error) {
      console.error("Firestore保存エラー:", error);
      setSaveMessage("Firestoreへの保存に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      setError("CSVファイルを選択してください。");
      setRows([]);
      setFileName("");
      setSaveMessage("");
      return;
    }

    setFileName(file.name);
    setError("");
    setSaveMessage("");

    Papa.parse<BusinessData>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (result) => {
        const parsedRows = result.data.filter(
          (row) =>
            row.date ||
            row.department ||
            row.category ||
            row.amount ||
            row.status ||
            row.person ||
            row.memo
        );

        setRows(parsedRows);
        localStorage.setItem("csvData", JSON.stringify(parsedRows));

        await saveRowsToFirestore(parsedRows);
      },
      error: () => {
        setError("CSVの読み込みに失敗しました。");
        setRows([]);
        setSaveMessage("");
      },
    });
  };

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-2xl bg-white p-8 shadow">
          <p className="text-sm font-semibold text-blue-600">
            Biz Insight AI
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            CSVアップロード
          </h1>

          <p className="mt-3 text-slate-600">
            業務データのCSVをアップロードすると、内容をプレビューし、
            Firestoreにも保存します。
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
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
              ダッシュボードへ
            </button>

            <button
              onClick={() => navigate("/analysis")}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              AI分析へ
            </button>
          </div>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="mx-auto block w-full max-w-md cursor-pointer rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-700"
            />

            <p className="mt-4 text-sm text-slate-500">
              対応形式：date, department, category, amount, status, person, memo
            </p>
          </div>

          {fileName && (
            <div className="mt-6 rounded-xl bg-blue-50 p-4 text-blue-700">
              読み込みファイル：{fileName}
            </div>
          )}

          {isSaving && (
            <div className="mt-6 rounded-xl bg-yellow-50 p-4 text-yellow-700">
              Firestoreに保存中です...
            </div>
          )}

          {saveMessage && (
            <div className="mt-6 rounded-xl bg-green-50 p-4 text-green-700">
              {saveMessage}
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}
        </div>

        {rows.length > 0 && (
          <div className="rounded-2xl bg-white p-8 shadow">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  CSVプレビュー
                </h2>
                <p className="mt-1 text-slate-600">
                  読み込み件数：{rows.length}件
                </p>
              </div>

              <button
                onClick={() => navigate("/dashboard")}
                disabled={isSaving}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                ダッシュボードへ進む
              </button>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 text-left text-slate-700">
                    <th className="border border-slate-200 p-3">日付</th>
                    <th className="border border-slate-200 p-3">部署</th>
                    <th className="border border-slate-200 p-3">カテゴリ</th>
                    <th className="border border-slate-200 p-3">金額</th>
                    <th className="border border-slate-200 p-3">
                      ステータス
                    </th>
                    <th className="border border-slate-200 p-3">担当者</th>
                    <th className="border border-slate-200 p-3">メモ</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.slice(0, 20).map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="border border-slate-200 p-3">
                        {row.date}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.department}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.category}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {Number(row.amount || 0).toLocaleString()}円
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.status}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.person}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.memo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {rows.length > 20 && (
              <p className="mt-4 text-sm text-slate-500">
                ※プレビューは先頭20件のみ表示しています。
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default UploadPage;