"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface Anggota {
  id: number;
  nama: string;
  nim: string;
  email: string | null;
  telepon: string | null;
  alamat: string | null;
  status: string;
  createdAt: string;
}

export default function AnggotaPage() {
  const [anggotaList, setAnggotaList] = useState<Anggota[]>([]);
  const [tab, setTab] = useState<string>("semua");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Modal / Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editAnggota, setEditAnggota] = useState<Anggota | null>(null);
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [telepon, setTelepon] = useState("");
  const [alamat, setAlamat] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("aktif");
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchAnggota = async () => {
    try {
      const res = await fetch("/api/anggota?status=semua");
      if (!res.ok) throw new Error("Gagal mengambil data anggota");
      const data = await res.json();
      setAnggotaList(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnggota();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      const res = await fetch(`/api/anggota/approve?id=${id}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menyetujui pendaftaran");
      } else {
        alert("Pendaftaran anggota berhasil disetujui!");
        fetchAnggota();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    }
  };

  const handleTolak = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menolak/menonaktifkan pendaftaran ini?")) return;
    try {
      const res = await fetch("/api/anggota", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "nonaktif" }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal memproses aksi");
      } else {
        alert("Pendaftaran ditolak (status di-nonaktifkan)!");
        fetchAnggota();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    }
  };

  const openAddModal = () => {
    setEditAnggota(null);
    setNama("");
    setNim("");
    setEmail("");
    setTelepon("");
    setAlamat("");
    setPassword("password"); // default password
    setStatus("aktif");
    setModalOpen(true);
  };

  const openEditModal = (anggota: Anggota) => {
    setEditAnggota(anggota);
    setNama(anggota.nama);
    setNim(anggota.nim);
    setEmail(anggota.email || "");
    setTelepon(anggota.telepon || "");
    setAlamat(anggota.alamat || "");
    setPassword(""); // biarkan kosong jika tidak ingin mengubah password
    setStatus(anggota.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !nim) return;

    setSubmitLoading(true);
    try {
      const isEdit = !!editAnggota;
      const url = "/api/anggota";
      const method = isEdit ? "PUT" : "POST";
      const body: any = {
        nama,
        nim,
        email,
        telepon,
        alamat,
        status,
      };

      if (isEdit) {
        body.id = editAnggota.id;
        if (password) body.password = password; // ganti password jika diisi
      } else {
        body.password = password || "password"; // default password jika tambah baru
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menyimpan data anggota");
      } else {
        alert(`Anggota berhasil ${isEdit ? "diperbarui" : "ditambahkan"}!`);
        setModalOpen(false);
        fetchAnggota();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus anggota ini?")) return;

    try {
      const res = await fetch(`/api/anggota?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menghapus anggota");
      } else {
        alert("Anggota berhasil dihapus!");
        fetchAnggota();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getStatusBadgeClass = (status: string): string => {
    const map: Record<string, string> = {
      aktif: "badge-success",
      nonaktif: "badge-gray",
      pending: "badge-warning",
    };
    return map[status] || "badge-gray";
  };

  const getStatusLabel = (status: string): string => {
    const map: Record<string, string> = {
      aktif: "Aktif",
      nonaktif: "Nonaktif",
      pending: "Pending",
    };
    return map[status] || status;
  };

  // Filter client-side
  const searchFiltered = anggotaList.filter(a =>
    a.nama.toLowerCase().includes(search.toLowerCase()) ||
    a.nim.toLowerCase().includes(search.toLowerCase()) ||
    (a.email && a.email.toLowerCase().includes(search.toLowerCase()))
  );

  const filtered = tab === 'semua' ? searchFiltered
    : tab === 'aktif' ? searchFiltered.filter(a => a.status === 'aktif')
    : tab === 'pending' ? searchFiltered.filter(a => a.status === 'pending')
    : searchFiltered.filter(a => a.status === 'nonaktif');

  const pendingCount = anggotaList.filter(a => a.status === 'pending').length;

  return (
    <>
      <AdminHeader title="Manajemen Anggota" />
      <div className="admin-content">
        {error && <div className="alert alert-danger mb-lg">{error}</div>}

        {pendingCount > 0 && (
          <div className="alert alert-warning mb-lg" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>⚠️ Ada <strong>{pendingCount} pendaftaran online baru</strong> menunggu persetujuan.</span>
            <button className="btn btn-sm btn-accent" onClick={() => setTab('pending')}>Lihat sekarang →</button>
          </div>
        )}

        <div className="flex-between mb-lg">
          <input 
            className="form-input" 
            placeholder="🔍 Cari nama atau NIM..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 300 }} 
          />
          <button className="btn btn-primary" onClick={openAddModal}>+ Tambah Anggota</button>
        </div>

        <div className="tabs">
          {[
            { key: 'semua', label: `Semua (${anggotaList.length})` },
            { key: 'aktif', label: `Aktif (${anggotaList.filter(a => a.status === 'aktif').length})` },
            { key: 'pending', label: `Pending Approval (${pendingCount})` },
            { key: 'nonaktif', label: `Nonaktif (${anggotaList.filter(a => a.status === 'nonaktif').length})` },
          ].map(t => (
            <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data anggota...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>No</th><th></th><th>Nama</th><th>NIM</th><th>Email</th><th>Telepon</th><th>Tgl Daftar</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada data anggota</td></tr>
                ) : (
                  filtered.map((a, i) => (
                    <tr key={a.id}>
                      <td>{i + 1}</td>
                      <td>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
                          {a.nama.charAt(0)}
                        </div>
                      </td>
                      <td><strong>{a.nama}</strong></td>
                      <td>{a.nim}</td>
                      <td className="text-sm">{a.email || "-"}</td>
                      <td className="text-sm">{a.telepon || "-"}</td>
                      <td>{formatDate(a.createdAt)}</td>
                      <td><span className={`badge ${getStatusBadgeClass(a.status)}`}>{getStatusLabel(a.status)}</span></td>
                      <td>
                        {a.status === 'pending' ? (
                          <div className="flex gap-sm">
                            <button className="btn btn-success btn-sm" onClick={() => handleApprove(a.id)}>Approve</button>
                            <button className="btn btn-outline-danger btn-sm" onClick={() => handleTolak(a.id)}>Tolak</button>
                          </div>
                        ) : (
                          <div className="flex gap-sm">
                            <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(a)}>✏️</button>
                            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(a.id)}>🗑️</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%", 
          background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div className="card" style={{ width: "90%", maxWidth: "550px", background: "white", padding: "24px" }}>
            <div className="flex-between" style={{ borderBottom: "1px solid var(--gray-200)", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3>{editAnggota ? "Edit Data Anggota" : "Tambah Anggota Baru"}</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}>✕</button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input type="text" className="form-input" value={nama} onChange={e => setNama(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">NIM</label>
                  <input type="text" className="form-input" value={nim} onChange={e => setNim(e.target.value)} required disabled={!!editAnggota} style={{ background: editAnggota ? "var(--gray-100)" : "white" }} />
                </div>
              </div>

              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Telepon</label>
                  <input type="tel" className="form-input" value={telepon} onChange={e => setTelepon(e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Alamat</label>
                <textarea className="form-input" rows={2} value={alamat} onChange={e => setAlamat(e.target.value)} style={{ resize: "vertical" }} />
              </div>

              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">{editAnggota ? "Password Baru (Kosongkan jika tak diubah)" : "Password"}</label>
                  <input type="password" className="form-input" value={password} onChange={e => setPassword(e.target.value)} placeholder={editAnggota ? "Sandi baru" : "Sandi default"} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-md" style={{ justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
