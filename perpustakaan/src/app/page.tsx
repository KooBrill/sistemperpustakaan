"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'daftar'>('login');
  
  // Login form states
  const [loginNim, setLoginNim] = useState("2022001");
  const [loginPassword, setLoginPassword] = useState("password");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register form states
  const [regNama, setRegNama] = useState("");
  const [regNim, setRegNim] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regTelepon, setRegTelepon] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regAlamat, setRegAlamat] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  // Check if already logged in
  useEffect(() => {
    async function checkAuth() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.session.role === "anggota") {
          router.push("/katalog");
        }
      }
    }
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginNim,
          password: loginPassword,
          type: "anggota",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Login gagal");
      } else {
        router.push("/katalog");
      }
    } catch (err) {
      setLoginError("Terjadi kesalahan jaringan");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");
    setRegLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: regNama,
          nim: regNim,
          email: regEmail,
          telepon: regTelepon,
          password: regPassword,
          alamat: regAlamat,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Registrasi gagal");
      } else {
        setRegSuccess(data.message || "Registrasi berhasil! Menunggu persetujuan admin.");
        // Clear form
        setRegNama("");
        setRegNim("");
        setRegEmail("");
        setRegTelepon("");
        setRegPassword("");
        setRegAlamat("");
        // Auto switch to login after 3 seconds
        setTimeout(() => {
          setActiveTab("login");
          setLoginNim(regNim);
        }, 4000);
      }
    } catch (err) {
      setRegError("Terjadi kesalahan jaringan");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #E3F2FD 0%, #F5F5F5 50%, #E0F2F1 100%)' }}>
      {/* Navbar */}
      <nav className="portal-navbar" style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)' }}>
        <Link href="/" className="nav-brand">📚 Perpustakaan Digital</Link>
        <ul className="nav-links">
          <li><Link href="/katalog">Katalog</Link></li>
          <li><Link href="/admin/login" style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>Admin</Link></li>
        </ul>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '80px 24px 40px' }}>
        <span style={{ fontSize: '4rem', display: 'block', marginBottom: '16px' }}>📚</span>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Pinjam Buku Online,<br />Ambil di Perpustakaan!
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--gray-600)', maxWidth: '550px', margin: '0 auto 32px' }}>
          Reservasi buku favorit kamu secara online, tinggal datang dan ambil. Mudah, cepat, tanpa antri.
        </p>
      </section>

      {/* Login/Register Card */}
      <section style={{ display: 'flex', justifyContent: 'center', padding: '0 24px 80px' }}>
        <div className="card" style={{ width: '100%', maxWidth: '440px', boxShadow: 'var(--shadow-xl)', background: 'white' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '2px solid var(--gray-200)' }}>
            <button onClick={() => { setActiveTab('login'); setLoginError(""); }} style={{
              flex: 1, padding: '14px', border: 'none', background: 'none', fontFamily: 'var(--font-heading)',
              fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
              color: activeTab === 'login' ? 'var(--primary)' : 'var(--gray-400)',
              borderBottom: activeTab === 'login' ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: '-2px'
            }}>LOGIN</button>
            <button onClick={() => { setActiveTab('daftar'); setRegError(""); setRegSuccess(""); }} style={{
              flex: 1, padding: '14px', border: 'none', background: 'none', fontFamily: 'var(--font-heading)',
              fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
              color: activeTab === 'daftar' ? 'var(--primary)' : 'var(--gray-400)',
              borderBottom: activeTab === 'daftar' ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: '-2px'
            }}>DAFTAR</button>
          </div>

          <div className="card-body" style={{ padding: '32px' }}>
            {activeTab === 'login' ? (
              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {loginError && (
                  <div className="alert alert-danger" style={{ fontSize: '0.85rem', padding: '10px 14px' }}>
                    {loginError}
                  </div>
                )}
                
                <div className="form-group">
                  <label className="form-label">NIM</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Masukkan NIM kamu" 
                    value={loginNim}
                    onChange={(e) => setLoginNim(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="Masukkan password" 
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-lg" 
                  style={{ width: '100%', marginTop: '8px' }}
                  disabled={loginLoading}
                >
                  {loginLoading ? "Memproses..." : "Masuk"}
                </button>
                <p className="text-center text-sm text-muted">
                  Belum punya akun? <button type="button" onClick={() => setActiveTab('daftar')} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Daftar di sini</button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {regError && (
                  <div className="alert alert-danger" style={{ fontSize: '0.85rem', padding: '10px 14px' }}>
                    {regError}
                  </div>
                )}
                {regSuccess && (
                  <div className="alert alert-success" style={{ fontSize: '0.85rem', padding: '10px 14px' }}>
                    {regSuccess}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Nama lengkap" 
                    value={regNama}
                    onChange={(e) => setRegNama(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">NIM</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Nomor Induk Mahasiswa" 
                    value={regNim}
                    onChange={(e) => setRegNim(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="email@mahasiswa.ac.id" 
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Telepon</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="08xxxxxxxxxx" 
                    value={regTelepon}
                    onChange={(e) => setRegTelepon(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Alamat</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Alamat lengkap tempat tinggal" 
                    value={regAlamat}
                    onChange={(e) => setRegAlamat(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="Buat password" 
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-lg" 
                  style={{ width: '100%', marginTop: '8px' }}
                  disabled={regLoading}
                >
                  {regLoading ? "Mendaftarkan..." : "Daftar Akun"}
                </button>
                <p className="text-center text-sm text-muted">
                  Sudah punya akun? <button type="button" onClick={() => setActiveTab('login')} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Login di sini</button>
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
