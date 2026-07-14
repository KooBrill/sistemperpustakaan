# 📚 Sistem Informasi Perpustakaan

> Dokumen Spesifikasi & Perancangan Sistem  
> **Tugas Akhir Semester 6**

---

## 1. Pendahuluan

### 1.1 Latar Belakang
Perpustakaan merupakan salah satu sumber informasi penting dalam dunia pendidikan. Pengelolaan perpustakaan secara manual (pencatatan buku, peminjaman, pengembalian) seringkali menimbulkan masalah seperti data yang tidak akurat, proses yang lambat, dan sulitnya pelacakan buku. Selain itu, di era digital saat ini, anggota perpustakaan mengharapkan kemudahan akses layanan secara online tanpa harus datang langsung untuk sekadar mengecek ketersediaan atau mengantri peminjaman buku.

Oleh karena itu, diperlukan sebuah **Sistem Informasi Perpustakaan** berbasis web yang tidak hanya mengelola aktivitas perpustakaan secara digital bagi admin/petugas, tetapi juga menyediakan **portal anggota online** di mana anggota dapat **mendaftar, mencari buku, melakukan booking/reservasi buku secara online**, dan kemudian **tinggal mengambil buku** yang sudah disiapkan di perpustakaan.

### 1.2 Tujuan Sistem
1. Mempermudah pengelolaan data buku (CRUD)
2. Mengotomatisasi proses peminjaman dan pengembalian buku
3. Mengelola data anggota perpustakaan
4. Menyediakan fitur pencarian buku yang cepat dan akurat
5. Menghasilkan laporan statistik perpustakaan
6. Menghitung denda keterlambatan pengembalian secara otomatis
7. **Menyediakan portal online bagi anggota** untuk reservasi/booking buku
8. **Mempercepat proses pengambilan buku** — anggota booking online, tinggal ambil di perpustakaan

### 1.3 Ruang Lingkup
Sistem ini mencakup **dua sisi** utama:

**🔧 Sisi Admin/Petugas (Back-Office):**
- Manajemen data buku dan kategori
- Manajemen data anggota
- Transaksi peminjaman & pengembalian
- Konfirmasi & proses reservasi online
- Perhitungan denda otomatis
- Dashboard & laporan
- Autentikasi pengguna (Admin & Petugas)

**🌐 Sisi Anggota (Portal Online):**
- Registrasi & login anggota
- Katalog buku online (browse & search)
- Reservasi/booking buku secara online
- Riwayat peminjaman & status reservasi
- Notifikasi status (booking diterima, siap diambil, jatuh tempo)
- Profil anggota

---

## 2. Analisis Kebutuhan

### 2.1 Kebutuhan Fungsional

#### Fitur Admin/Petugas

| No | Fitur | Deskripsi | Prioritas |
|----|-------|-----------|-----------|
| F1 | Login Admin/Petugas | Admin dan petugas dapat login ke sistem back-office | 🔴 Tinggi |
| F2 | Manajemen Buku | CRUD data buku (judul, pengarang, penerbit, tahun, ISBN, stok) | 🔴 Tinggi |
| F3 | Manajemen Kategori | CRUD kategori buku (fiksi, non-fiksi, referensi, dll.) | 🟡 Sedang |
| F4 | Manajemen Anggota | CRUD data anggota + approve registrasi online | 🔴 Tinggi |
| F5 | Peminjaman Buku | Mencatat transaksi peminjaman (langsung atau dari reservasi) | 🔴 Tinggi |
| F6 | Pengembalian Buku | Mencatat pengembalian dan menghitung denda jika terlambat | 🔴 Tinggi |
| F7 | Kelola Reservasi | Melihat, menyetujui, menolak, atau memproses reservasi online | 🔴 Tinggi |
| F8 | Pencarian Buku | Pencarian berdasarkan judul, pengarang, kategori, ISBN | 🟡 Sedang |
| F9 | Dashboard | Statistik ringkasan + daftar reservasi pending | 🟡 Sedang |
| F10 | Laporan | Generate laporan peminjaman, pengembalian, denda, dan reservasi | 🟢 Rendah |
| F11 | Manajemen User | Admin dapat mengelola akun petugas | 🟢 Rendah |

#### Fitur Anggota (Portal Online)

| No | Fitur | Deskripsi | Prioritas |
|----|-------|-----------|-----------|
| F12 | Registrasi Online | Anggota dapat mendaftar akun secara online | 🔴 Tinggi |
| F13 | Login Anggota | Anggota login ke portal menggunakan NIM & password | 🔴 Tinggi |
| F14 | Katalog Buku | Browse & search buku dengan info ketersediaan stok real-time | 🔴 Tinggi |
| F15 | Reservasi/Booking Buku | Anggota dapat booking buku online, tinggal ambil di perpustakaan | 🔴 Tinggi |
| F16 | Riwayat Peminjaman | Melihat riwayat pinjam, status, dan denda | 🟡 Sedang |
| F17 | Status Reservasi | Melihat status booking (pending, disetujui, siap ambil, expired) | 🔴 Tinggi |
| F18 | Profil Anggota | Edit profil (alamat, telepon, email, password) | 🟡 Sedang |
| F19 | Notifikasi | Notifikasi status reservasi dan pengingat jatuh tempo | 🟢 Rendah |

### 2.2 Kebutuhan Non-Fungsional

| No | Aspek | Deskripsi |
|----|-------|-----------|
| NF1 | Keamanan | Password di-hash (bcrypt), session management, role-based access (admin/petugas/anggota) |
| NF2 | Performa | Halaman harus dimuat dalam < 3 detik |
| NF3 | Responsif | Tampilan responsif di desktop dan mobile (anggota bisa booking via HP) |
| NF4 | Usability | Antarmuka intuitif — portal anggota harus mudah digunakan tanpa pelatihan |
| NF5 | Reliabilitas | Sistem tersedia 99% selama jam operasional |
| NF6 | Real-time | Stok buku terupdate secara real-time saat ada reservasi/peminjaman |

---

## 3. Perancangan Sistem

### 3.1 Use Case Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                     SISTEM PERPUSTAKAAN                          │
│                                                                  │
│  ╔══════════════════════════════════════════════════════════╗    │
│  ║              BACK-OFFICE (Admin/Petugas)                 ║    │
│  ╠══════════════════════════════════════════════════════════╣    │
│  ║                                                          ║    │
│  ║  ┌──────────┐    ┌──────────────────────┐               ║    │
│  ║  │  Login   │    │  Manajemen Buku      │               ║    │
│  ║  └──────────┘    │  - Tambah / Edit     │               ║    │
│  ║                  │  - Hapus / Lihat     │               ║    │
│  ║                  └──────────────────────┘               ║    │
│  ║                                                          ║    │
│  ║  ┌──────────────────────┐  ┌─────────────────────────┐  ║    │
│  ║  │  Manajemen Anggota   │  │  Kelola Reservasi Online│  ║    │
│  ║  │  - CRUD Anggota      │  │  - Lihat Reservasi      │  ║    │
│  ║  │  - Approve Daftar    │  │  - Setujui / Tolak      │  ║    │
│  ║  └──────────────────────┘  │  - Proses Pengambilan   │  ║    │
│  ║                            └─────────────────────────┘  ║    │
│  ║  ┌──────────────────────┐  ┌────────────────────┐       ║    │
│  ║  │  Peminjaman          │  │  Pengembalian      │       ║    │
│  ║  │  - Catat Pinjam      │  │  - Catat Kembali   │       ║    │
│  ║  │  - Dari Reservasi    │  │  - Hitung Denda    │       ║    │
│  ║  │  - Lihat Riwayat     │  └────────────────────┘       ║    │
│  ║  └──────────────────────┘                               ║    │
│  ║  ┌──────────────────────┐                               ║    │
│  ║  │  Laporan & Dashboard │                               ║    │
│  ║  └──────────────────────┘                               ║    │
│  ╚══════════════════════════════════════════════════════════╝    │
│                                                                  │
│  ╔══════════════════════════════════════════════════════════╗    │
│  ║              PORTAL ANGGOTA (Online)                     ║    │
│  ╠══════════════════════════════════════════════════════════╣    │
│  ║                                                          ║    │
│  ║  ┌──────────────┐  ┌──────────────────────┐             ║    │
│  ║  │  Registrasi  │  │  Katalog Buku        │             ║    │
│  ║  │  & Login     │  │  - Browse & Search   │             ║    │
│  ║  └──────────────┘  │  - Cek Ketersediaan  │             ║    │
│  ║                    └──────────────────────┘             ║    │
│  ║  ┌──────────────────────┐  ┌────────────────────────┐   ║    │
│  ║  │  Reservasi Buku      │  │  Riwayat & Status      │   ║    │
│  ║  │  - Booking Online    │  │  - Status Reservasi    │   ║    │
│  ║  │  - Pilih Tgl Ambil   │  │  - Riwayat Pinjam     │   ║    │
│  ║  └──────────────────────┘  │  - Info Denda          │   ║    │
│  ║                            └────────────────────────┘   ║    │
│  ║  ┌──────────────┐                                       ║    │
│  ║  │  Profil      │                                       ║    │
│  ║  └──────────────┘                                       ║    │
│  ╚══════════════════════════════════════════════════════════╝    │
└──────────────────────────────────────────────────────────────────┘

Aktor:
  👤 Admin    → Akses penuh ke seluruh fitur back-office
  👤 Petugas  → Peminjaman, pengembalian, kelola reservasi, pencarian
  👤 Anggota  → Portal online: registrasi, katalog, booking, riwayat
```

### 3.2 Arsitektur Sistem

```
┌─────────────┐     ┌─────────────────┐     ┌──────────────┐
│   Browser   │────▶│   Web Server    │────▶│   Database   │
│  (Frontend) │◀────│   (Backend)     │◀────│   (MySQL)    │
└─────────────┘     └─────────────────┘     └──────────────┘
     HTML/CSS            PHP/Node.js           MySQL/MariaDB
     JavaScript          REST API
```

### 3.3 Tech Stack (Rekomendasi)

| Layer | Teknologi | Keterangan |
|-------|-----------|------------|
| Frontend | HTML, CSS, JavaScript | Antarmuka pengguna |
| CSS Framework | Bootstrap 5 | Responsive design |
| Backend | PHP (Native/Laravel) | Logika bisnis |
| Database | MySQL | Penyimpanan data |
| Server | Apache (XAMPP) | Web server lokal |
| Version Control | Git | Manajemen kode |

---

## 4. Perancangan Database

### 4.1 Entity Relationship Diagram (ERD)

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│    users     │       │   peminjaman     │       │    buku      │
├──────────────┤       ├──────────────────┤       ├──────────────┤
│ *id          │       │ *id              │       │ *id          │
│  username    │       │  anggota_id (FK) │───┐   │  judul       │
│  password    │       │  buku_id (FK)    │──▶│   │  pengarang   │
│  nama        │       │  reservasi_id(FK)│   │   │  penerbit    │
│  role        │       │  tgl_pinjam      │   │   │  tahun       │
│  created_at  │       │  tgl_kembali     │   │   │  isbn        │
└──────────────┘       │  tgl_dikembalikan│   │   │  stok        │
                       │  denda           │   │   │  kategori_id │
                       │  status          │   │   │  cover       │
                       │  sumber          │   │   │  deskripsi   │
                       └──────────────────┘   │   └──────┬───────┘
                              │               │          │
                              │               │   ┌──────▼───────┐
                       ┌──────▼───────┐       │   │   kategori   │
                       │   anggota    │       │   ├──────────────┤
                       ├──────────────┤       │   │ *id          │
                       │ *id          │◀──────┘   │  nama_kategori│
                       │  nama        │           │  deskripsi   │
                       │  nim         │           └──────────────┘
                       │  password    │
                       │  alamat      │
                       │  telepon     │
                       │  email       │
                       │  foto        │
                       │  status      │
                       │  created_at  │
                       └──────┬───────┘
                              │
                       ┌──────▼───────────┐
                       │   reservasi      │
                       ├──────────────────┤
                       │ *id              │
                       │  anggota_id (FK) │
                       │  buku_id (FK)    │
                       │  tgl_reservasi   │
                       │  tgl_ambil       │
                       │  tgl_expired     │
                       │  status          │
                       │  catatan         │
                       │  created_at      │
                       └──────────────────┘

  Keterangan:
  - sumber pada peminjaman: 'langsung' atau 'reservasi'
  - status reservasi: 'pending', 'disetujui', 'siap_diambil',
                      'diambil', 'expired', 'ditolak'
```

### 4.2 Struktur Tabel

#### Tabel `users` (Admin & Petugas)
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    role ENUM('admin', 'petugas') DEFAULT 'petugas',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Tabel `kategori`
```sql
CREATE TABLE kategori (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nama_kategori VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabel `buku`
```sql
CREATE TABLE buku (
    id INT PRIMARY KEY AUTO_INCREMENT,
    judul VARCHAR(255) NOT NULL,
    pengarang VARCHAR(150) NOT NULL,
    penerbit VARCHAR(150),
    tahun_terbit YEAR,
    isbn VARCHAR(20) UNIQUE,
    stok INT DEFAULT 0,
    kategori_id INT,
    cover VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE SET NULL
);
```

#### Tabel `anggota` (Bisa Login ke Portal Online)
```sql
CREATE TABLE anggota (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    nim VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,       -- untuk login portal online
    alamat TEXT,
    telepon VARCHAR(15),
    email VARCHAR(100) UNIQUE,
    foto VARCHAR(255),                    -- foto profil
    status ENUM('aktif', 'nonaktif', 'pending') DEFAULT 'pending',
    -- pending = baru daftar online, menunggu approve admin
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Tabel `reservasi` (Booking Online) 🆕
```sql
CREATE TABLE reservasi (
    id INT PRIMARY KEY AUTO_INCREMENT,
    anggota_id INT NOT NULL,
    buku_id INT NOT NULL,
    tgl_reservasi DATETIME DEFAULT CURRENT_TIMESTAMP,
    tgl_ambil DATE NOT NULL,              -- tanggal rencana pengambilan
    tgl_expired DATE NOT NULL,            -- batas waktu ambil (tgl_ambil + 2 hari)
    status ENUM('pending', 'disetujui', 'siap_diambil', 'diambil', 'expired', 'ditolak') DEFAULT 'pending',
    catatan_anggota TEXT,                 -- catatan dari anggota
    catatan_admin TEXT,                   -- catatan/alasan dari admin
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (anggota_id) REFERENCES anggota(id) ON DELETE RESTRICT,
    FOREIGN KEY (buku_id) REFERENCES buku(id) ON DELETE RESTRICT
);
```

#### Tabel `peminjaman`
```sql
CREATE TABLE peminjaman (
    id INT PRIMARY KEY AUTO_INCREMENT,
    anggota_id INT NOT NULL,
    buku_id INT NOT NULL,
    user_id INT NOT NULL,                 -- petugas yang memproses
    reservasi_id INT,                     -- NULL jika pinjam langsung, FK jika dari reservasi
    tgl_pinjam DATE NOT NULL,
    tgl_kembali DATE NOT NULL,
    tgl_dikembalikan DATE,
    denda DECIMAL(10,2) DEFAULT 0,
    status ENUM('dipinjam', 'dikembalikan', 'terlambat') DEFAULT 'dipinjam',
    sumber ENUM('langsung', 'reservasi') DEFAULT 'langsung',
    catatan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (anggota_id) REFERENCES anggota(id) ON DELETE RESTRICT,
    FOREIGN KEY (buku_id) REFERENCES buku(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (reservasi_id) REFERENCES reservasi(id) ON DELETE SET NULL
);
```

#### Tabel `notifikasi` 🆕
```sql
CREATE TABLE notifikasi (
    id INT PRIMARY KEY AUTO_INCREMENT,
    anggota_id INT NOT NULL,
    judul VARCHAR(255) NOT NULL,
    pesan TEXT NOT NULL,
    tipe ENUM('reservasi', 'peminjaman', 'denda', 'info') DEFAULT 'info',
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (anggota_id) REFERENCES anggota(id) ON DELETE CASCADE
);
```

---

## 5. Perancangan Antarmuka (Wireframe)

### 5.1 Halaman Login Admin/Petugas

```
┌─────────────────────────────────────────────┐
│           📚 SISTEM PERPUSTAKAAN            │
│              Back-Office Login               │
│                                             │
│         ┌───────────────────────┐           │
│         │      LOGIN ADMIN     │           │
│         │                       │           │
│         │  Username:            │           │
│         │  ┌─────────────────┐  │           │
│         │  │                 │  │           │
│         │  └─────────────────┘  │           │
│         │                       │           │
│         │  Password:            │           │
│         │  ┌─────────────────┐  │           │
│         │  │                 │  │           │
│         │  └─────────────────┘  │           │
│         │                       │           │
│         │  ┌─────────────────┐  │           │
│         │  │    MASUK        │  │           │
│         │  └─────────────────┘  │           │
│         └───────────────────────┘           │
└─────────────────────────────────────────────┘
```

### 5.2 Halaman Dashboard Admin (+ Reservasi Pending)

```
┌──────────────────────────────────────────────────────────────┐
│  📚 Perpustakaan    │  Dashboard  │  👤 Admin  │ Logout      │
├──────────┬───────────────────────────────────────────────────┤
│          │                                                   │
│ MENU     │   DASHBOARD                                       │
│          │                                                   │
│ Dashboard│   ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌────┐│
│ Buku     │   │ 1250 │  │  340 │  │   45 │  │  12  │  │ 8  ││
│ Kategori │   │ Buku │  │Aggota│  │Pinjam│  │Denda │  │Rsv ││
│ Anggota  │   └──────┘  └──────┘  └──────┘  └──────┘  └────┘│
│ Pinjam   │                                                   │
│ Kembali  │   ⚡ RESERVASI PENDING (perlu diproses)           │
│ Reservasi│   ┌──────────────────────────────────────────┐   │
│ Laporan  │   │ No │ Anggota │ Buku     │ Tgl Ambil│ Aksi│   │
│          │   │ 1  │ Dina    │ Algoritma│ 08/07    │ ✓ ✗│   │
│          │   │ 2  │ Eko     │ Jaringan │ 08/07    │ ✓ ✗│   │
│          │   └──────────────────────────────────────────┘   │
│          │                                                   │
│          │   PEMINJAMAN TERBARU                              │
│          │   ┌──────────────────────────────────────────┐   │
│          │   │ No │ Anggota │ Buku   │ Tgl    │Sumber│Sts│   │
│          │   │ 1  │ Ahmad   │ Fisika │ 07/07  │Online│ ✅│   │
│          │   │ 2  │ Budi    │ Kimia  │ 06/07  │Lgsng │ ⚠️│   │
│          │   │ 3  │ Citra   │ Bio    │ 05/07  │Online│ ✅│   │
│          │   └──────────────────────────────────────────┘   │
└──────────┴───────────────────────────────────────────────────┘
```

### 5.3 Portal Anggota — Halaman Login & Registrasi 🆕

```
┌───────────────────────────────────────────────────────┐
│  📚 Perpustakaan Online    │  Katalog  │ Login       │
├───────────────────────────────────────────────────────┤
│                                                       │
│              Selamat Datang di                        │
│         📚 Perpustakaan Digital                      │
│      Pinjam buku online, ambil di perpustakaan!      │
│                                                       │
│    ┌────────────────────────────────────────────┐    │
│    │  LOGIN ANGGOTA            [Tab: DAFTAR]    │    │
│    │                                            │    │
│    │  NIM:                                      │    │
│    │  ┌──────────────────────────────────────┐  │    │
│    │  │                                      │  │    │
│    │  └──────────────────────────────────────┘  │    │
│    │                                            │    │
│    │  Password:                                 │    │
│    │  ┌──────────────────────────────────────┐  │    │
│    │  │                                      │  │    │
│    │  └──────────────────────────────────────┘  │    │
│    │                                            │    │
│    │  ┌──────────────────────────────────────┐  │    │
│    │  │            MASUK                     │  │    │
│    │  └──────────────────────────────────────┘  │    │
│    │                                            │    │
│    │  Belum punya akun? Daftar di sini          │    │
│    └────────────────────────────────────────────┘    │
└───────────────────────────────────────────────────────┘
```

### 5.4 Portal Anggota — Katalog & Booking Buku 🆕

```
┌───────────────────────────────────────────────────────────────┐
│  📚 Perpustakaan    │ Katalog │ Reservasi │ Riwayat │ 👤 Profil│
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  🔍 Cari buku: ┌──────────────────────┐  [Kategori ▼] [Cari] │
│                └──────────────────────┘                       │
│                                                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────┐│
│  │ 📘              │  │ 📗              │  │ 📕             ││
│  │ Algoritma &     │  │ Jaringan        │  │ Basis Data     ││
│  │ Pemrograman     │  │ Komputer        │  │ Lanjut         ││
│  │                 │  │                 │  │                ││
│  │ Pengarang:      │  │ Pengarang:      │  │ Pengarang:     ││
│  │ Rinaldi Munir   │  │ Andrew T.       │  │ Fathansyah     ││
│  │                 │  │                 │  │                ││
│  │ Stok: ✅ 5      │  │ Stok: ✅ 3      │  │ Stok: ❌ 0     ││
│  │                 │  │                 │  │                ││
│  │ ┌─────────────┐ │  │ ┌─────────────┐ │  │ ┌────────────┐ ││
│  │ │ BOOKING 📦  │ │  │ │ BOOKING 📦  │ │  │ │ STOK HABIS │ ││
│  │ └─────────────┘ │  │ └─────────────┘ │  │ └────────────┘ ││
│  └─────────────────┘  └─────────────────┘  └────────────────┘│
│                                                               │
│  ◀ Halaman 1 dari 5 ▶                                        │
└───────────────────────────────────────────────────────────────┘
```

### 5.5 Portal Anggota — Status Reservasi Saya 🆕

```
┌───────────────────────────────────────────────────────────────┐
│  📚 Perpustakaan    │ Katalog │ Reservasi │ Riwayat │ 👤 Profil│
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  📋 RESERVASI SAYA                                            │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐   │
│  │ No │ Buku            │ Tgl Booking │ Ambil   │ Status  │   │
│  │ 1  │ Algoritma       │ 07/07/2026  │ 09/07   │ 🟡 Pending│  │
│  │ 2  │ Jaringan Komp.  │ 05/07/2026  │ 07/07   │ 🟢 Siap Ambil│
│  │ 3  │ Fisika Dasar    │ 01/07/2026  │ 03/07   │ ✅ Diambil│  │
│  │ 4  │ Kalkulus II     │ 28/06/2026  │ 30/06   │ ❌ Expired│  │
│  └────────────────────────────────────────────────────────┘   │
│                                                               │
│  📌 Info: Buku yang sudah berstatus "Siap Ambil" harus       │
│     diambil dalam 2 hari, atau reservasi akan expired.        │
└───────────────────────────────────────────────────────────────┘
```

---

## 6. Alur Proses (Flowchart)

### 6.1 Alur Peminjaman Langsung (di Perpustakaan)

```
    ┌─────────┐
    │  START  │
    └────┬────┘
         │
    ┌────▼────────────┐
    │ Petugas login    │
    └────┬────────────┘
         │
    ┌────▼────────────┐
    │ Input ID Anggota │
    └────┬────────────┘
         │
    ┌────▼────────────┐     Tidak
    │ Anggota valid?  ├──────────▶ Tampilkan Error
    └────┬────────────┘
         │ Ya
    ┌────▼────────────┐
    │ Cek pinjaman    │
    │ aktif anggota   │
    └────┬────────────┘
         │
    ┌────▼────────────┐     Ya
    │ Melebihi batas? ├──────────▶ Tolak (max 3 buku)
    └────┬────────────┘
         │ Tidak
    ┌────▼────────────┐
    │ Pilih/scan buku │
    └────┬────────────┘
         │
    ┌────▼────────────┐     Tidak
    │ Stok tersedia?  ├──────────▶ Tampilkan Error
    └────┬────────────┘
         │ Ya
    ┌────▼────────────┐
    │ Simpan transaksi│
    │ Kurangi stok    │
    │ sumber=langsung │
    │ Set tgl kembali │
    │ (7 hari)        │
    └────┬────────────┘
         │
    ┌────▼────────────┐
    │ Cetak bukti     │
    │ peminjaman      │
    └────┬────────────┘
         │
    ┌────▼────┐
    │  END    │
    └─────────┘
```

### 6.2 Alur Reservasi Online oleh Anggota 🆕

```
    ┌─────────┐
    │  START  │
    └────┬────┘
         │
    ┌────▼──────────────┐
    │ Anggota login     │
    │ ke portal online  │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Browse / search   │
    │ katalog buku      │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Pilih buku &      │
    │ klik "BOOKING"    │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐     Tidak
    │ Stok tersedia?   ├──────────▶ Tampilkan "Stok Habis"
    └────┬──────────────┘
         │ Ya
    ┌────▼──────────────┐     Ya
    │ Sudah 3 pinjaman/ ├──────────▶ Tolak booking
    │ reservasi aktif?  │
    └────┬──────────────┘
         │ Tidak
    ┌────▼──────────────┐
    │ Pilih tanggal     │
    │ pengambilan       │
    │ (min H+1, max H+3)│
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Konfirmasi booking│
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Simpan reservasi  │
    │ status = pending  │
    │ Stok dikurangi    │
    │ sementara         │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Notifikasi ke     │
    │ admin/petugas     │
    └────┬──────────────┘
         │
    ┌────▼────┐
    │  END    │
    └─────────┘
```

### 6.3 Alur Proses Reservasi oleh Admin/Petugas 🆕

```
    ┌─────────┐
    │  START  │
    └────┬────┘
         │
    ┌────▼──────────────┐
    │ Petugas buka      │
    │ daftar reservasi  │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Lihat reservasi   │
    │ status: pending   │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐     Tolak     ┌──────────────────┐
    │ Setujui / Tolak?  ├──────────────▶│ Update status =  │
    └────┬──────────────┘               │ ditolak          │
         │ Setujui                      │ Kembalikan stok  │
         │                              │ Notif ke anggota │
    ┌────▼──────────────┐               └──────────────────┘
    │ Update status =   │
    │ disetujui →       │
    │ siap_diambil      │
    │ Siapkan buku      │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Notifikasi ke     │
    │ anggota: "Buku    │
    │ siap diambil"     │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Anggota datang    │
    │ ambil buku        │
    └────┬──────────────┘
         │
    ┌────▼──────────────┐
    │ Petugas proses    │
    │ pengambilan:      │
    │ - Buat peminjaman │
    │   sumber=reservasi│
    │ - Update reservasi│
    │   status=diambil  │
    └────┬──────────────┘
         │
    ┌────▼────┐
    │  END    │
    └─────────┘

    * Jika tidak diambil dalam 2 hari:
      → Otomatis status = expired
      → Stok dikembalikan
      → Notif ke anggota
```

### 6.4 Alur Pengembalian Buku

```
    ┌─────────┐
    │  START  │
    └────┬────┘
         │
    ┌────▼────────────┐
    │ Input ID Pinjam │
    └────┬────────────┘
         │
    ┌────▼────────────┐
    │ Tampilkan detail│
    │ peminjaman      │
    └────┬────────────┘
         │
    ┌────▼────────────┐     Ya      ┌──────────────┐
    │ Terlambat?      ├────────────▶│ Hitung denda │
    └────┬────────────┘             │ Rp1000/hari  │
         │ Tidak                    └──────┬───────┘
         │◀────────────────────────────────┘
    ┌────▼────────────┐
    │ Update status   │
    │ = dikembalikan  │
    │ Tambah stok +1  │
    └────┬────────────┘
         │
    ┌────▼────┐
    │  END    │
    └─────────┘
```

---

## 7. Aturan Bisnis (Business Rules)

#### Aturan Umum

| No | Aturan | Detail |
|----|--------|--------|
| 1 | Batas peminjaman | Maksimal **3 buku** per anggota (termasuk reservasi aktif) |
| 2 | Durasi peminjaman | **7 hari** kalender sejak tanggal pinjam/ambil |
| 3 | Denda keterlambatan | **Rp 1.000** per hari per buku |
| 4 | Perpanjangan | Dapat diperpanjang **1 kali** selama 7 hari |
| 5 | Stok minimum | Buku tidak bisa dipinjam/direservasi jika stok = 0 |
| 6 | Status anggota | Hanya anggota **aktif** yang bisa meminjam/booking |
| 7 | Denda maksimal | Denda maksimal **Rp 50.000** per buku |

#### Aturan Reservasi Online 🆕

| No | Aturan | Detail |
|----|--------|--------|
| 8 | Batas reservasi aktif | Maksimal **2 reservasi** aktif (pending/disetujui) per anggota |
| 9 | Tanggal pengambilan | Minimal **H+1**, maksimal **H+3** dari tanggal booking |
| 10 | Batas waktu ambil | **2 hari** setelah status "siap_diambil", jika tidak diambil → **expired** |
| 11 | Stok saat booking | Stok **dikurangi sementara** saat reservasi dibuat (dicadangkan) |
| 12 | Reservasi expired | Stok **dikembalikan otomatis** saat reservasi expired |
| 13 | Registrasi online | Anggota baru yang daftar online berstatus **pending** hingga di-approve admin |
| 14 | Pembatalan | Anggota bisa **membatalkan** reservasi selama status masih pending/disetujui |

---

## 8. API Endpoints

### 8.1 Autentikasi Admin/Petugas
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| POST | `/api/admin/login` | Login admin/petugas | Public |
| POST | `/api/admin/logout` | Logout admin/petugas | Admin/Petugas |

### 8.2 Autentikasi Anggota (Portal Online) 🆕
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| POST | `/api/anggota/register` | Registrasi anggota baru | Public |
| POST | `/api/anggota/login` | Login anggota | Public |
| POST | `/api/anggota/logout` | Logout anggota | Anggota |
| GET | `/api/anggota/profil` | Lihat profil sendiri | Anggota |
| PUT | `/api/anggota/profil` | Update profil sendiri | Anggota |

### 8.3 Buku
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| GET | `/api/buku` | Daftar semua buku (dengan stok real-time) | All |
| GET | `/api/buku/:id` | Detail buku | All |
| POST | `/api/buku` | Tambah buku baru | Admin |
| PUT | `/api/buku/:id` | Update buku | Admin |
| DELETE | `/api/buku/:id` | Hapus buku | Admin |
| GET | `/api/buku/search?q=` | Cari buku | All |
| GET | `/api/buku/kategori/:id` | Buku per kategori | All |

### 8.4 Anggota (Admin)
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| GET | `/api/anggota` | Daftar semua anggota | Admin/Petugas |
| GET | `/api/anggota/:id` | Detail anggota | Admin/Petugas |
| POST | `/api/anggota` | Tambah anggota (oleh admin) | Admin |
| PUT | `/api/anggota/:id` | Update anggota | Admin |
| PUT | `/api/anggota/:id/approve` | Approve registrasi online | Admin |
| DELETE | `/api/anggota/:id` | Hapus anggota | Admin |

### 8.5 Reservasi Online 🆕
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| POST | `/api/reservasi` | Buat reservasi baru | Anggota |
| GET | `/api/reservasi/saya` | Daftar reservasi anggota (self) | Anggota |
| PUT | `/api/reservasi/:id/batal` | Batalkan reservasi | Anggota |
| GET | `/api/reservasi` | Daftar semua reservasi | Admin/Petugas |
| GET | `/api/reservasi/pending` | Daftar reservasi pending | Admin/Petugas |
| PUT | `/api/reservasi/:id/setujui` | Setujui reservasi | Admin/Petugas |
| PUT | `/api/reservasi/:id/tolak` | Tolak reservasi | Admin/Petugas |
| PUT | `/api/reservasi/:id/proses` | Proses pengambilan → buat peminjaman | Admin/Petugas |

### 8.6 Peminjaman
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| GET | `/api/peminjaman` | Daftar peminjaman | Admin/Petugas |
| POST | `/api/peminjaman` | Catat peminjaman baru (langsung) | Admin/Petugas |
| PUT | `/api/peminjaman/:id/kembali` | Proses pengembalian | Admin/Petugas |
| GET | `/api/peminjaman/aktif` | Daftar peminjaman aktif | Admin/Petugas |
| GET | `/api/peminjaman/terlambat` | Daftar yang terlambat | Admin/Petugas |
| GET | `/api/peminjaman/riwayat` | Riwayat pinjam anggota (self) | Anggota |

### 8.7 Notifikasi 🆕
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| GET | `/api/notifikasi` | Daftar notifikasi anggota | Anggota |
| PUT | `/api/notifikasi/:id/read` | Tandai sudah dibaca | Anggota |
| GET | `/api/notifikasi/unread-count` | Jumlah notif belum dibaca | Anggota |

### 8.8 Dashboard & Laporan
| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| GET | `/api/dashboard/stats` | Statistik dashboard (termasuk reservasi) | Admin/Petugas |
| GET | `/api/laporan/peminjaman` | Laporan peminjaman | Admin |
| GET | `/api/laporan/reservasi` | Laporan reservasi | Admin |
| GET | `/api/laporan/denda` | Laporan denda | Admin |

---

## 9. Struktur Folder Proyek

```
perpustakaan/
├── 📁 assets/
│   ├── 📁 css/
│   │   ├── admin.css               -- styling back-office
│   │   └── portal.css              -- styling portal anggota
│   ├── 📁 js/
│   │   ├── admin.js
│   │   └── portal.js               -- interaksi portal (booking, dll)
│   └── 📁 img/
│       └── logo.png
├── 📁 config/
│   └── database.php
├── 📁 controllers/
│   ├── 📁 admin/                   -- Controller Back-Office
│   │   ├── AuthController.php
│   │   ├── BukuController.php
│   │   ├── AnggotaController.php
│   │   ├── PeminjamanController.php
│   │   ├── ReservasiController.php  🆕
│   │   └── DashboardController.php
│   └── 📁 portal/                  -- Controller Portal Anggota 🆕
│       ├── AuthController.php       -- login/register anggota
│       ├── KatalogController.php    -- browse & search buku
│       ├── ReservasiController.php  -- booking & status
│       ├── RiwayatController.php    -- riwayat peminjaman
│       ├── NotifikasiController.php -- notifikasi
│       └── ProfilController.php     -- edit profil
├── 📁 models/
│   ├── User.php
│   ├── Buku.php
│   ├── Anggota.php
│   ├── Kategori.php
│   ├── Peminjaman.php
│   ├── Reservasi.php                🆕
│   └── Notifikasi.php               🆕
├── 📁 views/
│   ├── 📁 admin/                    -- Views Back-Office
│   │   ├── 📁 layouts/
│   │   │   ├── header.php
│   │   │   ├── sidebar.php
│   │   │   └── footer.php
│   │   ├── 📁 auth/
│   │   │   └── login.php
│   │   ├── 📁 buku/
│   │   │   ├── index.php
│   │   │   ├── create.php
│   │   │   └── edit.php
│   │   ├── 📁 anggota/
│   │   │   ├── index.php
│   │   │   ├── create.php
│   │   │   └── edit.php
│   │   ├── 📁 peminjaman/
│   │   │   ├── index.php
│   │   │   ├── pinjam.php
│   │   │   └── kembali.php
│   │   ├── 📁 reservasi/            🆕
│   │   │   ├── index.php
│   │   │   └── detail.php
│   │   ├── 📁 laporan/
│   │   │   └── index.php
│   │   └── dashboard.php
│   └── 📁 portal/                   -- Views Portal Anggota 🆕
│       ├── 📁 layouts/
│       │   ├── header.php
│       │   ├── navbar.php
│       │   └── footer.php
│       ├── 📁 auth/
│       │   ├── login.php
│       │   └── register.php
│       ├── 📁 katalog/
│       │   ├── index.php
│       │   └── detail.php
│       ├── 📁 reservasi/
│       │   ├── index.php            -- daftar reservasi saya
│       │   └── booking.php          -- form booking
│       ├── riwayat.php
│       ├── notifikasi.php
│       └── profil.php
├── 📁 helpers/
│   ├── functions.php
│   └── notification.php             🆕 helper kirim notifikasi
├── 📁 cron/
│   └── check_expired.php            🆕 cron job cek reservasi expired
├── .htaccess
└── index.php
```

---

## 10. Jadwal Pengembangan

| Minggu | Fase | Kegiatan |
|--------|------|----------|
| 1 | Analisis | Pengumpulan kebutuhan, analisis sistem |
| 2 | Perancangan | ERD, wireframe, arsitektur sistem |
| 3 | Setup | Setup project, database, config |
| 4 | Backend | Modul autentikasi (admin + anggota) & manajemen buku |
| 5 | Backend | Modul anggota (CRUD + registrasi online) & peminjaman |
| 6 | Backend | Modul pengembalian, denda & **reservasi online** |
| 7 | Backend | Modul notifikasi, cron expired, API portal anggota |
| 8 | Frontend | UI back-office (dashboard, buku, anggota, reservasi) |
| 9 | Frontend | **UI portal anggota** (katalog, booking, riwayat, profil) |
| 10 | Testing | Unit test, integration test, UAT |
| 11 | Polish | Responsive design, optimasi, bug fixing |
| 12 | Deployment | Deploy, dokumentasi, presentasi |

---

## 11. Pengujian (Testing)

### 11.1 Skenario Pengujian

#### Pengujian Back-Office (Admin/Petugas)

| No | Modul | Skenario | Input | Expected Output | Status |
|----|-------|----------|-------|-----------------|--------|
| T1 | Login Admin | Login valid | admin/admin123 | Redirect ke dashboard | ⬜ |
| T2 | Login Admin | Login invalid | admin/salah | Tampil pesan error | ⬜ |
| T3 | Buku | Tambah buku | Data buku valid | Buku tersimpan, stok bertambah | ⬜ |
| T4 | Buku | Tambah buku tanpa judul | Judul kosong | Tampil validasi error | ⬜ |
| T5 | Anggota | Tambah anggota | Data valid | Anggota tersimpan | ⬜ |
| T6 | Anggota | NIM duplikat | NIM sudah ada | Tampil error duplikat | ⬜ |
| T7 | Anggota | Approve registrasi online | Status pending | Status berubah jadi aktif | ⬜ |
| T8 | Pinjam | Pinjam buku langsung (stok ada) | ID valid | Transaksi tersimpan, stok -1, sumber=langsung | ⬜ |
| T9 | Pinjam | Pinjam buku (stok 0) | Stok habis | Tampil error stok kosong | ⬜ |
| T10 | Pinjam | Pinjam > 3 buku | 4 buku | Ditolak, tampil pesan batas | ⬜ |
| T11 | Kembali | Kembali tepat waktu | Tgl sesuai | Status dikembalikan, denda 0 | ⬜ |
| T12 | Kembali | Kembali terlambat 3 hari | Telat 3 hari | Denda Rp 3.000 | ⬜ |
| T13 | Reservasi | Setujui reservasi pending | Klik setujui | Status → siap_diambil, notif ke anggota | ⬜ |
| T14 | Reservasi | Tolak reservasi | Klik tolak + alasan | Status → ditolak, stok +1, notif ke anggota | ⬜ |
| T15 | Reservasi | Proses pengambilan | Anggota datang | Buat peminjaman, sumber=reservasi, status=diambil | ⬜ |

#### Pengujian Portal Anggota (Online) 🆕

| No | Modul | Skenario | Input | Expected Output | Status |
|----|-------|----------|-------|-----------------|--------|
| T16 | Registrasi | Daftar akun baru | Data valid | Akun terdaftar, status=pending | ⬜ |
| T17 | Registrasi | Daftar NIM sudah ada | NIM duplikat | Tampil error duplikat | ⬜ |
| T18 | Login | Login anggota valid | NIM/password valid | Redirect ke katalog | ⬜ |
| T19 | Login | Login anggota pending | Akun belum di-approve | Tampil pesan "menunggu approval" | ⬜ |
| T20 | Katalog | Cari buku | Keyword "Algoritma" | Tampil hasil pencarian relevan | ⬜ |
| T21 | Katalog | Cek ketersediaan | Buku stok 0 | Tombol booking disabled, tampil "Stok Habis" | ⬜ |
| T22 | Booking | Booking buku (stok ada) | Pilih buku + tgl ambil | Reservasi tersimpan, status=pending, stok -1 | ⬜ |
| T23 | Booking | Booking saat sudah 3 aktif | Pinjam+reservasi = 3 | Ditolak, tampil pesan batas | ⬜ |
| T24 | Booking | Batalkan reservasi | Klik batal | Status → dibatalkan, stok +1 | ⬜ |
| T25 | Status | Lihat status reservasi | Buka halaman reservasi | Tampil daftar dengan status terkini | ⬜ |
| T26 | Riwayat | Lihat riwayat peminjaman | Buka halaman riwayat | Tampil semua peminjaman (selesai & aktif) | ⬜ |
| T27 | Expired | Reservasi tidak diambil | Lewat 2 hari | Status → expired, stok +1, notif ke anggota | ⬜ |
| T28 | Notifikasi | Terima notifikasi | Reservasi disetujui | Muncul notifikasi "Buku siap diambil" | ⬜ |

---

## 12. Kesimpulan

Sistem Informasi Perpustakaan ini dirancang dengan **pendekatan dual-interface**: Back-Office untuk admin/petugas dan Portal Online untuk anggota. Fitur unggulan berupa **reservasi/booking buku online** memungkinkan anggota memesan buku dari mana saja dan tinggal mengambil di perpustakaan, sehingga menghemat waktu dan mengurangi antrian.

Dengan sistem ini diharapkan dapat:

1. **Meningkatkan efisiensi** operasional perpustakaan
2. **Mengurangi human error** dalam pencatatan manual
3. **Mempercepat proses** peminjaman — anggota booking online, tinggal ambil
4. **Mengurangi antrian** di perpustakaan karena buku sudah disiapkan
5. **Menyediakan data akurat** untuk pengambilan keputusan
6. **Meningkatkan pelayanan** dengan akses 24/7 via portal online
7. **Mempermudah anggota** mengecek ketersediaan buku secara real-time

---

> 📅 **Dibuat**: 7 Juli 2026  
> 👨‍💻 **Penulis**: [Nama Mahasiswa]  
> 🎓 **Mata Kuliah**: Tugas Akhir Semester 6
