"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface Anggota {
  nama: string;
  nim: string;
}

interface Buku {
  id: number;
  judul: string;
  stok: number;
}

interface Peminjaman {
  id: number;
  anggotaId: number;
  bukuId: number;
  tglPinjam: string;
  tglKembali: string;
  tglDikembalikan: string | null;
  denda: number;
  status: string;
  sumber: string;
  anggota: Anggota;
  buku: Buku;
}

export default function PeminjamanPage() {
  const [peminjamanList, setPeminjamanList] = useState<Peminjaman[]>([]);
  const [bukuList, setBukuList] = useState<Buku[]>([]);
  const [tab, setTab] = useState("aktif");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Modal / Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [nim, setNim] = useState("");
  const [selectedBukuId, setSelectedBukuId] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [resPinjam, resBuku] = await Promise.all([
        fetch("/api/peminjaman?status=semua"),
        fetch("/api/buku"),
      ]);

      if (!resPinjam.ok || !resBuku.ok) throw new Error("Gagal mengambil data");
      const dbPinjam = await resPinjam.json();
      const dbBuku = await resBuku.json();

      setPeminjamanList(dbPinjam);
      setBukuList(dbBuku.filter((b: Buku) => b.stok > 0)); // Only show available books
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReturn = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin memproses pengembalian buku ini?")) return;

    try {
      const res = await fetch("/api/peminjaman/kembali", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, catatan: "Buku dikembalikan" }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal memproses pengembalian");
      } else {
        const returned = data.peminjaman;
        if (returned.denda > 0) {
          alert(`Buku berhasil dikembalikan!\nKeterlambatan terdeteksi. Denda yang harus dibayar: Rp ${returned.denda.toLocaleString('id-ID')}`);
        } else {
          alert("Buku berhasil dikembalikan tepat waktu! Denda: Rp 0");
        }
        fetchData();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    }
  };

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nim || !selectedBukuId) return;

    setSubmitLoading(true);
    try {
      const res = await fetch("/api/peminjaman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nim,
          bukuId: Number(selectedBukuId),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal mencatat peminjaman");
      } else {
        alert("Peminjaman langsung berhasil dicatat!");
        setModalOpen(false);
        setNim("");
        setSelectedBukuId("");
        fetchData();
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setSubmitLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
  };

  const getStatusBadgeClass = (status: string): string => {
    const map: Record<string, string> = {
      dipinjam: "badge-info",
      dikembalikan: "badge-success",
      terlambat: "badge-danger",
    };
    return map[status] || "badge-gray";
  };

  const getStatusLabel = (status: string): string => {
    const map: Record<string, string> = {
      dipinjam: "Dipinjam",
      dikembalikan: "Dikembalikan",
      terlambat: "Terlambat",
    };
    return map[status] || status;
  };

  // Filter client-side
  const searchFiltered = peminjamanList.filter(p =>
    p.anggota.nama.toLowerCase().includes(search.toLowerCase()) ||
    p.anggota.nim.toLowerCase().includes(search.toLowerCase()) ||
    p.buku.judul.toLowerCase().includes(search.toLowerCase())
  );

  const aktifList = searchFiltered.filter(p => p.status === 'dipinjam' || p.status === 'terlambat');
  const terlambatList = searchFiltered.filter(p => p.status === 'terlambat');
  const riwayatList = searchFiltered.filter(p => p.status === 'dikembalikan');
  const current = tab === 'aktif' ? aktifList : tab === 'terlambat' ? terlambatList : riwayatList;

  return (
    <>
      <AdminHeader title="Sirkulasi Peminjaman" />
      <div className="admin-content">
        {error && <div className="alert alert-danger mb-lg">{error}</div>}

        <div className="flex-between mb-lg">
          <input 
            className="form-input" 
            placeholder="🔍 Cari nama, NIM, atau judul buku..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 350 }} 
          />
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ Pinjam Buku Baru</button>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'aktif' ? 'active' : ''}`} onClick={() => setTab('aktif')}>Peminjaman Aktif ({aktifList.length})</button>
          <button className={`tab ${tab === 'terlambat' ? 'active' : ''}`} onClick={() => setTab('terlambat')}>Terlambat ({terlambatList.length})</button>
          <button className={`tab ${tab === 'riwayat' ? 'active' : ''}`} onClick={() => setTab('riwayat')}>Riwayat ({riwayatList.length})</button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data peminjaman...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>No</th><th>Anggota</th><th>Buku</th><th>Tgl Pinjam</th><th>Tgl Kembali</th><th>Sumber</th><th>Status</th><th>Denda</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {current.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada data transaksi</td></tr>
                ) : (
                  current.map((p, i) => (
                    <tr key={p.id}>
                      <td>{i + 1}</td>
                      <td><strong>{p.anggota.nama}</strong><br /><span className="text-sm text-muted">{p.anggota.nim}</span></td>
                      <td>{p.buku.judul}</td>
                      <td>{formatDate(p.tglPinjam)}</td>
                      <td>{formatDate(p.tglKembali)}</td>
                      <td>
                        <span className={`badge ${p.sumber === 'reservasi' ? 'badge-secondary' : 'badge-gray'}`}>
                          {p.sumber === 'reservasi' ? 'Online' : 'Langsung'}
                        </span>
                      </td>
                      <td><span className={`badge ${getStatusBadgeClass(p.status)}`}>{getStatusLabel(p.status)}</span></td>
                      <td style={{ color: p.denda > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>{formatCurrency(p.denda)}</td>
                      <td>
                        {(p.status === 'dipinjam' || p.status === 'terlambat') && (
                          <button className="btn btn-success btn-sm" onClick={() => handleReturn(p.id)}>Kembalikan</button>
                        )}
                        {p.status === 'dikembalikan' && <span className="text-sm text-muted">{p.tglDikembalikan ? formatDate(p.tglDikembalikan) : "Selesai"}</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Borrow Modal */}
      {modalOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%", 
          background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div className="card" style={{ width: "90%", maxWidth: "450px", background: "white", padding: "24px" }}>
            <div className="flex-between" style={{ borderBottom: "1px solid var(--gray-200)", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3>Catat Peminjaman Baru</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}>✕</button>
            </div>
            
            <form onSubmit={handleBorrow} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="form-group">
                <label className="form-label">NIM Anggota</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Masukkan NIM anggota" 
                  value={nim}
                  onChange={e => setNim(e.target.value)}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pilih Buku</label>
                <select 
                  className="form-select" 
                  value={selectedBukuId} 
                  onChange={e => setSelectedBukuId(e.target.value)}
                  required
                >
                  <option value="">Pilih Buku yang Tersedia</option>
                  {bukuList.map(b => (
                    <option key={b.id} value={b.id}>{b.judul} (Stok: {b.stok})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-md" style={{ justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? "Memproses..." : "Catat Peminjaman"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
