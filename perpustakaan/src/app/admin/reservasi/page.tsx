"use client";
import AdminHeader from "@/components/admin/Header";
import { useState, useEffect } from "react";

interface Anggota {
  nama: string;
  nim: string;
}

interface Buku {
  judul: string;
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
  anggota: Anggota;
  buku: Buku;
}

export default function ReservasiPage() {
  const [reservasiList, setReservasiList] = useState<Reservasi[]>([]);
  const [tab, setTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchReservasi = async () => {
    try {
      const res = await fetch("/api/reservasi?status=semua");
      if (!res.ok) throw new Error("Gagal mengambil data reservasi");
      const data = await res.json();
      setReservasiList(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservasi();
  }, []);

  const handleAction = async (id: number, action: "setujui" | "tolak" | "siapkan" | "proses_ambil") => {
    let reason = "";
    if (action === "tolak") {
      reason = prompt("Masukkan alasan penolakan:") || "Ditolak oleh petugas";
    }

    try {
      const res = await fetch("/api/reservasi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, catatanAdmin: reason }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal memproses aksi");
      } else {
        alert(`Aksi ${action} berhasil diproses!`);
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
      ditolak: "Ditolak/Batal",
    };
    return map[status] || status;
  };

  // Filter client-side
  const searchFiltered = reservasiList.filter(r =>
    r.anggota.nama.toLowerCase().includes(search.toLowerCase()) ||
    r.anggota.nim.toLowerCase().includes(search.toLowerCase()) ||
    r.buku.judul.toLowerCase().includes(search.toLowerCase())
  );

  const filtered = tab === 'semua' ? searchFiltered : searchFiltered.filter(r => r.status === tab);

  const counts = {
    semua: reservasiList.length,
    pending: reservasiList.filter(r => r.status === 'pending').length,
    disetujui: reservasiList.filter(r => r.status === 'disetujui').length,
    siap_diambil: reservasiList.filter(r => r.status === 'siap_diambil').length,
    expired: reservasiList.filter(r => r.status === 'expired').length,
  };

  return (
    <>
      <AdminHeader title="Reservasi Online" />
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
        </div>

        <div className="tabs">
          {[
            { key: 'semua', label: `Semua (${counts.semua})` },
            { key: 'pending', label: `Pending (${counts.pending})` },
            { key: 'disetujui', label: `Disetujui (${counts.disetujui})` },
            { key: 'siap_diambil', label: `Siap Ambil (${counts.siap_diambil})` },
            { key: 'expired', label: `Expired (${counts.expired})` },
          ].map(t => (
            <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--gray-500)" }}>Memuat data reservasi...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>No</th><th>Anggota</th><th>Buku</th><th>Tgl Booking</th><th>Rencana Ambil</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--gray-400)" }}>Tidak ada data reservasi</td></tr>
                ) : (
                  filtered.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td><strong>{r.anggota.nama}</strong><br /><span className="text-sm text-muted">{r.anggota.nim}</span></td>
                      <td>{r.buku.judul}</td>
                      <td>{formatDate(r.tglReservasi)}</td>
                      <td>{formatDate(r.tglAmbil)}</td>
                      <td><span className={`badge ${getStatusBadgeClass(r.status)}`}>{getStatusLabel(r.status)}</span></td>
                      <td>
                        {r.status === 'pending' && (
                          <div className="flex gap-sm">
                            <button className="btn btn-success btn-sm" onClick={() => handleAction(r.id, "setujui")}>Setujui</button>
                            <button className="btn btn-outline-danger btn-sm" onClick={() => handleAction(r.id, "tolak")}>Tolak</button>
                          </div>
                        )}
                        {r.status === 'disetujui' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleAction(r.id, "siapkan")}>Siapkan Buku</button>
                        )}
                        {r.status === 'siap_diambil' && (
                          <button className="btn btn-primary btn-sm" onClick={() => handleAction(r.id, "proses_ambil")}>Proses Ambil</button>
                        )}
                        {(r.status === 'diambil' || r.status === 'expired' || r.status === 'ditolak') && (
                          <span className="text-sm text-muted">-</span>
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
    </>
  );
}
