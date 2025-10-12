import prisma from "@/lib/prisma";
import { addDays, startOfMonth, endOfMonth } from "date-fns";

function formatMoneyMinor(amountMinor?: number | null) {
  const v = (amountMinor ?? 0) / 100;
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol" }).format(v);
}

export default async function Home() {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const next30 = addDays(now, 30);

  const [totalCattle, expenseAgg, saleAgg, dueVaccinations, upcomingVaccinations] = await Promise.all([
    prisma.cattle.count({ where: { status: "ACTIVE" } }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { date: { gte: monthStart, lte: monthEnd } } }),
    prisma.sale.aggregate({ _sum: { price: true }, where: { date: { gte: monthStart, lte: monthEnd } } }),
    prisma.vaccination.count({ where: { nextDue: { gte: now, lte: next30 } } }),
    prisma.vaccination.findMany({ where: { nextDue: { gte: now } }, orderBy: { nextDue: "asc" }, take: 5, include: { cattle: true } }),
  ]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Total Cattle</div>
          <div className="text-2xl font-bold">{totalCattle}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">This Month Expense</div>
          <div className="text-2xl font-bold">{formatMoneyMinor(expenseAgg._sum.amount)}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">This Month Sales</div>
          <div className="text-2xl font-bold">{formatMoneyMinor(saleAgg._sum.price)}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Upcoming Vaccinations (30d)</div>
          <div className="text-2xl font-bold">{dueVaccinations}</div>
        </div>
      </div>

      <div className="bg-white border rounded p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium">Next Vaccinations</h3>
          <a className="text-sm text-blue-600" href="/health">Manage</a>
        </div>
        <ul className="divide-y">
          {upcomingVaccinations.length === 0 && (
            <li className="py-2 text-sm text-gray-500">No upcoming vaccinations.</li>
          )}
          {upcomingVaccinations.map(v => (
            <li key={v.id} className="py-2 text-sm flex items-center justify-between">
              <span className="text-gray-700">{v.cattle?.tagNumber ?? v.cattleId} — {v.vaccine}</span>
              <span className="text-gray-500">{v.nextDue ? new Date(v.nextDue).toLocaleDateString() : ""}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
