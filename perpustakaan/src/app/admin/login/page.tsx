"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && (data.session.role === "admin" || data.session.role === "petugas")) {
          router.push("/admin/dashboard");
        }
      }
    }
    checkAuth();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: username,
          password,
          type: "admin",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal");
      } else {
        router.push("/admin/dashboard");
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-layout">
      <div className="login-hero">
        <div className="login-hero-content">
          <span className="login-hero-icon">📚</span>
          <h1>Sistem Informasi Perpustakaan</h1>
          <p>Kelola perpustakaan secara digital, efisien, dan terintegrasi dengan portal peminjaman online.</p>
        </div>
      </div>
      <div className="login-form-side">
        <div className="login-form-card">
          <div style={{ textAlign: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '2.5rem' }}>📖</span>
          </div>
          <h2>Login Admin/Petugas</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && (
              <div className="alert alert-danger" style={{ fontSize: "0.85rem", padding: "10px 14px" }}>
                {error}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Masukkan username" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Masukkan password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
            <button 
              type="submit" 
              className="btn btn-primary btn-lg" 
              style={{ width: '100%', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--gray-500)' }}>
            <Link href="/" style={{ color: 'var(--secondary)' }}>Login sebagai Anggota →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
