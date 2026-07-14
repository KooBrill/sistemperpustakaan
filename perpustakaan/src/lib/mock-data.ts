// ===== MOCK DATA — Sistem Perpustakaan =====

export interface Kategori {
  id: number;
  nama: string;
  deskripsi: string;
}

export interface Buku {
  id: number;
  judul: string;
  pengarang: string;
  penerbit: string;
  tahun: number;
  isbn: string;
  stok: number;
  kategoriId: number;
  cover: string;
  deskripsi: string;
}

export interface Anggota {
  id: number;
  nama: string;
  nim: string;
  email: string;
  telepon: string;
  alamat: string;
  status: 'aktif' | 'nonaktif' | 'pending';
  foto: string;
  createdAt: string;
}

export interface Reservasi {
  id: number;
  anggotaId: number;
  bukuId: number;
  tglReservasi: string;
  tglAmbil: string;
  tglExpired: string;
  status: 'pending' | 'disetujui' | 'siap_diambil' | 'diambil' | 'expired' | 'ditolak';
  catatanAnggota: string;
  catatanAdmin: string;
}

export interface Peminjaman {
  id: number;
  anggotaId: number;
  bukuId: number;
  reservasiId: number | null;
  tglPinjam: string;
  tglKembali: string;
  tglDikembalikan: string | null;
  denda: number;
  status: 'dipinjam' | 'dikembalikan' | 'terlambat';
  sumber: 'langsung' | 'reservasi';
}

export interface Notifikasi {
  id: number;
  anggotaId: number;
  judul: string;
  pesan: string;
  tipe: 'reservasi' | 'peminjaman' | 'denda' | 'info';
  isRead: boolean;
  createdAt: string;
}

// ===== DATA =====
export const kategoriList: Kategori[] = [
  { id: 1, nama: 'Teknologi', deskripsi: 'Buku-buku tentang teknologi informasi dan komputer' },
  { id: 2, nama: 'Sains', deskripsi: 'Buku-buku sains dan ilmu pengetahuan alam' },
  { id: 3, nama: 'Matematika', deskripsi: 'Buku-buku matematika dan statistika' },
  { id: 4, nama: 'Bahasa', deskripsi: 'Buku-buku bahasa dan sastra' },
  { id: 5, nama: 'Manajemen', deskripsi: 'Buku-buku manajemen dan bisnis' },
];

const bookCovers = ['📘', '📗', '📕', '📙', '📓', '📔'];

export const bukuList: Buku[] = [
  { id: 1, judul: 'Algoritma & Pemrograman', pengarang: 'Rinaldi Munir', penerbit: 'Informatika', tahun: 2021, isbn: '978-602-1514-01-1', stok: 5, kategoriId: 1, cover: bookCovers[0], deskripsi: 'Buku dasar algoritma dan pemrograman menggunakan bahasa C dan C++.' },
  { id: 2, judul: 'Jaringan Komputer', pengarang: 'Andrew S. Tanenbaum', penerbit: 'Pearson', tahun: 2020, isbn: '978-013-3594-69-7', stok: 3, kategoriId: 1, cover: bookCovers[1], deskripsi: 'Referensi lengkap tentang jaringan komputer modern.' },
  { id: 3, judul: 'Basis Data Lanjut', pengarang: 'Fathansyah', penerbit: 'Informatika', tahun: 2022, isbn: '978-602-1514-05-9', stok: 0, kategoriId: 1, cover: bookCovers[2], deskripsi: 'Konsep lanjutan basis data relasional dan NoSQL.' },
  { id: 4, judul: 'Fisika Dasar', pengarang: 'Halliday & Resnick', penerbit: 'Erlangga', tahun: 2019, isbn: '978-979-099-55-1', stok: 7, kategoriId: 2, cover: bookCovers[3], deskripsi: 'Buku teks fisika dasar untuk mahasiswa sains dan teknik.' },
  { id: 5, judul: 'Kalkulus II', pengarang: 'Purcell & Varberg', penerbit: 'Erlangga', tahun: 2018, isbn: '978-979-099-42-1', stok: 4, kategoriId: 3, cover: bookCovers[4], deskripsi: 'Kalkulus integral, deret, dan persamaan diferensial.' },
  { id: 6, judul: 'Sistem Operasi', pengarang: 'Abraham Silberschatz', penerbit: 'Wiley', tahun: 2021, isbn: '978-111-9800-36-6', stok: 2, kategoriId: 1, cover: bookCovers[5], deskripsi: 'Konsep sistem operasi modern: proses, memori, dan file system.' },
  { id: 7, judul: 'Pemrograman Web', pengarang: 'Budi Raharjo', penerbit: 'Informatika', tahun: 2023, isbn: '978-602-1514-12-7', stok: 6, kategoriId: 1, cover: bookCovers[0], deskripsi: 'Pengembangan web fullstack dengan HTML, CSS, JS, PHP, dan MySQL.' },
  { id: 8, judul: 'Statistika Terapan', pengarang: 'Sugiarto', penerbit: 'Andi Publisher', tahun: 2020, isbn: '978-979-294-81-3', stok: 3, kategoriId: 3, cover: bookCovers[1], deskripsi: 'Metode statistika untuk penelitian dan analisis data.' },
  { id: 9, judul: 'Bahasa Inggris Akademik', pengarang: 'Kathleen Bailey', penerbit: 'Cambridge', tahun: 2021, isbn: '978-110-7630-25-4', stok: 8, kategoriId: 4, cover: bookCovers[2], deskripsi: 'English for academic purposes.' },
  { id: 10, judul: 'Manajemen Proyek IT', pengarang: 'Kathy Schwalbe', penerbit: 'Cengage', tahun: 2022, isbn: '978-035-7012-43-5', stok: 1, kategoriId: 5, cover: bookCovers[3], deskripsi: 'Manajemen proyek teknologi informasi.' },
  { id: 11, judul: 'Kecerdasan Buatan', pengarang: 'Stuart Russell', penerbit: 'Pearson', tahun: 2023, isbn: '978-013-4610-99-3', stok: 4, kategoriId: 1, cover: bookCovers[4], deskripsi: 'Pendekatan modern artificial intelligence.' },
  { id: 12, judul: 'Kimia Dasar', pengarang: 'Raymond Chang', penerbit: 'Erlangga', tahun: 2019, isbn: '978-979-099-48-3', stok: 5, kategoriId: 2, cover: bookCovers[5], deskripsi: 'Konsep dasar kimia umum untuk universitas.' },
];

export const anggotaList: Anggota[] = [
  { id: 1, nama: 'Ahmad Fauzi', nim: '2021001', email: 'ahmad@mail.com', telepon: '081234567890', alamat: 'Jl. Merdeka No. 10, Bandung', status: 'aktif', foto: '', createdAt: '2024-08-15' },
  { id: 2, nama: 'Budi Santoso', nim: '2021002', email: 'budi@mail.com', telepon: '081234567891', alamat: 'Jl. Sudirman No. 20, Jakarta', status: 'aktif', foto: '', createdAt: '2024-08-16' },
  { id: 3, nama: 'Citra Dewi', nim: '2021003', email: 'citra@mail.com', telepon: '081234567892', alamat: 'Jl. Asia Afrika No. 5, Bandung', status: 'aktif', foto: '', createdAt: '2024-09-01' },
  { id: 4, nama: 'Dina Safitri', nim: '2022001', email: 'dina@mail.com', telepon: '081234567893', alamat: 'Jl. Pahlawan No. 15, Surabaya', status: 'aktif', foto: '', createdAt: '2024-09-10' },
  { id: 5, nama: 'Eko Prasetyo', nim: '2022002', email: 'eko@mail.com', telepon: '081234567894', alamat: 'Jl. Gatot Subroto No. 8, Semarang', status: 'aktif', foto: '', createdAt: '2024-10-05' },
  { id: 6, nama: 'Fitria Rahma', nim: '2023001', email: 'fitria@mail.com', telepon: '081234567895', alamat: 'Jl. Diponegoro No. 12, Yogyakarta', status: 'pending', foto: '', createdAt: '2026-07-01' },
  { id: 7, nama: 'Gilang Ramadhan', nim: '2023002', email: 'gilang@mail.com', telepon: '081234567896', alamat: 'Jl. Imam Bonjol No. 3, Bandung', status: 'pending', foto: '', createdAt: '2026-07-03' },
  { id: 8, nama: 'Hana Putri', nim: '2023003', email: 'hana@mail.com', telepon: '081234567897', alamat: 'Jl. Cihampelas No. 45, Bandung', status: 'pending', foto: '', createdAt: '2026-07-05' },
];

export const reservasiList: Reservasi[] = [
  { id: 1, anggotaId: 4, bukuId: 1, tglReservasi: '2026-07-07', tglAmbil: '2026-07-09', tglExpired: '2026-07-11', status: 'pending', catatanAnggota: 'Untuk tugas akhir', catatanAdmin: '' },
  { id: 2, anggotaId: 5, bukuId: 2, tglReservasi: '2026-07-06', tglAmbil: '2026-07-08', tglExpired: '2026-07-10', status: 'pending', catatanAnggota: '', catatanAdmin: '' },
  { id: 3, anggotaId: 4, bukuId: 7, tglReservasi: '2026-07-05', tglAmbil: '2026-07-07', tglExpired: '2026-07-09', status: 'siap_diambil', catatanAnggota: 'Butuh untuk praktikum', catatanAdmin: 'Sudah disiapkan di rak pickup' },
  { id: 4, anggotaId: 1, bukuId: 4, tglReservasi: '2026-07-01', tglAmbil: '2026-07-03', tglExpired: '2026-07-05', status: 'diambil', catatanAnggota: '', catatanAdmin: '' },
  { id: 5, anggotaId: 3, bukuId: 5, tglReservasi: '2026-06-28', tglAmbil: '2026-06-30', tglExpired: '2026-07-02', status: 'expired', catatanAnggota: '', catatanAdmin: 'Tidak diambil dalam batas waktu' },
  { id: 6, anggotaId: 2, bukuId: 11, tglReservasi: '2026-07-07', tglAmbil: '2026-07-09', tglExpired: '2026-07-11', status: 'pending', catatanAnggota: 'Referensi skripsi', catatanAdmin: '' },
  { id: 7, anggotaId: 1, bukuId: 6, tglReservasi: '2026-07-06', tglAmbil: '2026-07-08', tglExpired: '2026-07-10', status: 'disetujui', catatanAnggota: '', catatanAdmin: 'Disiapkan' },
];

export const peminjamanList: Peminjaman[] = [
  { id: 1, anggotaId: 1, bukuId: 4, reservasiId: 4, tglPinjam: '2026-07-03', tglKembali: '2026-07-10', tglDikembalikan: null, denda: 0, status: 'dipinjam', sumber: 'reservasi' },
  { id: 2, anggotaId: 2, bukuId: 8, reservasiId: null, tglPinjam: '2026-07-02', tglKembali: '2026-07-09', tglDikembalikan: null, denda: 0, status: 'dipinjam', sumber: 'langsung' },
  { id: 3, anggotaId: 3, bukuId: 9, reservasiId: null, tglPinjam: '2026-06-25', tglKembali: '2026-07-02', tglDikembalikan: null, denda: 6000, status: 'terlambat', sumber: 'langsung' },
  { id: 4, anggotaId: 5, bukuId: 12, reservasiId: null, tglPinjam: '2026-07-05', tglKembali: '2026-07-12', tglDikembalikan: null, denda: 0, status: 'dipinjam', sumber: 'langsung' },
  { id: 5, anggotaId: 4, bukuId: 10, reservasiId: null, tglPinjam: '2026-06-28', tglKembali: '2026-07-05', tglDikembalikan: '2026-07-05', denda: 0, status: 'dikembalikan', sumber: 'reservasi' },
  { id: 6, anggotaId: 1, bukuId: 7, reservasiId: null, tglPinjam: '2026-06-20', tglKembali: '2026-06-27', tglDikembalikan: '2026-06-30', denda: 3000, status: 'dikembalikan', sumber: 'langsung' },
];

export const notifikasiList: Notifikasi[] = [
  { id: 1, anggotaId: 4, judul: 'Reservasi Dikonfirmasi', pesan: 'Buku "Pemrograman Web" sudah siap diambil di perpustakaan.', tipe: 'reservasi', isRead: false, createdAt: '2026-07-05' },
  { id: 2, anggotaId: 4, judul: 'Reservasi Pending', pesan: 'Reservasi buku "Algoritma & Pemrograman" sedang diproses.', tipe: 'reservasi', isRead: false, createdAt: '2026-07-07' },
  { id: 3, anggotaId: 1, judul: 'Pengingat Pengembalian', pesan: 'Buku "Fisika Dasar" harus dikembalikan pada 10 Juli 2026.', tipe: 'peminjaman', isRead: true, createdAt: '2026-07-08' },
];

// ===== HELPER FUNCTIONS =====
export function getAnggotaById(id: number) {
  return anggotaList.find(a => a.id === id);
}

export function getBukuById(id: number) {
  return bukuList.find(b => b.id === id);
}

export function getKategoriById(id: number) {
  return kategoriList.find(k => k.id === id);
}

export function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export function getStatusBadgeClass(status: string): string {
  const map: Record<string, string> = {
    'aktif': 'badge-success', 'nonaktif': 'badge-gray', 'pending': 'badge-warning',
    'dipinjam': 'badge-info', 'dikembalikan': 'badge-success', 'terlambat': 'badge-danger',
    'disetujui': 'badge-primary', 'siap_diambil': 'badge-success',
    'diambil': 'badge-success', 'expired': 'badge-danger', 'ditolak': 'badge-gray',
  };
  return map[status] || 'badge-gray';
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    'aktif': 'Aktif', 'nonaktif': 'Nonaktif', 'pending': 'Pending',
    'dipinjam': 'Dipinjam', 'dikembalikan': 'Dikembalikan', 'terlambat': 'Terlambat',
    'disetujui': 'Disetujui', 'siap_diambil': 'Siap Ambil',
    'diambil': 'Diambil', 'expired': 'Expired', 'ditolak': 'Ditolak',
  };
  return map[status] || status;
}
