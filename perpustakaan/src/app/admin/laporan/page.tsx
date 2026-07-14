"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface TopBook {
  id: number;
  judul: string;
  count: number;
}

interface TopMember {
  id: number;
  nama: string;
  nim: string;
  count: number;
}

interface LaporanStats {
  totalPinjamBulan: number;
  totalKembali: number;
  totalDenda: number;
  onlineCount: number;
  langsungCount: number;
  topBooks: TopBook[];
  topMembers: TopMember[];
}

export default function LaporanPage() {
  const [stats, setStats] = useState<LaporanStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Date filter states
  const [startDate, setStartDate] = useState("2026-06-01");
  const [endDate, setEndDate] = useState("2026-07-31");

  const fetchLaporan = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/laporan/stats?start=${startDate}&end=${endDate}`);
      if (!res.ok) throw new Error("Gagal mengambil data laporan");
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLaporan();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
  };

  const onlinePct = stats && (stats.onlineCount + stats.langsungCount) > 0
    ? Math.round((stats.onlineCount / (stats.onlineCount + stats.langsungCount)) * 100)
    : 0;

  return (
    <>
      <AdminHeader title="Laporan & Analisis" />
      <div className="admin-content">
        {error && <div className="alert alert-danger mb-lg">{error}</div>}

        <div className="flex-between mb-lg">
          <div className="flex gap-md">
            <div className="form-group">
              <label className="form-label text-sm">Dari</label>
              <input 
                type="date" 
                className="form-input" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label className="form-label text-sm">Sampai</label>
              <input 
                type="date" 
                className="form-input" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)} 
              />
            </div>
            <button className="btn btn-primary" onClick={fetchLaporan} style={{ alignSelf: 'flex-end' }}>Terapkan</button>
          </div>
          <div className="flex gap-sm">
            <button className="btn btn-outline" onClick={() => window.print()}>📄 Cetak Laporan</button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data laporan...</div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-3 mb-lg">
              <div className="stat-card">
                <div className="stat-label">Peminjaman Periode Ini</div>
                <div className="stat-value" style={{ color: 'var(--primary)' }}>{stats?.totalPinjamBulan || 0}</div>
                <div style={{ height: 40, background: 'linear-gradient(90deg, var(--primary-50), var(--primary-100))', borderRadius: 'var(--radius-sm)', marginTop: 8 }}></div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Pengembalian Periode Ini</div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>{stats?.totalKembali || 0}</div>
                <div style={{ height: 40, background: 'linear-gradient(90deg, var(--success-light), #C8E6C9)', borderRadius: 'var(--radius-sm)', marginTop: 8 }}></div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Denda Terkumpul</div>
                <div className="stat-value" style={{ color: 'var(--accent)' }}>{formatCurrency(stats?.totalDenda || 0)}</div>
                <div style={{ height: 40, background: 'linear-gradient(90deg, var(--accent-50), #FFE082)', borderRadius: 'var(--radius-sm)', marginTop: 8 }}></div>
              </div>
            </div>

            {/* Charts area */}
            <div className="card mb-lg" style={{ background: "white" }}>
              <div className="card-body">
                <h3 style={{ marginBottom: 'var(--space-md)' }}>📊 Tren Kunjungan & Sirkulasi Bulanan</h3>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 200, padding: '16px 0' }}>
                  {[
                    { month: 'Feb', val: 45 }, { month: 'Mar', val: 62 }, { month: 'Apr', val: 58 },
                    { month: 'Mei', val: 71 }, { month: 'Jun', val: 89 }, { month: 'Jul', val: stats?.totalPinjamBulan || 0 }
                  ].map(d => (
                    <div key={d.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-700)' }}>{d.val}</span>
                      <div style={{
                        width: '100%', maxWidth: 60, height: `${(d.val / Math.max(128, d.val)) * 160}px`,
                        background: `linear-gradient(180deg, var(--primary-light), var(--primary))`,
                        borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                        transition: 'height 0.5s ease'
                      }}></div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{d.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-2 mb-lg">
              {/* Top Books */}
              <div className="card" style={{ background: "white" }}>
                <div className="card-body">
                  <h4 style={{ marginBottom: 'var(--space-md)' }}>📚 Buku Paling Banyak Dipinjam</h4>
                  {!stats?.topBooks || stats.topBooks.length === 0 ? (
                    <div style={{ padding: "16px", color: "var(--gray-400)", textAlign: "center" }}>Belum ada data sirkulasi buku</div>
                  ) : (
                    stats.topBooks.map((item, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <span style={{ width: 24, fontWeight: 700, color: 'var(--gray-400)', fontSize: '0.85rem' }}>#{i + 1}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.judul}</div>
                          <div style={{ height: 6, background: 'var(--gray-100)', borderRadius: 'var(--radius-full)', marginTop: 4 }}>
                            <div style={{ height: '100%', width: `${(item.count / (stats.topBooks[0]?.count || 1)) * 100}%`, background: 'var(--primary)', borderRadius: 'var(--radius-full)' }}></div>
                          </div>
                        </div>
                        <span className="badge badge-primary">{item.count}x</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Online vs Langsung */}
              <div className="card" style={{ background: "white" }}>
                <div className="card-body">
                  <h4 style={{ marginBottom: 'var(--space-md)' }}>🌐 Reservasi Online vs Langsung</h4>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, padding: '20px 0' }}>
                    <div style={{ width: 140, height: 140, borderRadius: '50%', background: `conic-gradient(var(--secondary) 0% ${onlinePct}%, var(--gray-300) ${onlinePct}% 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.3rem', color: 'var(--gray-800)' }}>{onlinePct}%</div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                        <div style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--secondary)' }}></div>
                        <span style={{ fontSize: '0.875rem' }}>Online ({stats?.onlineCount || 0})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--gray-300)' }}></div>
                        <span style={{ fontSize: '0.875rem' }}>Langsung ({stats?.langsungCount || 0})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Members */}
            <div className="card" style={{ background: "white" }}>
              <div className="card-body">
                <h4 style={{ marginBottom: 'var(--space-md)' }}>🏆 Anggota Paling Aktif</h4>
                <div className="table-container" style={{ border: 'none' }}>
                  <table className="table">
                    <thead><tr><th>#</th><th>Nama</th><th>NIM</th><th>Total Pinjam</th></tr></thead>
                    <tbody>
                      {!stats?.topMembers || stats.topMembers.length === 0 ? (
                        <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--gray-400)" }}>Belum ada aktivitas anggota</td></tr>
                      ) : (
                        stats.topMembers.map((item, i) => (
                          <tr key={i}>
                            <td style={{ fontWeight: 700, color: i === 0 ? 'var(--accent)' : 'var(--gray-500)' }}>{i + 1}</td>
                            <td><strong>{item.nama}</strong></td>
                            <td>{item.nim}</td>
                            <td><span className="badge badge-primary">{item.count} buku</span></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
