"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const menuItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
  { label: 'Buku', href: '/admin/buku', icon: '📚' },
  { label: 'Kategori', href: '/admin/kategori', icon: '🏷️' },
  { label: 'Anggota', href: '/admin/anggota', icon: '👥' },
  { label: 'Peminjaman', href: '/admin/peminjaman', icon: '📋' },
  { label: 'Reservasi Online', href: '/admin/reservasi', icon: '🌐' },
  { label: 'Laporan', href: '/admin/laporan', icon: '📈' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (confirm("Apakah Anda yakin ingin keluar dari panel admin?")) {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">📚</span>
        <span>Perpustakaan</span>
      </div>
      <div className="sidebar-section">Menu Utama</div>
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? 'active' : ''}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: 'auto' }}>
        <a href="#logout" onClick={handleLogout} style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <span>🚪</span> Logout
        </a>
      </div>
    </aside>
  );
}
