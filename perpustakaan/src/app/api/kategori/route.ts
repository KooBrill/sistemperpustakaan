import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

// GET Kategori
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      const kategori = await prisma.kategori.findUnique({
        where: { id: Number(id) },
      });
      if (!kategori) {
        return NextResponse.json({ error: "Kategori tidak ditemukan" }, { status: 404 });
      }
      return NextResponse.json(kategori);
    }

    const kategoriList = await prisma.kategori.findMany({
      orderBy: { id: "asc" },
    });
    return NextResponse.json(kategoriList);
  } catch (error: any) {
    console.error("GET Kategori Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// POST Kategori
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { namaKategori, deskripsi } = await req.json();
    if (!namaKategori) {
      return NextResponse.json({ error: "Nama kategori harus diisi" }, { status: 400 });
    }

    const newKategori = await prisma.kategori.create({
      data: { namaKategori, deskripsi },
    });

    return NextResponse.json({ success: true, kategori: newKategori });
  } catch (error: any) {
    console.error("POST Kategori Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// PUT Kategori
export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const id = Number(body.id);
    const { namaKategori, deskripsi } = body;

    if (!id || !namaKategori) {
      return NextResponse.json({ error: "ID dan Nama kategori harus diisi" }, { status: 400 });
    }

    const updated = await prisma.kategori.update({
      where: { id },
      data: { namaKategori, deskripsi },
    });

    return NextResponse.json({ success: true, kategori: updated });
  } catch (error: any) {
    console.error("PUT Kategori Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// DELETE Kategori
export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Hanya Admin yang dapat menghapus kategori" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID harus disertakan" }, { status: 400 });
    }

    await prisma.kategori.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true, message: "Kategori berhasil dihapus" });
  } catch (error: any) {
    console.error("DELETE Kategori Error:", error);
    return NextResponse.json({ error: "Gagal menghapus kategori. Kategori ini mungkin masih digunakan oleh data buku lain." }, { status: 500 });
  }
}
