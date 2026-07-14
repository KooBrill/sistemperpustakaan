import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

// GET Peminjaman
export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // "aktif" | "terlambat" | "riwayat" | "semua"

    if (session.role === "anggota") {
      // Members only view their own
      const where: any = { anggotaId: session.id };
      if (status === "aktif") {
        where.status = { in: ["dipinjam", "terlambat"] };
      } else if (status === "terlambat") {
        where.status = "terlambat";
      } else if (status === "riwayat") {
        where.status = "dikembalikan";
      }

      const list = await prisma.peminjaman.findMany({
        where,
        include: { buku: true },
        orderBy: { tglPinjam: "desc" },
      });
      return NextResponse.json(list);
    }

    // Admin / Petugas access
    const where: any = {};
    if (status === "aktif") {
      where.status = { in: ["dipinjam", "terlambat"] };
    } else if (status === "terlambat") {
      where.status = "terlambat";
    } else if (status === "riwayat") {
      where.status = "dikembalikan";
    }

    const list = await prisma.peminjaman.findMany({
      where,
      include: { anggota: true, buku: true },
      orderBy: { tglPinjam: "desc" },
    });
    return NextResponse.json(list);
  } catch (error: any) {
    console.error("GET Peminjaman Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// POST Peminjaman (Pinjam Buku Langsung di Perpustakaan oleh Admin/Petugas)
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { nim, bukuId } = await req.json();
    if (!nim || !bukuId) {
      return NextResponse.json({ error: "NIM Anggota dan Buku harus diisi" }, { status: 400 });
    }

    // Find Anggota
    const anggota = await prisma.anggota.findUnique({
      where: { nim },
    });
    if (!anggota) {
      return NextResponse.json({ error: "Anggota dengan NIM tersebut tidak ditemukan" }, { status: 404 });
    }
    if (anggota.status !== "aktif") {
      return NextResponse.json({ error: "Status anggota tidak aktif atau masih pending" }, { status: 400 });
    }

    // Find Buku
    const buku = await prisma.buku.findUnique({
      where: { id: Number(bukuId) },
    });
    if (!buku) {
      return NextResponse.json({ error: "Buku tidak ditemukan" }, { status: 404 });
    }
    if (buku.stok <= 0) {
      return NextResponse.json({ error: "Stok buku habis" }, { status: 400 });
    }

    // Business Rule: Max 3 active loans + reservations
    const activeLoans = await prisma.peminjaman.count({
      where: {
        anggotaId: anggota.id,
        status: { in: ["dipinjam", "terlambat"] },
      },
    });

    const activeReservations = await prisma.reservasi.count({
      where: {
        anggotaId: anggota.id,
        status: { in: ["pending", "disetujui", "siap_diambil"] },
      },
    });

    if (activeLoans + activeReservations >= 3) {
      return NextResponse.json({
        error: `Batas maksimal adalah 3. Saat ini anggota memiliki ${activeLoans} peminjaman aktif dan ${activeReservations} reservasi aktif.`,
      }, { status: 400 });
    }

    // Transaction: Decrement Stock + Create Peminjaman
    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() + 7);

    const result = await prisma.$transaction(async (tx) => {
      // Decrement stock
      await tx.buku.update({
        where: { id: buku.id },
        data: { stok: { decrement: 1 } },
      });

      // Create loan
      const loan = await tx.peminjaman.create({
        data: {
          anggotaId: anggota.id,
          bukuId: buku.id,
          userId: session.id,
          tglPinjam: new Date(),
          tglKembali: returnDate,
          status: "dipinjam",
          sumber: "langsung",
          denda: 0.0,
        },
      });

      // Send notif
      await tx.notifikasi.create({
        data: {
          anggotaId: anggota.id,
          judul: "Peminjaman Baru",
          pesan: `Buku "${buku.judul}" berhasil dipinjam secara langsung. Batas pengembalian: ${returnDate.toLocaleDateString('id-ID')}.`,
          tipe: "peminjaman",
        },
      });

      return loan;
    });

    return NextResponse.json({ success: true, peminjaman: result });
  } catch (error: any) {
    console.error("POST Peminjaman Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
