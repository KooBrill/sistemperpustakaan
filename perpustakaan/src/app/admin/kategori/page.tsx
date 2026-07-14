"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface Kategori {
  id: number;
  namaKategori: string;
  deskripsi: string | null;
}

export default function KategoriPage() {
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Modal / Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editKategori, setEditKategori] = useState<Kategori | null>(null);
  const [namaKategori, setNamaKategori] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchKategori = async () => {
    try {
      const res = await fetch("/api/kategori");
      if (!res.ok) throw new Error("Gagal mengambil data kategori");
      const data = await res.json();
      setKategoriList(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKategori();
  }, []);

  const openAddModal = () => {
    setEditKategori(null);
    setNamaKategori("");
    setDeskripsi("");
    setModalOpen(true);
  };

  const openEditModal = (kategori: Kategori) => {
    setEditKategori(kategori);
    setNamaKategori(kategori.namaKategori);
    setDeskripsi(kategori.deskripsi || "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKategori) return;

    setSubmitLoading(true);
    try {
      const isEdit = !!editKategori;
      const url = "/api/kategori";
      const method = isEdit ? "PUT" : "POST";
      const body: any = { namaKategori, deskripsi };
      if (isEdit) {
        body.id = editKategori.id;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menyimpan kategori");
      } else {
        alert(`Kategori berhasil ${isEdit ? "diperbarui" : "ditambahkan"}!`);
        setModalOpen(false);
        fetchKategori();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus kategori ini?")) return;

    try {
      const res = await fetch(`/api/kategori?id=${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menghapus kategori");
      } else {
        alert("Kategori berhasil dihapus!");
        fetchKategori();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    }
  };

  const filtered = kategoriList.filter(k => 
    k.namaKategori.toLowerCase().includes(search.toLowerCase()) || 
    (k.deskripsi && k.deskripsi.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <AdminHeader title="Manajemen Kategori Buku" />
      <div className="admin-content">
        {error && <div className="alert alert-danger mb-lg">{error}</div>}

        <div className="flex-between mb-lg">
          <input 
            className="form-input" 
            placeholder="🔍 Cari kategori..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 300 }} 
          />
          <button className="btn btn-primary" onClick={openAddModal}>+ Tambah Kategori</button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data kategori...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: "60px" }}>No</th>
                  <th>Nama Kategori</th>
                  <th>Deskripsi</th>
                  <th style={{ width: "120px" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada data kategori</td></tr>
                ) : (
                  filtered.map((k, i) => (
                    <tr key={k.id}>
                      <td>{i + 1}</td>
                      <td><strong>{k.namaKategori}</strong></td>
                      <td>{k.deskripsi || "-"}</td>
                      <td>
                        <div className="flex gap-sm">
                          <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(k)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(k.id)}>🗑️</button>
                        </div>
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
          <div className="card" style={{ width: "90%", maxWidth: "450px", background: "white", padding: "24px" }}>
            <div className="flex-between" style={{ borderBottom: "1px solid var(--gray-200)", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3>{editKategori ? "Edit Kategori Buku" : "Tambah Kategori Buku"}</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}>✕</button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="form-group">
                <label className="form-label">Nama Kategori</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Contoh: Teknologi, Novel, Sains" 
                  value={namaKategori}
                  onChange={e => setNamaKategori(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea 
                  className="form-input" 
                  rows={3} 
                  value={deskripsi}
                  onChange={e => setDeskripsi(e.target.value)}
                  placeholder="Deskripsi singkat mengenai kategori..."
                  style={{ resize: "vertical" }}
                />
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
