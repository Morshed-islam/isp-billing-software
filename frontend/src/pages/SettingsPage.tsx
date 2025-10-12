import Layout from '../components/Layout';

export default function SettingsPage() {
  return (
    <Layout>
      <h1 className="text-xl mb-4">Settings</h1>
      <p>Manage master data, imports, and exports.</p>
      <ul className="list-disc ml-5 mt-2">
        <li>Exports: use API endpoints: /api/export/cows, /api/export/transactions, /api/export/expenses</li>
        <li>Seed data already includes medicines and cows</li>
      </ul>
    </Layout>
  );
}
