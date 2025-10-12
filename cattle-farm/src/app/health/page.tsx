import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function getData() {
  const [cattle, treatments, vaccinations] = await Promise.all([
    prisma.cattle.findMany({ where: { status: "ACTIVE" }, orderBy: { tagNumber: "asc" } }),
    prisma.treatment.findMany({ orderBy: { date: "desc" }, take: 25, include: { cattle: true } }),
    prisma.vaccination.findMany({ orderBy: { nextDue: "asc" }, take: 25, include: { cattle: true } }),
  ]);
  return { cattle, treatments, vaccinations };
}

export default async function HealthPage() {
  const { cattle, treatments, vaccinations } = await getData();

  async function addTreatment(formData: FormData) {
    "use server";
    const cattleId = Number(formData.get("cattleId"));
    if (!cattleId) return;
    const date = formData.get("date") ? new Date(String(formData.get("date"))) : new Date();
    const medicine = String(formData.get("medicine") || "").trim();
    if (!medicine) return;
    const dose = String(formData.get("dose") || "").trim() || null;
    const vet = String(formData.get("vet") || "").trim() || null;
    const notes = String(formData.get("notes") || "").trim() || null;

    await prisma.treatment.create({ data: { cattleId, date, medicine, dose, vet, notes } });
    revalidatePath("/health");
  }

  async function addVaccination(formData: FormData) {
    "use server";
    const cattleId = Number(formData.get("cattleId"));
    if (!cattleId) return;
    const date = formData.get("date") ? new Date(String(formData.get("date"))) : new Date();
    const vaccine = String(formData.get("vaccine") || "").trim();
    if (!vaccine) return;
    const nextDue = formData.get("nextDue") ? new Date(String(formData.get("nextDue"))) : null;
    const notes = String(formData.get("notes") || "").trim() || null;

    await prisma.vaccination.create({ data: { cattleId, date, vaccine, nextDue: nextDue ?? undefined, notes } });
    revalidatePath("/health");
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">Health</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form action={addTreatment} className="bg-white border rounded p-4 space-y-3">
          <h3 className="font-medium">Add Treatment</h3>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Cattle *</label>
            <select name="cattleId" required className="w-full border rounded px-3 py-2">
              <option value="">Select cattle</option>
              {cattle.map(c => (
                <option key={c.id} value={c.id}>{c.tagNumber}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Date</label>
              <input type="date" name="date" className="w-full border rounded px-3 py-2" defaultValue={new Date().toISOString().slice(0,10)} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Medicine *</label>
              <input name="medicine" required className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Dose</label>
              <input name="dose" className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Vet</label>
              <input name="vet" className="w-full border rounded px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Notes</label>
            <input name="notes" className="w-full border rounded px-3 py-2" />
          </div>
          <div className="pt-2">
            <button className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white">Add Treatment</button>
          </div>
        </form>

        <form action={addVaccination} className="bg-white border rounded p-4 space-y-3">
          <h3 className="font-medium">Add Vaccination</h3>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Cattle *</label>
            <select name="cattleId" required className="w-full border rounded px-3 py-2">
              <option value="">Select cattle</option>
              {cattle.map(c => (
                <option key={c.id} value={c.id}>{c.tagNumber}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Date</label>
              <input type="date" name="date" className="w-full border rounded px-3 py-2" defaultValue={new Date().toISOString().slice(0,10)} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Vaccine *</label>
              <input name="vaccine" required className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Next Due</label>
              <input type="date" name="nextDue" className="w-full border rounded px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Notes</label>
            <input name="notes" className="w-full border rounded px-3 py-2" />
          </div>
          <div className="pt-2">
            <button className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white">Add Vaccination</button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded p-4">
          <h3 className="font-medium mb-2">Recent Treatments</h3>
          <ul className="divide-y text-sm">
            {treatments.map(t => (
              <li key={t.id} className="py-2 flex items-center justify-between">
                <span>{t.cattle?.tagNumber ?? t.cattleId} — {t.medicine}</span>
                <span className="text-gray-500">{new Date(t.date).toLocaleDateString()}</span>
              </li>
            ))}
            {treatments.length === 0 && <li className="py-2 text-gray-500">No treatments recorded.</li>}
          </ul>
        </div>
        <div className="bg-white border rounded p-4">
          <h3 className="font-medium mb-2">Upcoming Vaccinations</h3>
          <ul className="divide-y text-sm">
            {vaccinations.map(v => (
              <li key={v.id} className="py-2 flex items-center justify-between">
                <span>{v.cattle?.tagNumber ?? v.cattleId} — {v.vaccine}</span>
                <span className="text-gray-500">{v.nextDue ? new Date(v.nextDue).toLocaleDateString() : "—"}</span>
              </li>
            ))}
            {vaccinations.length === 0 && <li className="py-2 text-gray-500">No vaccinations scheduled.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
