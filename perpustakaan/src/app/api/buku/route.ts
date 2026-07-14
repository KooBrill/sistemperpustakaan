import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

// GET Buku
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const kategoriId = searchParams.get("kategoriId");
    const id = searchParams.get("id");

    if (id) {
      const buku = await prisma.buku.findUnique({
        where: { id: Number(id) },
        include: { kategori: true },
      });
      if (!buku) {
        return NextResponse.json({ error: "Buku tidak ditemukan" }, { status: 404 });
      }
      return NextResponse.json(buku);
    }

    const where: any = {};
    if (search) {
      where.OR = [
        { judul: { contains: search } },
        { pengarang: { contains: search } },
        { isbn: { contains: search } },
      ];
    }
    if (kategoriId && kategoriId !== "0") {
      where.kategoriId = Number(kategoriId);
    }

    const bukuList = await prisma.buku.findMany({
      where,
      include: { kategori: true },
      orderBy: { judul: "asc" },
    });

    return NextResponse.json(bukuList);
  } catch (error: any) {
    console.error("GET Buku Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// POST Buku
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { judul, pengarang, penerbit, tahunTerbit, isbn, stok, kategoriId, cover, deskripsi } = body;

    if (!judul || !pengarang) {
      return NextResponse.json({ error: "Judul dan Pengarang harus diisi" }, { status: 400 });
    }

    // Check duplicate ISBN
    if (isbn) {
      const existing = await prisma.buku.findUnique({ where: { isbn } });
      if (existing) {
        return NextResponse.json({ error: "ISBN sudah terdaftar" }, { status: 400 });
      }
    }

    const newBuku = await prisma.buku.create({
      data: {
        judul,
        pengarang,
        penerbit: penerbit || "",
        tahunTerbit: tahunTerbit ? Number(tahunTerbit) : null,
        isbn: isbn || null,
        stok: stok ? Number(stok) : 0,
        kategoriId: kategoriId ? Number(kategoriId) : null,
        cover: cover || "📘",
        deskripsi: deskripsi || "",
      },
    });

    return NextResponse.json({ success: true, buku: newBuku });
  } catch (error: any) {
    console.error("POST Buku Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// PUT Buku
export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "petugas")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const id = Number(body.id);
    const { judul, pengarang, penerbit, tahunTerbit, isbn, stok, kategoriId, cover, deskripsi } = body;

    if (!id || !judul || !pengarang) {
      return NextResponse.json({ error: "ID, Judul, dan Pengarang harus diisi" }, { status: 400 });
    }

    // Check duplicate ISBN (excluding current book)
    if (isbn) {
      const existing = await prisma.buku.findFirst({
        where: {
          isbn,
          NOT: { id },
        },
      });
      if (existing) {
        return NextResponse.json({ error: "ISBN sudah digunakan oleh buku lain" }, { status: 400 });
      }
    }

    const updated = await prisma.buku.update({
      where: { id },
      data: {
        judul,
        pengarang,
        penerbit: penerbit || "",
        tahunTerbit: tahunTerbit ? Number(tahunTerbit) : null,
        isbn: isbn || null,
        stok: stok ? Number(stok) : 0,
        kategoriId: kategoriId ? Number(kategoriId) : null,
        cover: cover || "📘",
        deskripsi: deskripsi || "",
      },
    });

    return NextResponse.json({ success: true, buku: updated });
  } catch (error: any) {
    console.error("PUT Buku Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// DELETE Buku
export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Hanya Admin yang dapat menghapus buku" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID harus disertakan" }, { status: 400 });
    }

    await prisma.buku.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true, message: "Buku berhasil dihapus" });
  } catch (error: any) {
    console.error("DELETE Buku Error:", error);
    return NextResponse.json({ error: "Gagal menghapus buku. Buku ini mungkin masih memiliki data peminjaman atau reservasi aktif." }, { status: 500 });
  }
}
