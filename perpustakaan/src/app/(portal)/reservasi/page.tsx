"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Buku {
  id: number;
  judul: string;
  cover: string | null;
}

interface Reservasi {
  id: number;
  anggotaId: number;
  bukuId: number;
  tglReservasi: string;
  tglAmbil: string;
  tglExpired: string;
  status: string;
  catatanAnggota: string | null;
  catatanAdmin: string | null;
  buku: Buku;
}

export default function ReservasiSayaPage() {
  const router = useRouter();
  const [reservasi, setReservasi] = useState<Reservasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReservasi = async () => {
    try {
      const res = await fetch("/api/reservasi");
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/");
          return;
        }
        throw new Error("Gagal mengambil data reservasi");
      }
      const data = await res.json();
      setReservasi(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservasi();
  }, []);

  const handleCancel = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin membatalkan reservasi ini?")) return;

    try {
      const res = await fetch("/api/reservasi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "batal" }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal membatalkan reservasi");
      } else {
        alert("Reservasi berhasil dibatalkan!");
        fetchReservasi();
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
      pending: "badge-warning",
      disetujui: "badge-primary",
      siap_diambil: "badge-success",
      diambil: "badge-success",
      expired: "badge-danger",
      ditolak: "badge-gray",
    };
    return map[status] || "badge-gray";
  };

  const getStatusLabel = (status: string): string => {
    const map: Record<string, string> = {
      pending: "Pending",
      disetujui: "Disetujui",
      siap_diambil: "Siap Ambil",
      diambil: "Diambil",
      expired: "Expired",
      ditolak: "Dibatalkan/Ditolak",
    };
    return map[status] || status;
  };

  const aktif = reservasi.filter(r => r.status === 'pending' || r.status === 'disetujui' || r.status === 'siap_diambil').length;
  const siapAmbil = reservasi.filter(r => r.status === 'siap_diambil').length;
  const expiredCount = reservasi.filter(r => r.status === 'expired').length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)', padding: '32px 48px' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{ marginBottom: '4px' }}>📋 Reservasi Saya</h2>
        <p className="text-muted mb-lg">Kelola booking buku kamu</p>

        {error && <div className="alert alert-danger mb-md">{error}</div>}

        <div className="grid grid-3 mb-lg">
          <div className="stat-card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <div className="stat-value">{aktif}</div>
            <div className="stat-label">Aktif</div>
          </div>
          <div className="stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
            <div className="stat-value">{siapAmbil}</div>
            <div className="stat-label">Siap Ambil</div>
          </div>
          <div className="stat-card" style={{ borderLeft: '4px solid var(--danger)' }}>
            <div className="stat-value">{expiredCount}</div>
            <div className="stat-label">Expired</div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data reservasi...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>No</th><th>Buku</th><th>Tgl Booking</th><th>Tgl Ambil</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {reservasi.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--gray-400)" }}>Belum ada data reservasi</td></tr>
                ) : (
                  reservasi.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>
                        <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                          <span style={{ fontSize: '1.3rem' }}>{r.buku.cover || "📚"}</span>
                          <strong>{r.buku.judul}</strong>
                        </div>
                      </td>
                      <td>{formatDate(r.tglReservasi)}</td>
                      <td>{formatDate(r.tglAmbil)}</td>
                      <td><span className={`badge ${getStatusBadgeClass(r.status)}`}>{getStatusLabel(r.status)}</span></td>
                      <td>
                        {r.status === 'pending' && (
                          <button className="btn btn-outline-danger btn-sm" onClick={() => handleCancel(r.id)}>Batalkan</button>
                        )}
                        {r.status === 'siap_diambil' && <span className="text-sm" style={{ color: 'var(--success)', fontWeight: 600 }}>Silakan ambil di perpustakaan</span>}
                        {(r.status === 'diambil' || r.status === 'expired' || r.status === 'ditolak') && <span className="text-sm text-muted">-</span>}
                        {r.status === 'disetujui' && <span className="text-sm text-muted">Sedang dipersiapkan</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="alert alert-info mt-lg">
          📌 Buku yang sudah berstatus <strong>Siap Ambil</strong> harus diambil dalam <strong>2 hari kerja</strong> (sebelum tanggal expired), atau reservasi akan otomatis expired dan stok dikembalikan.
        </div>
      </div>
    </div>
  );
}
