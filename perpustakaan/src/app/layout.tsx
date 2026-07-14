import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistem Perpustakaan Online",
  description: "Sistem Informasi Perpustakaan - Pinjam buku online, ambil di perpustakaan",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
