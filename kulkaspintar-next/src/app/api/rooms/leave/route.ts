import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.sharedRoom.deleteMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json({ message: "Successfully left the room" });
  } catch (error) {
    console.error("Leave room error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}