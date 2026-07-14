import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count().catch(() => 0);
  if (userCount > 0) {
    console.log('Database already has data. Skipping seed.');
    return;
  }
  console.log('Clearing database...');
  await prisma.notifikasi.deleteMany({});
  await prisma.peminjaman.deleteMany({});
  await prisma.reservasi.deleteMany({});
  await prisma.buku.deleteMany({});
  await prisma.kategori.deleteMany({});
  await prisma.anggota.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding Users (Admin & Petugas)...');
  const admin = await prisma.user.create({
    data: {
      id: 1,
      username: 'admin',
      password: 'admin123', // password polos untuk kemudahan tugas akhir
      nama: 'Admin Utama',
      role: 'admin',
    },
  });

  const petugas = await prisma.user.create({
    data: {
      id: 2,
      username: 'petugas',
      password: 'petugas123',
      nama: 'Budi Petugas',
      role: 'petugas',
    },
  });

  console.log('Seeding Kategori...');
  const kategoriData = [
    { id: 1, namaKategori: 'Teknologi', deskripsi: 'Buku-buku tentang teknologi informasi dan komputer' },
    { id: 2, namaKategori: 'Sains', deskripsi: 'Buku-buku sains dan ilmu pengetahuan alam' },
    { id: 3, namaKategori: 'Matematika', deskripsi: 'Buku-buku matematika dan statistika' },
    { id: 4, namaKategori: 'Bahasa', deskripsi: 'Buku-buku bahasa dan sastra' },
    { id: 5, namaKategori: 'Manajemen', deskripsi: 'Buku-buku manajemen dan bisnis' },
  ];

  for (const k of kategoriData) {
    await prisma.kategori.create({ data: k });
  }

  console.log('Seeding Buku...');
  const bukuData = [
    { id: 1, judul: 'Algoritma & Pemrograman', pengarang: 'Rinaldi Munir', penerbit: 'Informatika', tahunTerbit: 2021, isbn: '978-602-1514-01-1', stok: 5, kategoriId: 1, cover: '📘', deskripsi: 'Buku dasar algoritma dan pemrograman menggunakan bahasa C dan C++.' },
    { id: 2, judul: 'Jaringan Komputer', pengarang: 'Andrew S. Tanenbaum', penerbit: 'Pearson', tahunTerbit: 2020, isbn: '978-013-3594-69-7', stok: 3, kategoriId: 1, cover: '📗', deskripsi: 'Referensi lengkap tentang jaringan komputer modern.' },
    { id: 3, judul: 'Basis Data Lanjut', pengarang: 'Fathansyah', penerbit: 'Informatika', tahunTerbit: 2022, isbn: '978-602-1514-05-9', stok: 0, kategoriId: 1, cover: '📕', deskripsi: 'Konsep lanjutan basis data relasional dan NoSQL.' },
    { id: 4, judul: 'Fisika Dasar', pengarang: 'Halliday & Resnick', penerbit: 'Erlangga', tahunTerbit: 2019, isbn: '978-979-099-55-1', stok: 7, kategoriId: 2, cover: '📙', deskripsi: 'Buku teks fisika dasar untuk mahasiswa sains dan teknik.' },
    { id: 5, judul: 'Kalkulus II', pengarang: 'Purcell & Varberg', penerbit: 'Erlangga', tahunTerbit: 2018, isbn: '978-979-099-42-1', stok: 4, kategoriId: 3, cover: '📓', deskripsi: 'Kalkulus integral, deret, dan persamaan diferensial.' },
    { id: 6, judul: 'Sistem Operasi', pengarang: 'Abraham Silberschatz', penerbit: 'Wiley', tahunTerbit: 2021, isbn: '978-111-9800-36-6', stok: 2, kategoriId: 1, cover: '📔', deskripsi: 'Konsep sistem operasi modern: proses, memori, dan file system.' },
    { id: 7, judul: 'Pemrograman Web', pengarang: 'Budi Raharjo', penerbit: 'Informatika', tahunTerbit: 2023, isbn: '978-602-1514-12-7', stok: 6, kategoriId: 1, cover: '📘', deskripsi: 'Pengembangan web fullstack dengan HTML, CSS, JS, PHP, dan MySQL.' },
    { id: 8, judul: 'Statistika Terapan', pengarang: 'Sugiarto', penerbit: 'Andi Publisher', tahunTerbit: 2020, isbn: '978-979-294-81-3', stok: 3, kategoriId: 3, cover: '📗', deskripsi: 'Metode statistika untuk penelitian dan analisis data.' },
    { id: 9, judul: 'Bahasa Inggris Akademik', pengarang: 'Kathleen Bailey', penerbit: 'Cambridge', tahunTerbit: 2021, isbn: '978-110-7630-25-4', stok: 8, kategoriId: 4, cover: '📕', deskripsi: 'English for academic purposes.' },
    { id: 10, judul: 'Manajemen Proyek IT', pengarang: 'Kathy Schwalbe', penerbit: 'Cengage', tahunTerbit: 2022, isbn: '978-035-7012-43-5', stok: 1, kategoriId: 5, cover: '📙', deskripsi: 'Manajemen proyek teknologi informasi.' },
    { id: 11, judul: 'Kecerdasan Buatan', pengarang: 'Stuart Russell', penerbit: 'Pearson', tahunTerbit: 2023, isbn: '978-013-4610-99-3', stok: 4, kategoriId: 1, cover: '📓', deskripsi: 'Pendekatan modern artificial intelligence.' },
    { id: 12, judul: 'Kimia Dasar', pengarang: 'Raymond Chang', penerbit: 'Erlangga', tahunTerbit: 2019, isbn: '978-979-099-48-3', stok: 5, kategoriId: 2, cover: '📔', deskripsi: 'Konsep dasar kimia umum untuk universitas.' },
  ];

  for (const b of bukuData) {
    await prisma.buku.create({ data: b });
  }

  console.log('Seeding Anggota...');
  const anggotaData = [
    { id: 1, nama: 'Ahmad Fauzi', nim: '2021001', email: 'ahmad@mail.com', telepon: '081234567890', alamat: 'Jl. Merdeka No. 10, Bandung', status: 'aktif', foto: '', createdAt: new Date('2024-08-15') },
    { id: 2, nama: 'Budi Santoso', nim: '2021002', email: 'budi@mail.com', telepon: '081234567891', alamat: 'Jl. Sudirman No. 20, Jakarta', status: 'aktif', foto: '', createdAt: new Date('2024-08-16') },
    { id: 3, nama: 'Citra Dewi', nim: '2021003', email: 'citra@mail.com', telepon: '081234567892', alamat: 'Jl. Asia Afrika No. 5, Bandung', status: 'aktif', foto: '', createdAt: new Date('2024-09-01') },
    { id: 4, nama: 'Dina Safitri', nim: '2022001', email: 'dina@mail.com', telepon: '081234567893', alamat: 'Jl. Pahlawan No. 15, Surabaya', status: 'aktif', foto: '', createdAt: new Date('2024-09-10') },
    { id: 5, nama: 'Eko Prasetyo', nim: '2022002', email: 'eko@mail.com', telepon: '081234567894', alamat: 'Jl. Gatot Subroto No. 8, Semarang', status: 'aktif', foto: '', createdAt: new Date('2024-10-05') },
    { id: 6, nama: 'Fitria Rahma', nim: '2023001', email: 'fitria@mail.com', telepon: '081234567895', alamat: 'Jl. Diponegoro No. 12, Yogyakarta', status: 'pending', foto: '', createdAt: new Date('2026-07-01') },
    { id: 7, nama: 'Gilang Ramadhan', nim: '2023002', email: 'gilang@mail.com', telepon: '081234567896', alamat: 'Jl. Imam Bonjol No. 3, Bandung', status: 'pending', foto: '', createdAt: new Date('2026-07-03') },
    { id: 8, nama: 'Hana Putri', nim: '2023003', email: 'hana@mail.com', telepon: '081234567897', alamat: 'Jl. Cihampelas No. 45, Bandung', status: 'pending', foto: '', createdAt: new Date('2026-07-05') },
  ];

  for (const a of anggotaData) {
    await prisma.anggota.create({
      data: {
        ...a,
        password: 'password', // default password untuk semua anggota
      },
    });
  }

  console.log('Seeding Reservasi...');
  const reservasiData = [
    { id: 1, anggotaId: 4, bukuId: 1, tglReservasi: new Date('2026-07-07'), tglAmbil: new Date('2026-07-09'), tglExpired: new Date('2026-07-11'), status: 'pending', catatanAnggota: 'Untuk tugas akhir', catatanAdmin: '' },
    { id: 2, anggotaId: 5, bukuId: 2, tglReservasi: new Date('2026-07-06'), tglAmbil: new Date('2026-07-08'), tglExpired: new Date('2026-07-10'), status: 'pending', catatanAnggota: '', catatanAdmin: '' },
    { id: 3, anggotaId: 4, bukuId: 7, tglReservasi: new Date('2026-07-05'), tglAmbil: new Date('2026-07-07'), tglExpired: new Date('2026-07-09'), status: 'siap_diambil', catatanAnggota: 'Butuh untuk praktikum', catatanAdmin: 'Sudah disiapkan di rak pickup' },
    { id: 4, anggotaId: 1, bukuId: 4, tglReservasi: new Date('2026-07-01'), tglAmbil: new Date('2026-07-03'), tglExpired: new Date('2026-07-05'), status: 'diambil', catatanAnggota: '', catatanAdmin: '' },
    { id: 5, anggotaId: 3, bukuId: 5, tglReservasi: new Date('2026-06-28'), tglAmbil: new Date('2026-06-30'), tglExpired: new Date('2026-07-02'), status: 'expired', catatanAnggota: '', catatanAdmin: 'Tidak diambil dalam batas waktu' },
    { id: 6, anggotaId: 2, bukuId: 11, tglReservasi: new Date('2026-07-07'), tglAmbil: new Date('2026-07-09'), tglExpired: new Date('2026-07-11'), status: 'pending', catatanAnggota: 'Referensi skripsi', catatanAdmin: '' },
    { id: 7, anggotaId: 1, bukuId: 6, tglReservasi: new Date('2026-07-06'), tglAmbil: new Date('2026-07-08'), tglExpired: new Date('2026-07-10'), status: 'disetujui', catatanAnggota: '', catatanAdmin: 'Disiapkan' },
  ];

  for (const r of reservasiData) {
    await prisma.reservasi.create({ data: r });
  }

  console.log('Seeding Peminjaman...');
  const peminjamanData = [
    { id: 1, anggotaId: 1, bukuId: 4, reservasiId: 4, tglPinjam: new Date('2026-07-03'), tglKembali: new Date('2026-07-10'), tglDikembalikan: null, denda: 0, status: 'dipinjam', sumber: 'reservasi', userId: 1 },
    { id: 2, anggotaId: 2, bukuId: 8, reservasiId: null, tglPinjam: new Date('2026-07-02'), tglKembali: new Date('2026-07-09'), tglDikembalikan: null, denda: 0, status: 'dipinjam', sumber: 'langsung', userId: 1 },
    { id: 3, anggotaId: 3, bukuId: 9, reservasiId: null, tglPinjam: new Date('2026-06-25'), tglKembali: new Date('2026-07-02'), tglDikembalikan: null, denda: 6000, status: 'terlambat', sumber: 'langsung', userId: 1 },
    { id: 4, anggotaId: 5, bukuId: 12, reservasiId: null, tglPinjam: new Date('2026-07-05'), tglKembali: new Date('2026-07-12'), tglDikembalikan: null, denda: 0, status: 'dipinjam', sumber: 'langsung', userId: 1 },
    { id: 5, anggotaId: 4, bukuId: 10, reservasiId: null, tglPinjam: new Date('2026-06-28'), tglKembali: new Date('2026-07-05'), tglDikembalikan: new Date('2026-07-05'), denda: 0, status: 'dikembalikan', sumber: 'reservasi', userId: 1 },
    { id: 6, anggotaId: 1, bukuId: 7, reservasiId: null, tglPinjam: new Date('2026-06-20'), tglKembali: new Date('2026-06-27'), tglDikembalikan: new Date('2026-06-30'), denda: 3000, status: 'dikembalikan', sumber: 'langsung', userId: 1 },
  ];

  for (const p of peminjamanData) {
    await prisma.peminjaman.create({ data: p });
  }

  console.log('Seeding Notifikasi...');
  const notifikasiData = [
    { id: 1, anggotaId: 4, judul: 'Reservasi Dikonfirmasi', pesan: 'Buku "Pemrograman Web" sudah siap diambil di perpustakaan.', tipe: 'reservasi', isRead: false, createdAt: new Date('2026-07-05') },
    { id: 2, anggotaId: 4, judul: 'Reservasi Pending', pesan: 'Reservasi buku "Algoritma & Pemrograman" sedang diproses.', tipe: 'reservasi', isRead: false, createdAt: new Date('2026-07-07') },
    { id: 3, anggotaId: 1, judul: 'Pengingat Pengembalian', pesan: 'Buku "Fisika Dasar" harus dikembalikan pada 10 Juli 2026.', tipe: 'peminjaman', isRead: true, createdAt: new Date('2026-07-08') },
  ];

  for (const n of notifikasiData) {
    await prisma.notifikasi.create({ data: n });
  }

  console.log('Seeding complete successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
