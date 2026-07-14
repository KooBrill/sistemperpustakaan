"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminHeader({ title }: { title: string }) {
  const router = useRouter();
  const [user, setUser] = useState<{ nama: string; role: string } | null>(null);

  useEffect(() => {
    async function checkAuth() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && (data.session.role === "admin" || data.session.role === "petugas")) {
          setUser(data.session);
        } else {
          router.push("/admin/login");
        }
      } else {
        router.push("/admin/login");
      }
    }
    checkAuth();
  }, [router]);

  return (
    <header className="admin-header">
      <span className="breadcrumb">{title}</span>
      <div className="header-actions">
        <div className="header-user">
          <div className="user-avatar" style={{ background: user?.role === "admin" ? "var(--primary)" : "var(--secondary)" }}>
            {user?.nama.charAt(0) || "A"}
          </div>
          <span className="user-name">{user?.nama || "Petugas"} ({user?.role === "admin" ? "Admin" : "Petugas"})</span>
        </div>
      </div>
    </header>
  );
}
