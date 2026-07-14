import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    const where: any = {};
    if (start && end) {
      where.tglPinjam = {
        gte: new Date(start),
        lte: new Date(end),
      };
    }

    // Calculations based on date filter
    const loans = await prisma.peminjaman.findMany({
      where,
      include: {
        buku: true,
        anggota: true,
      },
    });

    const totalPinjamBulan = loans.length;
    const totalKembali = loans.filter((p) => p.status === "dikembalikan").length;
    const totalDenda = loans.reduce((sum, p) => sum + p.denda, 0);
    const onlineCount = loans.filter((p) => p.sumber === "reservasi").length;
    const langsungCount = loans.filter((p) => p.sumber === "langsung").length;

    // Top Books
    const bookCounts: Record<number, { judul: string; count: number }> = {};
    loans.forEach((p) => {
      if (!bookCounts[p.bukuId]) {
        bookCounts[p.bukuId] = { judul: p.buku.judul, count: 0 };
      }
      bookCounts[p.bukuId].count += 1;
    });

    const topBooks = Object.entries(bookCounts)
      .map(([id, info]) => ({ id: Number(id), judul: info.judul, count: info.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Top Members
    const memberCounts: Record<number, { nama: string; nim: string; count: number }> = {};
    loans.forEach((p) => {
      if (!memberCounts[p.anggotaId]) {
        memberCounts[p.anggotaId] = { nama: p.anggota.nama, nim: p.anggota.nim, count: 0 };
      }
      memberCounts[p.anggotaId].count += 1;
    });

    const topMembers = Object.entries(memberCounts)
      .map(([id, info]) => ({ id: Number(id), nama: info.nama, nim: info.nim, count: info.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return NextResponse.json({
      totalPinjamBulan,
      totalKembali,
      totalDenda,
      onlineCount,
      langsungCount,
      topBooks,
      topMembers,
    });
  } catch (error: any) {
    console.error("Laporan Stats Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
