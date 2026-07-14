import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Calculations
    const totalBuku = await prisma.buku.aggregate({
      _sum: { stok: true },
    });
    const bookCount = totalBuku._sum.stok || 0;

    const activeMembersCount = await prisma.anggota.count({
      where: { status: "aktif" },
    });

    const activeLoansCount = await prisma.peminjaman.count({
      where: { status: { in: ["dipinjam", "terlambat"] } },
    });

    const dendaAggregate = await prisma.peminjaman.aggregate({
      where: {
        status: { in: ["dipinjam", "terlambat"] },
        denda: { gt: 0 },
      },
      _sum: { denda: true },
    });
    const dendaSum = dendaAggregate._sum.denda || 0;

    const pendingReservationsCount = await prisma.reservasi.count({
      where: { status: "pending" },
    });

    // Recent Loans
    const recentPinjam = await prisma.peminjaman.findMany({
      take: 5,
      orderBy: { tglPinjam: "desc" },
      include: {
        anggota: { select: { nama: true, nim: true } },
        buku: { select: { judul: true } },
      },
    });

    // Pending Reservations
    const pendingReservasi = await prisma.reservasi.findMany({
      where: { status: "pending" },
      include: {
        anggota: { select: { nama: true, nim: true } },
        buku: { select: { judul: true } },
      },
      orderBy: { tglReservasi: "asc" },
    });

    return NextResponse.json({
      totalBuku: bookCount,
      totalAnggota: activeMembersCount,
      pinjamAktif: activeLoansCount,
      dendaPending: dendaSum,
      reservasiPending: pendingReservationsCount,
      recentPinjam,
      pendingReservasi,
    });
  } catch (error: any) {
    console.error("Dashboard Stats Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
