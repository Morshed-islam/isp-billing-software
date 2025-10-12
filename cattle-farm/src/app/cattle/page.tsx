import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function parseMoneyToMinor(input: string): number {
  const n = Number.parseFloat(input);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

async function getCattle() {
  return prisma.cattle.findMany({ orderBy: { id: "desc" } });
}

export default async function CattlePage() {
  const cattle = await getCattle();

  async function createCattle(formData: FormData) {
    "use server";
    const tagNumber = String(formData.get("tagNumber") || "").trim();
    const name = String(formData.get("name") || "").trim() || null;
    const breed = String(formData.get("breed") || "").trim() || null;
    const sex = (String(formData.get("sex") || "MALE") as "MALE" | "FEMALE");
    const dateOfBirth = formData.get("dateOfBirth") ? new Date(String(formData.get("dateOfBirth"))) : null;
    const purchaseDate = formData.get("purchaseDate") ? new Date(String(formData.get("purchaseDate"))) : null;
    const purchasePriceStr = String(formData.get("purchasePrice") || "").trim();
    const notes = String(formData.get("notes") || "").trim() || null;

    if (!tagNumber) return;

    await prisma.cattle.create({
      data: {
        tagNumber,
        name,
        breed,
        sex,
        dateOfBirth: dateOfBirth || undefined,
        purchaseDate: purchaseDate || undefined,
        purchasePrice: purchasePriceStr ? parseMoneyToMinor(purchasePriceStr) : null,
        status: "ACTIVE",
        notes,
      },
    });
    revalidatePath("/cattle");
  }

  async function updateStatus(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    const status = String(formData.get("status"));
    if (!id) return;
    await prisma.cattle.update({ where: { id }, data: { status: status as "ACTIVE" | "SOLD" | "DEAD" } });
    revalidatePath("/cattle");
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Cattle</h2>

      <form action={createCattle} className="bg-white border rounded p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Tag Number *</label>
          <input name="tagNumber" required className="w-full border rounded px-3 py-2" placeholder="e.g. C-001" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Name</label>
          <input name="name" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Breed</label>
          <input name="breed" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Sex</label>
          <select name="sex" className="w-full border rounded px-3 py-2">
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Date of Birth</label>
          <input name="dateOfBirth" type="date" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Purchase Date</label>
          <input name="purchaseDate" type="date" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Purchase Price (৳)</label>
          <input name="purchasePrice" type="number" step="0.01" className="w-full border rounded px-3 py-2" />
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
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Tag</th>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2">Sex</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cattle.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-2">{c.id}</td>
                <td className="p-2">{c.tagNumber}</td>
                <td className="p-2">{c.name ?? "—"}</td>
                <td className="p-2">{c.sex}</td>
                <td className="p-2">{c.status}</td>
                <td className="p-2">
                  <form action={updateStatus} className="inline-flex items-center gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <select name="status" defaultValue={c.status} className="border rounded px-2 py-1">
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SOLD">SOLD</option>
                      <option value="DEAD">DEAD</option>
                    </select>
                    <button className="px-2 py-1 rounded bg-gray-800 text-white">Update</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
