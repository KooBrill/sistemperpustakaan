"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Kategori {
  id: number;
  namaKategori: string;
  deskripsi: string | null;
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

export default function KatalogPage() {
  const router = useRouter();
  
  // Data states
  const [bukuList, setBukuList] = useState<Buku[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [search, setSearch] = useState("");
  const [katFilter, setKatFilter] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);

  // Booking modal states
  const [selectedBuku, setSelectedBuku] = useState<Buku | null>(null);
  const [tglAmbil, setTglAmbil] = useState("");
  const [catatan, setCatatan] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  // Min/Max date limits
  const [minDateStr, setMinDateStr] = useState("");
  const [maxDateStr, setMaxDateStr] = useState("");

  useEffect(() => {
    // Set date bounds (H+1 to H+3)
    const minD = new Date();
    minD.setDate(minD.getDate() + 1);
    setMinDateStr(minD.toISOString().split("T")[0]);

    const maxD = new Date();
    maxD.setDate(maxD.getDate() + 3);
    setMaxDateStr(maxD.toISOString().split("T")[0]);

    // Check session
    async function checkSession() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.session.role === "anggota") {
          setIsMember(true);
        }
      }
    }

    // Fetch data
    async function fetchData() {
      try {
        const [resBuku, resKat] = await Promise.all([
          fetch("/api/buku"),
          fetch("/api/kategori"),
        ]);
        if (resBuku.ok && resKat.ok) {
          const dbBuku = await resBuku.json();
          const dbKat = await resKat.json();
          setBukuList(dbBuku);
          setKategoriList(dbKat);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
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

  const openBookingModal = (buku: Buku) => {
    if (!isMember) {
      alert("Anda harus login sebagai anggota untuk melakukan booking online.");
      router.push("/");
      return;
    }
    setSelectedBuku(buku);
    setBookingError("");
    setBookingSuccess("");
    setCatatan("");
    // Default to H+1
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 1);
    setTglAmbil(defaultDate.toISOString().split("T")[0]);
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuku) return;

    setBookingError("");
    setBookingSuccess("");
    setBookingLoading(true);

    try {
      const res = await fetch("/api/reservasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bukuId: selectedBuku.id,
          tglAmbil,
          catatanAnggota: catatan,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Gagal melakukan booking");
      } else {
        setBookingSuccess("Booking berhasil dikirim! Silakan periksa status di halaman Reservasi Saya.");
        // Refresh book list to update stock
        const resBuku = await fetch("/api/buku");
        if (resBuku.ok) {
          const dbBuku = await resBuku.json();
          setBukuList(dbBuku);
        }
        // Auto close modal
        setTimeout(() => {
          setSelectedBuku(null);
          router.push("/reservasi");
        }, 2000);
      }
    } catch (err) {
      setBookingError("Terjadi kesalahan jaringan");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      {/* Search */}
      <div style={{ background: 'white', padding: '24px 48px', borderBottom: '1px solid var(--gray-200)' }}>
        <div className="flex gap-md" style={{ maxWidth: 800, margin: '0 auto' }}>
          <input 
            className="form-input" 
            placeholder="🔍 Cari judul, pengarang, atau ISBN..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            style={{ flex: 1 }} 
          />
          <select 
            className="form-select" 
            value={katFilter} 
            onChange={e => setKatFilter(Number(e.target.value))} 
            style={{ width: 180 }}
          >
            <option value={0}>Semua Kategori</option>
            {kategoriList.map(k => <option key={k.id} value={k.id}>{k.namaKategori}</option>)}
          </select>
          <button className="btn btn-primary" onClick={handleSearch}>Cari</button>
        </div>
      </div>

      {/* Results */}
      <div style={{ padding: '32px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <div className="flex-between mb-lg">
          <h2>Katalog Buku</h2>
          <span className="text-sm text-muted">{bukuList.length} buku ditemukan</span>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "48px", color: "var(--gray-500)" }}>Memuat katalog buku...</div>
        ) : (
          <div className="grid grid-3">
            {bukuList.map(b => (
              <div key={b.id} className="book-card">
                <div className="book-cover" style={{
                  background: b.stok > 0
                    ? `linear-gradient(135deg, var(--primary-50), var(--primary-100))`
                    : `linear-gradient(135deg, var(--gray-100), var(--gray-200))`
                }}>
                  <span>{b.cover || "📚"}</span>
                </div>
                <div className="book-info">
                  <span className="badge badge-primary" style={{ alignSelf: 'flex-start' }}>{b.kategori?.namaKategori || "Lainnya"}</span>
                  <div className="book-title">{b.judul}</div>
                  <div className="book-author">{b.pengarang}</div>
                  <div className="book-meta">
                    <span style={{
                      fontSize: '0.8rem', fontWeight: 700,
                      color: b.stok > 0 ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {b.stok > 0 ? `✅ Stok: ${b.stok}` : '❌ Stok: 0'}
                    </span>
                  </div>
                  {b.stok > 0 ? (
                    <button className="btn btn-primary btn-sm" onClick={() => openBookingModal(b)} style={{ width: '100%', marginTop: '8px' }}>📦 Booking</button>
                  ) : (
                    <button className="btn btn-outline btn-sm" disabled style={{ width: '100%', marginTop: '8px' }}>Stok Habis</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedBuku && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%", 
          background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div className="card" style={{ width: "90%", maxWidth: "500px", background: "white", padding: "24px" }}>
            <div className="flex-between" style={{ borderBottom: "1px solid var(--gray-200)", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3>Booking Buku Online</h3>
              <button onClick={() => setSelectedBuku(null)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}>✕</button>
            </div>
            
            <form onSubmit={handleBooking} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {bookingError && <div className="alert alert-danger">{bookingError}</div>}
              {bookingSuccess && <div className="alert alert-success">{bookingSuccess}</div>}
              
              <div style={{ display: "flex", gap: "12px", alignItems: "center", background: "var(--gray-50)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <span style={{ fontSize: "2rem" }}>{selectedBuku.cover || "📚"}</span>
                <div>
                  <strong>{selectedBuku.judul}</strong>
                  <div className="text-sm text-muted">{selectedBuku.pengarang}</div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Rencana Tanggal Pengambilan (H+1 s/d H+3)</label>
                <input 
                  type="date" 
                  className="form-input" 
                  min={minDateStr}
                  max={maxDateStr}
                  value={tglAmbil}
                  onChange={e => setTglAmbil(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Catatan Tambahan (Opsional)</label>
                <textarea 
                  className="form-input" 
                  rows={2} 
                  value={catatan}
                  onChange={e => setCatatan(e.target.value)}
                  placeholder="Catatan untuk petugas..."
                  style={{ resize: "vertical" }}
                />
              </div>

              <div className="flex gap-md" style={{ justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn btn-outline" onClick={() => setSelectedBuku(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={bookingLoading}>
                  {bookingLoading ? "Memproses..." : "Konfirmasi Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
