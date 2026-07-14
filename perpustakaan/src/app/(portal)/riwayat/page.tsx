"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Buku {
  id: number;
  judul: string;
  cover: string | null;
}

interface Peminjaman {
  id: number;
  anggotaId: number;
  bukuId: number;
  reservasiId: number | null;
  tglPinjam: string;
  tglKembali: string;
  tglDikembalikan: string | null;
  denda: number;
  status: string;
  sumber: string;
  buku: Buku;
}

export default function RiwayatPage() {
  const router = useRouter();
  const [peminjaman, setPeminjaman] = useState<Peminjaman[]>([]);
  const [tab, setTab] = useState("semua");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRiwayat() {
      try {
        const res = await fetch("/api/peminjaman?status=semua");
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/");
            return;
          }
          throw new Error("Gagal mengambil data riwayat peminjaman");
        }
        const data = await res.json();
        setPeminjaman(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchRiwayat();
  }, [router]);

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

  // Filter current tab data client-side
  const sedangDipinjam = peminjaman.filter(p => p.status === 'dipinjam' || p.status === 'terlambat');
  const dikembalikan = peminjaman.filter(p => p.status === 'dikembalikan');
  const terlambat = peminjaman.filter(p => p.status === 'terlambat');
  const current = tab === 'semua' ? peminjaman : tab === 'dipinjam' ? sedangDipinjam : tab === 'dikembalikan' ? dikembalikan : terlambat;
  const totalDenda = peminjaman.filter(p => p.denda > 0 && !p.tglDikembalikan).reduce((s, p) => s + p.denda, 0);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)', padding: '32px 48px' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{ marginBottom: '4px' }}>📖 Riwayat Peminjaman Saya</h2>
        <p className="text-muted mb-lg">Semua histori peminjaman buku kamu</p>

        {error && <div className="alert alert-danger mb-md">{error}</div>}

        <div className="grid grid-4 mb-lg">
          <div className="stat-card">
            <div className="stat-value">{peminjaman.length}</div>
            <div className="stat-label">Total Pinjam</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--info)' }}>{sedangDipinjam.length}</div>
            <div className="stat-label">Sedang Dipinjam</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--success)' }}>{dikembalikan.length}</div>
            <div className="stat-label">Dikembalikan</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--danger)' }}>{formatCurrency(totalDenda)}</div>
            <div className="stat-label">Denda Belum Dibayar</div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'semua' ? 'active' : ''}`} onClick={() => setTab('semua')}>Semua ({peminjaman.length})</button>
          <button className={`tab ${tab === 'dipinjam' ? 'active' : ''}`} onClick={() => setTab('dipinjam')}>Sedang Dipinjam ({sedangDipinjam.length})</button>
          <button className={`tab ${tab === 'dikembalikan' ? 'active' : ''}`} onClick={() => setTab('dikembalikan')}>Dikembalikan ({dikembalikan.length})</button>
          <button className={`tab ${tab === 'terlambat' ? 'active' : ''}`} onClick={() => setTab('terlambat')}>Terlambat ({terlambat.length})</button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data riwayat...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>No</th><th>Buku</th><th>Tgl Pinjam</th><th>Tgl Kembali</th><th>Dikembalikan</th><th>Sumber</th><th>Status</th><th>Denda</th></tr></thead>
              <tbody>
                {current.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: "center", color: "var(--gray-400)" }}>Belum ada data peminjaman</td></tr>
                ) : (
                  current.map((p, i) => (
                    <tr key={p.id}>
                      <td>{i + 1}</td>
                      <td>
                        <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                          <span style={{ fontSize: '1.2rem' }}>{p.buku.cover || "📚"}</span>
                          <strong>{p.buku.judul}</strong>
                        </div>
                      </td>
                      <td>{formatDate(p.tglPinjam)}</td>
                      <td>{formatDate(p.tglKembali)}</td>
                      <td>{p.tglDikembalikan ? formatDate(p.tglDikembalikan) : '-'}</td>
                      <td><span className={`badge ${p.sumber === 'reservasi' ? 'badge-secondary' : 'badge-gray'}`}>{p.sumber === 'reservasi' ? 'Online' : 'Langsung'}</span></td>
                      <td><span className={`badge ${getStatusBadgeClass(p.status)}`}>{getStatusLabel(p.status)}</span></td>
                      <td style={{ color: p.denda > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>{formatCurrency(p.denda)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
