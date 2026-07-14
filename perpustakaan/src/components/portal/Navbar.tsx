"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PortalNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ nama: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.session.role === "anggota") {
            setUser(data.session);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  };

  const isLoggedIn = !!user;

  return (
    <nav className="portal-navbar">
      <Link href="/" className="nav-brand">📚 Perpustakaan Digital</Link>
      <ul className="nav-links">
        <li><Link href="/katalog" className={pathname === '/katalog' ? 'active' : ''}>Katalog</Link></li>
        {isLoggedIn && !loading && (
          <>
            <li><Link href="/reservasi" className={pathname === '/reservasi' ? 'active' : ''}>Reservasi Saya</Link></li>
            <li><Link href="/riwayat" className={pathname === '/riwayat' ? 'active' : ''}>Riwayat</Link></li>
            <li>
              <Link href="/profil" className={pathname === '/profil' ? 'active' : ''} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                  {user.nama.charAt(0)}
                </span>
                {user.nama.split(" ")[0]}
              </Link>
            </li>
            <li>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }}>
                🚪 Keluar
              </button>
            </li>
          </>
        )}
        {!isLoggedIn && !loading && pathname !== '/' && (
          <li><Link href="/" className="btn btn-primary btn-sm">Login</Link></li>
        )}
      </ul>
    </nav>
  );
}
