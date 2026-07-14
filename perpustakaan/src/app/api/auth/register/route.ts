import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { nama, nim, email, telepon, password, alamat } = await req.json();

    if (!nama || !nim || !email || !telepon || !password) {
      return NextResponse.json({ error: "Mohon isi semua field wajib" }, { status: 400 });
    }

    // Check duplicate NIM
    const existingNim = await prisma.anggota.findUnique({
      where: { nim },
    });
    if (existingNim) {
      return NextResponse.json({ error: "NIM sudah terdaftar" }, { status: 400 });
    }

    // Check duplicate Email
    const existingEmail = await prisma.anggota.findUnique({
      where: { email },
    });
    if (existingEmail) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
    }

    // Create Anggota with status 'pending'
    const newAnggota = await prisma.anggota.create({
      data: {
        nama,
        nim,
        email,
        telepon,
        password, // Simpan plaintext untuk tugas akhir
        alamat: alamat || "",
        status: "pending",
        foto: "",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Registrasi berhasil! Menunggu persetujuan admin.",
      anggotaId: newAnggota.id,
    });
  } catch (error: any) {
    console.error("Register Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
