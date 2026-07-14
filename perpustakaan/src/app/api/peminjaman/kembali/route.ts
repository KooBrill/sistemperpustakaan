import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, catatan } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "ID peminjaman harus disertakan" }, { status: 400 });
    }

    const loan = await prisma.peminjaman.findUnique({
      where: { id: Number(id) },
      include: { buku: true, anggota: true },
    });

    if (!loan) {
      return NextResponse.json({ error: "Peminjaman tidak ditemukan" }, { status: 404 });
    }

    if (loan.status === "dikembalikan") {
      return NextResponse.json({ error: "Buku sudah dikembalikan sebelumnya" }, { status: 400 });
    }

    const now = new Date();
    // Calculate late days & denda
    let denda = 0;
    const tglKembali = new Date(loan.tglKembali);
    tglKembali.setHours(23, 59, 59, 999); // Batas akhir hari kembali

    if (now > tglKembali) {
      const diffTime = Math.abs(now.getTime() - tglKembali.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) - 1; // Selisih hari terlambat
      if (diffDays > 0) {
        denda = diffDays * 1000;
        // Business Rule 7: Denda maksimal Rp 50.000 per buku
        if (denda > 50000) denda = 50000;
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Increment book stock
      await tx.buku.update({
        where: { id: loan.bukuId },
        data: { stok: { increment: 1 } },
      });

      // Update Peminjaman status
      const updated = await tx.peminjaman.update({
        where: { id: loan.id },
        data: {
          tglDikembalikan: now,
          status: "dikembalikan",
          denda: denda,
          catatan: catatan || "Dikembalikan tepat waktu",
        },
      });

      // Send notif
      await tx.notifikasi.create({
        data: {
          anggotaId: loan.anggotaId,
          judul: "Buku Dikembalikan",
          pesan: `Terima kasih, buku "${loan.buku.judul}" telah berhasil dikembalikan. ${denda > 0 ? `Denda keterlambatan Anda sebesar Rp ${denda.toLocaleString('id-ID')}.` : "Tepat waktu!"}`,
          tipe: "peminjaman",
        },
      });

      return updated;
    });

    return NextResponse.json({ success: true, peminjaman: result });
  } catch (error: any) {
    console.error("PUT Peminjaman Kembali Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
