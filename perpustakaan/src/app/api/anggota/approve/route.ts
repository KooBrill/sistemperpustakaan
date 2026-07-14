import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID anggota harus disertakan" }, { status: 400 });
    }

    const updated = await prisma.anggota.update({
      where: { id: Number(id) },
      data: { status: "aktif" },
    });

    // Create a welcome notification
    await prisma.notifikasi.create({
      data: {
        anggotaId: updated.id,
        judul: "Akun Disetujui",
        pesan: `Selamat ${updated.nama}, pendaftaran online Anda telah disetujui! Anda sekarang dapat melakukan booking buku secara online.`,
        tipe: "info",
        isRead: false,
      },
    });

    return NextResponse.json({ success: true, anggota: updated });
  } catch (error: any) {
    console.error("Approve Anggota Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
