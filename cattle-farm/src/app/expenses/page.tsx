import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function parseMoneyToMinor(input: string): number {
  const n = Number.parseFloat(input);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

function formatMoneyMinor(amountMinor?: number | null) {
  const v = (amountMinor ?? 0) / 100;
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol" }).format(v);
}

async function getData() {
  const [cattle, expenses] = await Promise.all([
    prisma.cattle.findMany({ where: { status: "ACTIVE" }, orderBy: { tagNumber: "asc" } }),
    prisma.expense.findMany({ orderBy: { date: "desc" }, take: 50, include: { cattle: true } }),
  ]);
  return { cattle, expenses };
}

export default async function ExpensesPage() {
  const { cattle, expenses } = await getData();

  async function createExpense(formData: FormData) {
    "use server";
    const cattleIdStr = String(formData.get("cattleId") || "").trim();
    const cattleId = cattleIdStr ? Number(cattleIdStr) : null;
    const date = formData.get("date") ? new Date(String(formData.get("date"))) : new Date();
    const category = String(formData.get("category") || "OTHER");
    const amount = parseMoneyToMinor(String(formData.get("amount") || "0"));
    const notes = String(formData.get("notes") || "").trim() || null;

    await prisma.expense.create({
      data: { cattleId: cattleId ?? undefined, date, category: category as "FEED" | "MEDICINE" | "VACCINE" | "LABOR" | "MAINTENANCE" | "OTHER", amount, notes },
    });
    revalidatePath("/expenses");
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Expenses</h2>
      <form action={createExpense} className="bg-white border rounded p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Cattle</label>
          <select name="cattleId" className="w-full border rounded px-3 py-2">
            <option value="">— None —</option>
            {cattle.map(c => (
              <option key={c.id} value={c.id}>{c.tagNumber}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Date</label>
          <input type="date" name="date" className="w-full border rounded px-3 py-2" defaultValue={new Date().toISOString().slice(0,10)} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Category</label>
          <select name="category" className="w-full border rounded px-3 py-2">
            <option value="FEED">Feed</option>
            <option value="MEDICINE">Medicine</option>
            <option value="VACCINE">Vaccine</option>
            <option value="LABOR">Labor</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Amount (৳)</label>
          <input type="number" name="amount" step="0.01" className="w-full border rounded px-3 py-2" required />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm text-gray-600 mb-1">Notes</label>
          <input name="notes" className="w-full border rounded px-3 py-2" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white">Add</button>
        </div>
      </form>

      <div className="bg-white border rounded">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left p-2">Date</th>
              <th className="text-left p-2">Cattle</th>
              <th className="text-left p-2">Category</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Notes</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(e => (
              <tr key={e.id} className="border-t">
                <td className="p-2">{new Date(e.date).toLocaleDateString()}</td>
                <td className="p-2">{e.cattle?.tagNumber ?? "—"}</td>
                <td className="p-2">{e.category}</td>
                <td className="p-2">{formatMoneyMinor(e.amount)}</td>
                <td className="p-2">{e.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
