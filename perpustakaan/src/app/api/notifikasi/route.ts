import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helper";

// GET Notifikasi
export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "anggota") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get("unread") === "true";

    const where: any = { anggotaId: session.id };
    if (unreadOnly) {
      where.isRead = false;
    }

    const notifList = await prisma.notifikasi.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(notifList);
  } catch (error: any) {
    console.error("GET Notifikasi Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// PUT Notifikasi (Mark as read)
export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "anggota") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "ID notifikasi harus disertakan" }, { status: 400 });
    }

    const updated = await prisma.notifikasi.update({
      where: {
        id: Number(id),
        anggotaId: session.id, // Security: ensure it belongs to the logged-in member
      },
      data: { isRead: true },
    });

    return NextResponse.json({ success: true, notifikasi: updated });
  } catch (error: any) {
    console.error("PUT Notifikasi Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
