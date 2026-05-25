"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

interface HeaderProps {
  roomStatus?: {
    in_room: boolean;
    room_id: string | null;
    members: { user_id: string; email: string }[];
  };
}

export function Header({ roomStatus }: HeaderProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <header className="bg-white/80 border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0 backdrop-blur-md">
        <div className="animate-pulse h-8 w-48 bg-slate-200 rounded" />
      </header>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <header className="bg-white/80 border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-teal-50 border border-teal-200/50 rounded-xl shadow-[0_0_15px_rgba(20,184,166,0.1)]">
          <svg className="w-6 h-6 text-teal-650" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
          </svg>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800">
          KulkasPintar <span className="text-teal-650 font-extrabold">AI</span>
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {roomStatus?.in_room && (
          <div className="hidden sm:flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-1.5 text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Room: <strong className="text-teal-650">{roomStatus.room_id}</strong></span>
            <span className="text-slate-500">({roomStatus.members.length} member{roomStatus.members.length !== 1 ? "s" : ""})</span>
          </div>
        )}

        <span className="hidden md:inline text-xs text-slate-505 font-mono">{session.user.email}</span>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-xs px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-650 border border-rose-200 rounded-full transition cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}

export type { HeaderProps };