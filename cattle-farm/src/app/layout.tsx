import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cattle Farm Manager",
  description: "Manage cattle, sales, expenses, and health records",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 min-h-screen`}
      >
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-[240px_1fr]">
          <aside className="bg-white border-r border-gray-200 p-4 hidden md:block">
            <h1 className="text-xl font-semibold mb-4">Cattle Farm</h1>
            <nav className="space-y-2 text-sm">
              <Link className="block px-3 py-2 rounded hover:bg-gray-100" href="/">Dashboard</Link>
              <Link className="block px-3 py-2 rounded hover:bg-gray-100" href="/cattle">Cattle</Link>
              <Link className="block px-3 py-2 rounded hover:bg-gray-100" href="/sales">Sales</Link>
              <Link className="block px-3 py-2 rounded hover:bg-gray-100" href="/expenses">Expenses</Link>
              <Link className="block px-3 py-2 rounded hover:bg-gray-100" href="/health">Health</Link>
            </nav>
          </aside>
          <div className="flex flex-col min-h-screen">
            <header className="md:hidden sticky top-0 z-10 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <span className="font-semibold">Cattle Farm</span>
              <div className="text-xs text-gray-500">Menu</div>
            </header>
            <main className="p-4 md:p-6 flex-1">
              {children}
            </main>
            <footer className="p-4 text-xs text-gray-500 border-t bg-white">
              © {new Date().getFullYear()} Cattle Farm Manager
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
