import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

// GET Reservasi
export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // filter status
    const id = searchParams.get("id");

    if (id) {
      const rsv = await prisma.reservasi.findUnique({
        where: { id: Number(id) },
        include: { anggota: true, buku: true },
      });
      return NextResponse.json(rsv);
    }

    if (session.role === "anggota") {
      // Return only own reservations
      const rsvList = await prisma.reservasi.findMany({
        where: { anggotaId: session.id },
        include: { buku: true },
        orderBy: { tglReservasi: "desc" },
      });
      return NextResponse.json(rsvList);
    }

    // Admin / Petugas access
    const where: any = {};
    if (status && status !== "semua") {
      where.status = status;
    }

    const rsvList = await prisma.reservasi.findMany({
      where,
      include: { anggota: true, buku: true },
      orderBy: { tglReservasi: "desc" },
    });
    return NextResponse.json(rsvList);
  } catch (error: any) {
    console.error("GET Reservasi Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// POST Reservasi (Booking Online oleh Anggota)
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "anggota") {
      return NextResponse.json({ error: "Hanya anggota yang dapat melakukan booking online" }, { status: 401 });
    }

    const { bukuId, tglAmbil, catatanAnggota } = await req.json();
    if (!bukuId || !tglAmbil) {
      return NextResponse.json({ error: "Buku dan Tanggal Ambil harus diisi" }, { status: 400 });
    }

    // Check if Anggota exists and is active
    const anggota = await prisma.anggota.findUnique({
      where: { id: session.id },
    });
    if (!anggota || anggota.status !== "aktif") {
      return NextResponse.json({ error: "Akun Anda tidak aktif atau ditangguhkan" }, { status: 403 });
    }

    // Business Rule 1: Max 3 active loans + active reservations
    const activeLoans = await prisma.peminjaman.count({
      where: {
        anggotaId: session.id,
        status: { in: ["dipinjam", "terlambat"] },
      },
    });

    const activeReservations = await prisma.reservasi.count({
      where: {
        anggotaId: session.id,
        status: { in: ["pending", "disetujui", "siap_diambil"] },
      },
    });

    if (activeLoans + activeReservations >= 3) {
      return NextResponse.json({
        error: "Batas maksimal peminjaman dan reservasi aktif adalah 3 buku. Saat ini Anda memiliki " + activeLoans + " pinjam dan " + activeReservations + " reservasi aktif.",
      }, { status: 400 });
    }

    // Business Rule 8: Max 2 active reservations
    if (activeReservations >= 2) {
      return NextResponse.json({
        error: "Anda hanya diperbolehkan memiliki maksimal 2 reservasi aktif (pending/disetujui/siap diambil) secara bersamaan.",
      }, { status: 400 });
    }

    // Check Book stock
    const buku = await prisma.buku.findUnique({
      where: { id: Number(bukuId) },
    });
    if (!buku || buku.stok <= 0) {
      return NextResponse.json({ error: "Stok buku tidak tersedia" }, { status: 400 });
    }

    // Date Validation (min H+1, max H+3)
    const targetDate = new Date(tglAmbil);
    targetDate.setHours(0, 0, 0, 0);

    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);
    minDate.setHours(0, 0, 0, 0);

    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 3);
    maxDate.setHours(23, 59, 59, 999);

    if (targetDate < minDate || targetDate > maxDate) {
      return NextResponse.json({ error: "Tanggal rencana pengambilan harus minimal H+1 dan maksimal H+3 dari hari ini." }, { status: 400 });
    }

    // Calculate tglExpired = tglAmbil + 2 days
    const expiredDate = new Date(tglAmbil);
    expiredDate.setDate(expiredDate.getDate() + 2);
    expiredDate.setHours(23, 59, 59, 999);

    // Create Transaction: Create Reservation + Decrement Book Stock
    const result = await prisma.$transaction(async (tx) => {
      // Decrement stock
      await tx.buku.update({
        where: { id: Number(bukuId) },
        data: { stok: { decrement: 1 } },
      });

      // Create Reservation
      const newRsv = await tx.reservasi.create({
        data: {
          anggotaId: session.id,
          bukuId: Number(bukuId),
          tglAmbil: new Date(tglAmbil),
          tglExpired: expiredDate,
          status: "pending",
          catatanAnggota: catatanAnggota || "",
        },
      });

      // Create member notification
      await tx.notifikasi.create({
        data: {
          anggotaId: session.id,
          judul: "Booking Diajukan",
          pesan: `Permintaan reservasi buku "${buku.judul}" sedang diproses. Silakan tunggu persetujuan admin.`,
          tipe: "reservasi",
          isRead: false,
        },
      });

      return newRsv;
    });

    return NextResponse.json({ success: true, reservasi: result });
  } catch (error: any) {
    console.error("POST Reservasi Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// PUT Reservasi (Ubah status / proses aksi reservasi)
export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, action, catatanAdmin } = await req.json();
    if (!id || !action) {
      return NextResponse.json({ error: "ID dan Aksi harus diisi" }, { status: 400 });
    }

    const rsv = await prisma.reservasi.findUnique({
      where: { id: Number(id) },
      include: { buku: true, anggota: true },
    });

    if (!rsv) {
      return NextResponse.json({ error: "Reservasi tidak ditemukan" }, { status: 404 });
    }

    // Aksi: BATALKAN oleh Anggota sendiri
    if (action === "batal") {
      if (session.role === "anggota" && rsv.anggotaId !== session.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      if (rsv.status !== "pending" && rsv.status !== "disetujui" && rsv.status !== "siap_diambil") {
        return NextResponse.json({ error: "Reservasi tidak dapat dibatalkan dalam status saat ini" }, { status: 400 });
      }

      const result = await prisma.$transaction(async (tx) => {
        // Return stock
        await tx.buku.update({
          where: { id: rsv.bukuId },
          data: { stok: { increment: 1 } },
        });

        // Update status to 'ditolak' with reason
        const updated = await tx.reservasi.update({
          where: { id: rsv.id },
          data: {
            status: "ditolak",
            catatanAdmin: catatanAdmin || "Dibatalkan oleh anggota.",
          },
        });

        // Send notif
        await tx.notifikasi.create({
          data: {
            anggotaId: rsv.anggotaId,
            judul: "Reservasi Dibatalkan",
            pesan: `Reservasi buku "${rsv.buku.judul}" telah berhasil dibatalkan.`,
            tipe: "reservasi",
          },
        });

        return updated;
      });

      return NextResponse.json({ success: true, reservasi: result });
    }

    // Admin / Petugas actions
    if (session.role !== "admin" && session.role !== "petugas") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Aksi: SETUJUI
    if (action === "setujui") {
      const updated = await prisma.reservasi.update({
        where: { id: rsv.id },
        data: { status: "disetujui", catatanAdmin: catatanAdmin || "Disetujui" },
      });

      await prisma.notifikasi.create({
        data: {
          anggotaId: rsv.anggotaId,
          judul: "Reservasi Disetujui",
          pesan: `Booking buku "${rsv.buku.judul}" disetujui. Petugas sedang menyiapkan buku Anda.`,
          tipe: "reservasi",
        },
      });

      return NextResponse.json({ success: true, reservasi: updated });
    }

    // Aksi: SIAPKAN (Ubah status dari disetujui ke siap_diambil)
    if (action === "siapkan") {
      const updated = await prisma.reservasi.update({
        where: { id: rsv.id },
        data: { status: "siap_diambil", catatanAdmin: catatanAdmin || "Siap untuk diambil" },
      });

      await prisma.notifikasi.create({
        data: {
          anggotaId: rsv.anggotaId,
          judul: "Buku Siap Diambil",
          pesan: `Buku "${rsv.buku.judul}" sudah siap diambil di rak pickup. Mohon ambil sebelum ${new Date(rsv.tglExpired).toLocaleDateString('id-ID')}.`,
          tipe: "reservasi",
        },
      });

      return NextResponse.json({ success: true, reservasi: updated });
    }

    // Aksi: TOLAK
    if (action === "tolak") {
      const result = await prisma.$transaction(async (tx) => {
        // Return stock
        await tx.buku.update({
          where: { id: rsv.bukuId },
          data: { stok: { increment: 1 } },
        });

        const updated = await tx.reservasi.update({
          where: { id: rsv.id },
          data: { status: "ditolak", catatanAdmin: catatanAdmin || "Ditolak oleh admin" },
        });

        await tx.notifikasi.create({
          data: {
            anggotaId: rsv.anggotaId,
            judul: "Reservasi Ditolak",
            pesan: `Reservasi buku "${rsv.buku.judul}" ditolak. Alasan: ${catatanAdmin || "-"}`,
            tipe: "reservasi",
          },
        });

        return updated;
      });

      return NextResponse.json({ success: true, reservasi: result });
    }

    // Aksi: PROSES AMBIL (Ubah status ke diambil & buat peminjaman baru)
    if (action === "proses_ambil") {
      if (rsv.status !== "siap_diambil" && rsv.status !== "disetujui") {
        return NextResponse.json({ error: "Buku belum siap diambil atau belum disetujui" }, { status: 400 });
      }

      // Check if Admin session user id is valid
      const adminId = session.id;

      const result = await prisma.$transaction(async (tx) => {
        // Update reservation to 'diambil'
        await tx.reservasi.update({
          where: { id: rsv.id },
          data: { status: "diambil" },
        });

        // Set return date: +7 days from today
        const returnDate = new Date();
        returnDate.setDate(returnDate.getDate() + 7);

        // Create Peminjaman
        const peminjaman = await tx.peminjaman.create({
          data: {
            anggotaId: rsv.anggotaId,
            bukuId: rsv.bukuId,
            userId: adminId,
            reservasiId: rsv.id,
            tglPinjam: new Date(),
            tglKembali: returnDate,
            status: "dipinjam",
            sumber: "reservasi",
          },
        });

        // Send notif
        await tx.notifikasi.create({
          data: {
            anggotaId: rsv.anggotaId,
            judul: "Peminjaman Aktif",
            pesan: `Buku "${rsv.buku.judul}" telah Anda ambil. Batas waktu pengembalian adalah ${returnDate.toLocaleDateString('id-ID')}.`,
            tipe: "peminjaman",
          },
        });

        return peminjaman;
      });

      return NextResponse.json({ success: true, peminjaman: result });
    }

    return NextResponse.json({ error: "Aksi tidak dikenal" }, { status: 400 });
  } catch (error: any) {
    console.error("PUT Reservasi Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
