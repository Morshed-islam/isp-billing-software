import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function parseMoneyToMinor(input: string): number {
  const n = Number.parseFloat(input);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

function parseKgToGrams(input: string): number {
  const n = Number.parseFloat(input);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 1000);
}

function formatMoneyMinor(amountMinor?: number | null) {
  const v = (amountMinor ?? 0) / 100;
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol" }).format(v);
}

async function getData() {
  const [cattle, sales] = await Promise.all([
    prisma.cattle.findMany({ where: { status: "ACTIVE" }, orderBy: { tagNumber: "asc" } }),
    prisma.sale.findMany({ orderBy: { date: "desc" }, take: 50, include: { cattle: true } }),
  ]);
  return { cattle, sales };
}

export default async function SalesPage() {
  const { cattle, sales } = await getData();

  async function createSale(formData: FormData) {
    "use server";
    const cattleId = Number(formData.get("cattleId"));
    if (!cattleId) return;
    const date = formData.get("date") ? new Date(String(formData.get("date"))) : new Date();
    const price = parseMoneyToMinor(String(formData.get("price") || "0"));
    const buyer = String(formData.get("buyer") || "").trim() || null;
    const weightKg = String(formData.get("weightKg") || "").trim();
    const weightGrams = weightKg ? parseKgToGrams(weightKg) : null;
    const notes = String(formData.get("notes") || "").trim() || null;

    await prisma.$transaction([
      prisma.sale.create({ data: { cattleId, date, price, buyer, weightGrams: weightGrams ?? undefined, notes } }),
      prisma.cattle.update({ where: { id: cattleId }, data: { status: "SOLD" } }),
    ]);

    revalidatePath("/sales");
    revalidatePath("/");
    revalidatePath("/cattle");
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Sales</h2>
      <form action={createSale} className="bg-white border rounded p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Cattle *</label>
          <select name="cattleId" required className="w-full border rounded px-3 py-2">
            <option value="">Select cattle</option>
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
          <label className="block text-sm text-gray-600 mb-1">Price (৳) *</label>
          <input type="number" name="price" step="0.01" required className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Buyer</label>
          <input name="buyer" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Weight (kg)</label>
          <input type="number" name="weightKg" step="0.01" className="w-full border rounded px-3 py-2" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm text-gray-600 mb-1">Notes</label>
          <input name="notes" className="w-full border rounded px-3 py-2" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white">Record Sale</button>
        </div>
      </form>

      <div className="bg-white border rounded">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left p-2">Date</th>
              <th className="text-left p-2">Cattle</th>
              <th className="text-left p-2">Buyer</th>
              <th className="text-left p-2">Price</th>
              <th className="text-left p-2">Weight</th>
              <th className="text-left p-2">Notes</th>
            </tr>
          </thead>
          <tbody>
            {sales.map(s => (
              <tr key={s.id} className="border-t">
                <td className="p-2">{new Date(s.date).toLocaleDateString()}</td>
                <td className="p-2">{s.cattle?.tagNumber ?? s.cattleId}</td>
                <td className="p-2">{s.buyer ?? "—"}</td>
                <td className="p-2">{formatMoneyMinor(s.price)}</td>
                <td className="p-2">{s.weightGrams ? `${(s.weightGrams/1000).toFixed(2)} kg` : "—"}</td>
                <td className="p-2">{s.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
