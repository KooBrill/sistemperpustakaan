import { prisma } from "@/lib/db";
import { setSession } from "@/lib/auth-helper";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { identifier, password, type } = await req.json();

    if (!identifier || !password || !type) {
      return NextResponse.json({ error: "Data login tidak lengkap" }, { status: 400 });
    }

    if (type === "admin") {
      const user = await prisma.user.findUnique({
        where: { username: identifier },
      });

      if (!user || user.password !== password) {
        return NextResponse.json({ error: "Username atau password salah" }, { status: 400 });
      }

      await setSession({
        id: user.id,
        role: user.role as 'admin' | 'petugas',
        nama: user.nama,
        username: user.username,
      });

      return NextResponse.json({ success: true, user: { nama: user.nama, role: user.role } });
    } else if (type === "anggota") {
      const anggota = await prisma.anggota.findUnique({
        where: { nim: identifier },
      });

      if (!anggota || anggota.password !== password) {
        return NextResponse.json({ error: "NIM atau password salah" }, { status: 400 });
      }

      if (anggota.status === "pending") {
        return NextResponse.json({ error: "Akun Anda belum disetujui oleh admin. Silakan tunggu." }, { status: 403 });
      }

      if (anggota.status === "nonaktif") {
        return NextResponse.json({ error: "Akun Anda dinonaktifkan. Silakan hubungi petugas." }, { status: 403 });
      }

      await setSession({
        id: anggota.id,
        role: "anggota",
        nama: anggota.nama,
        nim: anggota.nim,
      });

      return NextResponse.json({ success: true, anggota: { nama: anggota.nama, nim: anggota.nim } });
    }

    return NextResponse.json({ error: "Tipe login tidak valid" }, { status: 400 });
  } catch (error: any) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
