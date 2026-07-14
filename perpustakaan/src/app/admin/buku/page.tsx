"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface Kategori {
  id: number;
  namaKategori: string;
}

interface Buku {
  id: number;
  judul: string;
  pengarang: string;
  penerbit: string | null;
  tahunTerbit: number | null;
  isbn: string | null;
  stok: number;
  kategoriId: number | null;
  cover: string | null;
  deskripsi: string | null;
  kategori: Kategori | null;
}

const bookCovers = ['📘', '📗', '📕', '📙', '📓', '📔'];

export default function BukuPage() {
  const [bukuList, setBukuList] = useState<Buku[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [katFilter, setKatFilter] = useState(0);

  // Form / Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [editBuku, setEditBuku] = useState<Buku | null>(null);
  const [judul, setJudul] = useState("");
  const [pengarang, setPengarang] = useState("");
  const [penerbit, setPenerbit] = useState("");
  const [tahunTerbit, setTahunTerbit] = useState("");
  const [isbn, setIsbn] = useState("");
  const [stok, setStok] = useState("");
  const [kategoriId, setKategoriId] = useState("");
  const [cover, setCover] = useState("📘");
  const [deskripsi, setDeskripsi] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [resBuku, resKat] = await Promise.all([
        fetch("/api/buku"),
        fetch("/api/kategori"),
      ]);

      if (!resBuku.ok || !resKat.ok) throw new Error("Gagal mengambil data buku atau kategori");
      const dbBuku = await resBuku.json();
      const dbKat = await resKat.json();
      
      setBukuList(dbBuku);
      setKategoriList(dbKat);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/buku?search=${encodeURIComponent(search)}&kategoriId=${katFilter}`);
      if (res.ok) {
        const data = await res.json();
        setBukuList(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditBuku(null);
    setJudul("");
    setPengarang("");
    setPenerbit("");
    setTahunTerbit("");
    setIsbn("");
    setStok("5");
    setKategoriId(kategoriList[0]?.id.toString() || "");
    setCover("📘");
    setDeskripsi("");
    setModalOpen(true);
  };

  const openEditModal = (buku: Buku) => {
    setEditBuku(buku);
    setJudul(buku.judul);
    setPengarang(buku.pengarang);
    setPenerbit(buku.penerbit || "");
    setTahunTerbit(buku.tahunTerbit?.toString() || "");
    setIsbn(buku.isbn || "");
    setStok(buku.stok.toString());
    setKategoriId(buku.kategoriId?.toString() || "");
    setCover(buku.cover || "📘");
    setDeskripsi(buku.deskripsi || "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul || !pengarang) return;

    setSubmitLoading(true);
    try {
      const isEdit = !!editBuku;
      const url = "/api/buku";
      const method = isEdit ? "PUT" : "POST";
      const body: any = {
        judul,
        pengarang,
        penerbit,
        tahunTerbit: tahunTerbit ? Number(tahunTerbit) : null,
        isbn: isbn || null,
        stok: Number(stok),
        kategoriId: kategoriId ? Number(kategoriId) : null,
        cover,
        deskripsi,
      };

      if (isEdit) {
        body.id = editBuku.id;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menyimpan buku");
      } else {
        alert(`Buku berhasil ${isEdit ? "diperbarui" : "ditambahkan"}!`);
        setModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus buku ini?")) return;

    try {
      const res = await fetch(`/api/buku?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menghapus buku");
      } else {
        alert("Buku berhasil dihapus!");
        fetchData();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    }
  };

  return (
    <>
      <AdminHeader title="Manajemen Buku" />
      <div className="admin-content">
        {error && <div className="alert alert-danger mb-lg">{error}</div>}

        <div className="flex-between mb-lg">
          <div className="flex gap-md" style={{ flex: 1 }}>
            <input 
              className="form-input" 
              placeholder="🔍 Cari buku..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              style={{ maxWidth: 300 }} 
            />
            <select 
              className="form-select" 
              value={katFilter} 
              onChange={e => setKatFilter(Number(e.target.value))} 
              style={{ maxWidth: 200 }}
            >
              <option value={0}>Semua Kategori</option>
              {kategoriList.map(k => <option key={k.id} value={k.id}>{k.namaKategori}</option>)}
            </select>
            <button className="btn btn-outline" onClick={handleSearch}>Filter</button>
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>+ Tambah Buku</button>
        </div>

        <p className="text-sm text-muted mb-md">
          Total: <strong>{bukuList.length}</strong> buku | Tersedia: <strong>{bukuList.reduce((s, b) => s + b.stok, 0)}</strong> unit
        </p>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data buku...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>No</th>
                  <th></th>
                  <th>Judul Buku</th>
                  <th>Pengarang</th>
                  <th>Penerbit</th>
                  <th>Tahun</th>
                  <th>ISBN</th>
                  <th>Kategori</th>
                  <th>Stok</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {bukuList.length === 0 ? (
                  <tr><td colSpan={10} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada data buku</td></tr>
                ) : (
                  bukuList.map((b, i) => (
                    <tr key={b.id}>
                      <td>{i + 1}</td>
                      <td style={{ fontSize: '1.5rem' }}>{b.cover || "📚"}</td>
                      <td><strong>{b.judul}</strong></td>
                      <td>{b.pengarang}</td>
                      <td>{b.penerbit || "-"}</td>
                      <td>{b.tahunTerbit || "-"}</td>
                      <td><span className="text-sm text-muted">{b.isbn || "-"}</span></td>
                      <td>
                        <span className="badge badge-primary">
                          {b.kategori?.namaKategori || "Lainnya"}
                        </span>
                      </td>
                      <td style={{ color: b.stok > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>{b.stok}</td>
                      <td>
                        <div className="flex gap-sm">
                          <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(b)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(b.id)}>🗑️</button>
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
          <div className="card" style={{ width: "90%", maxWidth: "600px", background: "white", padding: "24px", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="flex-between" style={{ borderBottom: "1px solid var(--gray-200)", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3>{editBuku ? "Edit Data Buku" : "Tambah Buku Baru"}</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}>✕</button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">Judul Buku</label>
                  <input type="text" className="form-input" value={judul} onChange={e => setJudul(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Pengarang</label>
                  <input type="text" className="form-input" value={pengarang} onChange={e => setPengarang(e.target.value)} required />
                </div>
              </div>

              <div className="grid grid-2 gap-md">
                <div className="form-group">
                  <label className="form-label">Penerbit</label>
                  <input type="text" className="form-input" value={penerbit} onChange={e => setPenerbit(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tahun Terbit</label>
                  <input type="number" className="form-input" value={tahunTerbit} onChange={e => setTahunTerbit(e.target.value)} placeholder="Contoh: 2022" />
                </div>
              </div>

              <div className="grid grid-3 gap-md">
                <div className="form-group">
                  <label className="form-label">ISBN</label>
                  <input type="text" className="form-input" value={isbn} onChange={e => setIsbn(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Jumlah Stok</label>
                  <input type="number" className="form-input" value={stok} onChange={e => setStok(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Kategori</label>
                  <select className="form-select" value={kategoriId} onChange={e => setKategoriId(e.target.value)}>
                    <option value="">Pilih Kategori</option>
                    {kategoriList.map(k => <option key={k.id} value={k.id}>{k.namaKategori}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Cover (Emoji)</label>
                <div style={{ display: "flex", gap: "12px" }}>
                  {bookCovers.map(c => (
                    <button 
                      key={c}
                      type="button" 
                      onClick={() => setCover(c)}
                      style={{
                        fontSize: "1.8rem", padding: "8px", border: cover === c ? "2px solid var(--primary)" : "2px solid transparent",
                        background: "var(--gray-50)", borderRadius: "var(--radius-md)", cursor: "pointer"
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi Ringkas</label>
                <textarea className="form-input" rows={2} value={deskripsi} onChange={e => setDeskripsi(e.target.value)} style={{ resize: "vertical" }} />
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
