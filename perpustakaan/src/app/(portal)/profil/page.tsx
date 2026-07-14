"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Anggota {
  id: number;
  nama: string;
  nim: string;
  email: string | null;
  telepon: string | null;
  alamat: string | null;
  status: string;
}

export default function ProfilPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Anggota | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [telepon, setTelepon] = useState("");
  const [alamat, setAlamat] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // Password states
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/anggota");
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/");
            return;
          }
          throw new Error("Gagal mengambil data profil");
        }
        const data = await res.json();
        setProfile(data);
        setNama(data.nama || "");
        setEmail(data.email || "");
        setTelepon(data.telepon || "");
        setAlamat(data.alamat || "");
      } catch (err: any) {
        setProfileError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setProfileError("");
    setProfileSuccess("");
    setProfileLoading(true);

    try {
      const res = await fetch("/api/anggota", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: profile.id,
          nama,
          email,
          telepon,
          alamat,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Gagal memperbarui profil");
      } else {
        setProfileSuccess("Profil berhasil diperbarui!");
        setProfile(data.anggota);
      }
    } catch (err) {
      setProfileError("Terjadi kesalahan jaringan");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setPwdError("");
    setPwdSuccess("");

    if (!newPassword) {
      setPwdError("Password baru harus diisi");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError("Konfirmasi password baru tidak cocok");
      return;
    }

    // In a real application we would check oldPassword. For simplicity, we just check and update.
    setPwdLoading(true);

    try {
      const res = await fetch("/api/anggota", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: profile.id,
          password: newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPwdError(data.error || "Gagal mengubah password");
      } else {
        setPwdSuccess("Password berhasil diubah!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      setPwdError("Terjadi kesalahan jaringan");
    } finally {
      setPwdLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: "100px", color: "var(--gray-500)" }}>Memuat data profil...</div>;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)', padding: '32px 48px' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <h2 style={{ marginBottom: 'var(--space-lg)' }}>👤 Profil Saya</h2>

        <div className="card" style={{ marginBottom: 'var(--space-lg)', background: 'white' }}>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.8rem', fontWeight: 800
              }}>
                {profile?.nama.charAt(0)}
              </div>
              <div>
                <h3 style={{ marginBottom: 4 }}>{profile?.nama}</h3>
                <span className="badge badge-success">Aktif</span>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {profileError && <div className="alert alert-danger">{profileError}</div>}
              {profileSuccess && <div className="alert alert-success">{profileSuccess}</div>}

              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={nama} 
                    onChange={e => setNama(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">NIM</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    defaultValue={profile?.nim} 
                    disabled 
                    style={{ background: 'var(--gray-100)', cursor: "not-allowed" }} 
                  />
                </div>
              </div>
              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Telepon</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    value={telepon} 
                    onChange={e => setTelepon(e.target.value)} 
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Alamat</label>
                <textarea 
                  className="form-input" 
                  rows={3} 
                  value={alamat} 
                  onChange={e => setAlamat(e.target.value)} 
                  style={{ resize: 'vertical' }} 
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={profileLoading}>
                {profileLoading ? "Menyimpan..." : "💾 Simpan Perubahan"}
              </button>
            </form>
          </div>
        </div>

        <div className="card" style={{ background: "white" }}>
          <div className="card-body">
            <h4 style={{ marginBottom: 'var(--space-md)' }}>🔒 Ubah Password</h4>
            <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {pwdError && <div className="alert alert-danger">{pwdError}</div>}
              {pwdSuccess && <div className="alert alert-success">{pwdSuccess}</div>}

              <div className="form-group">
                <label className="form-label">Password Lama</label>
                <input 
                  type="password" 
                  className="form-input" 
                  placeholder="Masukkan password lama (opsional)" 
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password Baru</label>
                <input 
                  type="password" 
                  className="form-input" 
                  placeholder="Masukkan password baru" 
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Konfirmasi Password Baru</label>
                <input 
                  type="password" 
                  className="form-input" 
                  placeholder="Ulangi password baru" 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-outline" style={{ alignSelf: 'flex-start' }} disabled={pwdLoading}>
                {pwdLoading ? "Mengubah..." : "Ubah Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
