import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type BusinessData = {
  date: string;
  department: string;
  category: string;
  amount: string;
  status: string;
  person: string;
  memo: string;
};

function DashboardPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<BusinessData[]>([]);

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

  const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

  const alertCount = useMemo(() => {
    return rows.filter(
      (row) =>
        row.status === "遅延" ||
        row.status === "未対応" ||
        row.memo.includes("不足") ||
        row.memo.includes("待ち")
    ).length;
  }, [rows]);

  const statusData = useMemo(() => {
    const map = new Map<string, number>();

    rows.forEach((row) => {
      const status = row.status || "未分類";
      map.set(status, (map.get(status) || 0) + 1);
    });

    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [rows]);

  const departmentData = useMemo(() => {
    const map = new Map<string, number>();

    rows.forEach((row) => {
      const department = row.department || "未分類";
      map.set(department, (map.get(department) || 0) + 1);
    });

    return Array.from(map.entries()).map(([department, count]) => ({
      department,
      count,
    }));
  }, [rows]);

  const categoryAmountData = useMemo(() => {
    const map = new Map<string, number>();

    rows.forEach((row) => {
      const category = row.category || "未分類";
      map.set(category, (map.get(category) || 0) + Number(row.amount || 0));
    });

    return Array.from(map.entries()).map(([category, amount]) => ({
      category,
      amount,
    }));
  }, [rows]);

  const riskRows = rows.filter(
    (row) =>
      row.status === "遅延" ||
      row.status === "未対応" ||
      row.memo.includes("不足") ||
      row.memo.includes("待ち")
  );

  if (rows.length === 0) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow">
          <p className="text-sm font-semibold text-blue-600">Biz Insight AI</p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            ダッシュボード
          </h1>

          <p className="mt-4 text-slate-600">
            まだCSVデータが読み込まれていません。
          </p>

          <div className="mt-6 flex gap-3">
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
              業務データダッシュボード
            </h1>

            <p className="mt-3 text-slate-600">
              CSVデータをもとに、業務状況を自動集計しています。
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
              onClick={() => navigate("/upload")}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              CSVを再取込
            </button>

            <button
              onClick={() => navigate("/analysis")}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              AI分析へ進む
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
            <p className="text-sm text-slate-500">要注意件数</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {alertCount}件
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">部署別 件数</h2>

            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="件数" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">
              ステータス別 割合
            </h2>

            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={95}
                    label
                  >
                    {statusData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          ["#2563eb", "#16a34a", "#f97316", "#dc2626"][
                            index % 4
                          ]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow">
          <h2 className="text-xl font-bold text-slate-900">カテゴリ別 金額</h2>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryAmountData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip
                  formatter={(value) => `${Number(value).toLocaleString()}円`}
                />
                <Bar dataKey="amount" name="金額" fill="#0f172a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                要注意データ
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                遅延・未対応・人員不足・回答待ちなど、改善対象になりやすいデータです。
              </p>
            </div>

            <span className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
              {riskRows.length}件
            </span>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 text-left text-slate-700">
                  <th className="border border-slate-200 p-3">日付</th>
                  <th className="border border-slate-200 p-3">部署</th>
                  <th className="border border-slate-200 p-3">カテゴリ</th>
                  <th className="border border-slate-200 p-3">金額</th>
                  <th className="border border-slate-200 p-3">ステータス</th>
                  <th className="border border-slate-200 p-3">担当者</th>
                  <th className="border border-slate-200 p-3">メモ</th>
                </tr>
              </thead>

              <tbody>
                {riskRows.length > 0 ? (
                  riskRows.map((row, index) => (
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
                      <td className="border border-slate-200 p-3 font-semibold text-red-600">
                        {row.status}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.person}
                      </td>
                      <td className="border border-slate-200 p-3">
                        {row.memo}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="border border-slate-200 p-6 text-center text-slate-500"
                    >
                      要注意データはありません。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

export default DashboardPage;