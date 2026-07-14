import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

// GET Anggota
export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const status = searchParams.get("status"); // "semua" | "aktif" | "pending" | "nonaktif"

    // If anggota is requesting, they can only view their own profile unless they are admin/petugas
    if (session.role === "anggota") {
      const ownId = session.id;
      if (id && Number(id) !== ownId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const profile = await prisma.anggota.findUnique({
        where: { id: ownId },
      });
      return NextResponse.json(profile);
    }

    // Admin / Petugas access
    if (id) {
      const anggota = await prisma.anggota.findUnique({
        where: { id: Number(id) },
      });
      if (!anggota) {
        return NextResponse.json({ error: "Anggota tidak ditemukan" }, { status: 404 });
      }
      return NextResponse.json(anggota);
    }

    const where: any = {};
    if (status && status !== "semua") {
      where.status = status;
    }

    const anggotaList = await prisma.anggota.findMany({
      where,
      orderBy: { nama: "asc" },
    });

    return NextResponse.json(anggotaList);
  } catch (error: any) {
    console.error("GET Anggota Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// POST Anggota
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { nama, nim, email, telepon, password, alamat, status } = body;

    if (!nama || !nim || !password) {
      return NextResponse.json({ error: "Nama, NIM, dan Password harus diisi" }, { status: 400 });
    }

    // Check duplicate NIM
    const existingNim = await prisma.anggota.findUnique({ where: { nim } });
    if (existingNim) {
      return NextResponse.json({ error: "NIM sudah terdaftar" }, { status: 400 });
    }

    // Check duplicate Email
    if (email) {
      const existingEmail = await prisma.anggota.findUnique({ where: { email } });
      if (existingEmail) {
        return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
      }
    }

    const newAnggota = await prisma.anggota.create({
      data: {
        nama,
        nim,
        email: email || "",
        telepon: telepon || "",
        password,
        alamat: alamat || "",
        status: status || "aktif",
        foto: "",
      },
    });

    return NextResponse.json({ success: true, anggota: newAnggota });
  } catch (error: any) {
    console.error("POST Anggota Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// PUT Anggota
export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const id = Number(body.id);
    const { nama, email, telepon, alamat, password, status } = body;

    if (!id) {
      return NextResponse.json({ error: "ID harus disertakan" }, { status: 400 });
    }

    // Guard: Anggota can only edit their own profile
    if (session.role === "anggota" && session.id !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check duplicate Email
    if (email) {
      const existingEmail = await prisma.anggota.findFirst({
        where: {
          email,
          NOT: { id },
        },
      });
      if (existingEmail) {
        return NextResponse.json({ error: "Email sudah digunakan" }, { status: 400 });
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (nama) updateData.nama = nama;
    if (email !== undefined) updateData.email = email;
    if (telepon !== undefined) updateData.telepon = telepon;
    if (alamat !== undefined) updateData.alamat = alamat;
    if (password) updateData.password = password;

    // Only Admin / Petugas can change status
    if (status && (session.role === "admin" || session.role === "petugas")) {
      updateData.status = status;
    }

    const updated = await prisma.anggota.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, anggota: updated });
  } catch (error: any) {
    console.error("PUT Anggota Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// DELETE Anggota
export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Hanya Admin yang dapat menghapus anggota" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID harus disertakan" }, { status: 400 });
    }

    await prisma.anggota.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true, message: "Anggota berhasil dihapus" });
  } catch (error: any) {
    console.error("DELETE Anggota Error:", error);
    return NextResponse.json({ error: "Gagal menghapus anggota. Anggota ini mungkin masih memiliki peminjaman atau reservasi aktif." }, { status: 500 });
  }
}
