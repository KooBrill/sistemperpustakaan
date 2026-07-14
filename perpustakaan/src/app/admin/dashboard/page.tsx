"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface RecentPinjam {
  id: number;
  anggota: { nama: string; nim: string };
  buku: { judul: string };
  tglPinjam: string;
  sumber: string;
  status: string;
}

interface PendingReservasi {
  id: number;
  anggota: { nama: string; nim: string };
  buku: { judul: string };
  tglAmbil: string;
}

interface DashboardStats {
  totalBuku: number;
  totalAnggota: number;
  pinjamAktif: number;
  dendaPending: number;
  reservasiPending: number;
  recentPinjam: RecentPinjam[];
  pendingReservasi: PendingReservasi[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      if (!res.ok) throw new Error("Gagal mengambil data statistik dashboard");
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleReservasiAction = async (id: number, action: "setujui" | "tolak") => {
    let reason = "";
    if (action === "tolak") {
      reason = prompt("Masukkan alasan penolakan:") || "Ditolak via Dashboard";
    }

    try {
      const res = await fetch("/api/reservasi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, catatanAdmin: reason }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal melakukan aksi");
      } else {
        alert(`Reservasi berhasil di${action === "setujui" ? "setujui" : "tolak"}!`);
        fetchStats();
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

  if (loading) {
    return (
      <>
        <AdminHeader title="Dashboard" />
        <div style={{ textAlign: "center", padding: "100px", color: "var(--gray-500)" }}>Memuat data dashboard...</div>
      </>
    );
  }

  return (
    <>
      <AdminHeader title="Dashboard" />
      <div className="admin-content">
        {error && <div className="alert alert-danger mb-lg">{error}</div>}

        {/* Stats */}
        <div className="grid grid-5" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary)' }}>📚</div>
            <div className="stat-value">{stats?.totalBuku.toLocaleString() || 0}</div>
            <div className="stat-label">Total Buku</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'var(--secondary-50)', color: 'var(--secondary)' }}>👥</div>
            <div className="stat-value">{stats?.totalAnggota || 0}</div>
            <div className="stat-label">Anggota Aktif</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'var(--info-light)', color: 'var(--info)' }}>📋</div>
            <div className="stat-value">{stats?.pinjamAktif || 0}</div>
            <div className="stat-label">Peminjaman Aktif</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}>💰</div>
            <div className="stat-value">{formatCurrency(stats?.dendaPending || 0)}</div>
            <div className="stat-label">Denda Pending</div>
          </div>
          <div className="stat-card" style={{ borderColor: 'var(--accent)' }}>
            <div className="stat-icon" style={{ background: 'var(--accent-50)', color: 'var(--accent)' }}>🌐</div>
            <div className="stat-value">{stats?.reservasiPending || 0}</div>
            <div className="stat-label">Reservasi Pending</div>
          </div>
        </div>

        <div className="grid grid-2">
          {/* Reservasi Pending */}
          <div>
            <h3 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ⚡ Reservasi Pending
              <span className="badge badge-warning">{stats?.pendingReservasi.length || 0}</span>
            </h3>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Anggota</th>
                    <th>Buku</th>
                    <th>Tgl Ambil</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {!stats?.pendingReservasi || stats.pendingReservasi.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada reservasi pending</td></tr>
                  ) : (
                    stats.pendingReservasi.map(r => (
                      <tr key={r.id}>
                        <td><strong>{r.anggota?.nama}</strong><br /><span className="text-sm text-muted">{r.anggota?.nim}</span></td>
                        <td>{r.buku?.judul}</td>
                        <td>{formatDate(r.tglAmbil)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-success btn-sm" onClick={() => handleReservasiAction(r.id, "setujui")}>✓</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleReservasiAction(r.id, "tolak")}>✕</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Peminjaman Terbaru */}
          <div>
            <h3 style={{ marginBottom: 'var(--space-md)' }}>📋 Peminjaman Terbaru</h3>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Anggota</th>
                    <th>Buku</th>
                    <th>Tanggal</th>
                    <th>Sumber</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {!stats?.recentPinjam || stats.recentPinjam.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada peminjaman terbaru</td></tr>
                  ) : (
                    stats.recentPinjam.map(p => (
                      <tr key={p.id}>
                        <td><strong>{p.anggota?.nama}</strong></td>
                        <td>{p.buku?.judul}</td>
                        <td>{formatDate(p.tglPinjam)}</td>
                        <td>
                          <span className={`badge ${p.sumber === 'reservasi' ? 'badge-secondary' : 'badge-gray'}`}>
                            {p.sumber === 'reservasi' ? 'Online' : 'Langsung'}
                          </span>
                        </td>
                        <td><span className={`badge ${getStatusBadgeClass(p.status)}`}>{getStatusLabel(p.status)}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
