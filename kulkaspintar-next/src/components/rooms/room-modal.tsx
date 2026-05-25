"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeRoom: {
    in_room: boolean;
    room_id: string | null;
    members: { user_id: string; email: string }[];
  } | null;
  currentUserId?: string;
  onRefresh: () => void;
}

export function RoomModal({ isOpen, onClose, activeRoom, currentUserId, onRefresh }: RoomModalProps) {
  const [roomId, setRoomId] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room_id: roomId.trim().toLowerCase() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to join room");
      }

      toast(`Joined room: ${roomId}`, "success");
      setRoomId("");
      onRefresh();
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to join room", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateRoom = () => {
    const randId = Math.random().toString(36).substring(2, 8);
    setRoomId(randId);
  };

  const handleLeaveRoom = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/rooms/leave", {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to leave room");
      }

      toast("Left collaborative room session.", "info");
      onRefresh();
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to leave room", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/rooms/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to invite member");
      }

      toast(`Added ${inviteEmail} to workspace!`, "success");
      setInviteEmail("");
      onRefresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to invite member", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const isInRoom = activeRoom?.in_room;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Workspace Room</h3>
          <p className="text-xs text-slate-500">Manage your shared inventory and workspace members.</p>
        </div>

        {!isInRoom ? (
          <form onSubmit={handleJoinRoom} className="space-y-4 text-xs">
            <Input
              id="room-input-id"
              label="Room ID / Slug"
              placeholder="e.g. kitchen456"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              required
            />
            <Button type="submit" isLoading={isLoading} className="w-full">
              Connect Room
            </Button>
            <div className="pt-2 border-t border-slate-100 text-center">
              <span className="text-[10px] text-slate-550 block mb-2">Want to start a new workspace?</span>
              <button
                type="button"
                onClick={handleGenerateRoom}
                className="text-xs font-semibold text-teal-650 hover:text-teal-700 hover:underline cursor-pointer"
              >
                Generate Random Room
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-teal-50 border border-teal-200/50 rounded-xl p-3 text-xs">
              <div className="flex items-center justify-between font-semibold text-teal-850">
                <span>Connected Room:</span>
                <span className="font-mono text-teal-650 font-bold uppercase">{activeRoom.room_id}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Workspace Members</span>
              <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100 text-xs">
                {activeRoom.members.map((member) => (
                  <div
                    key={member.user_id}
                    className="py-2 px-2.5 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between text-xs text-slate-700 mt-1.5 shadow-sm"
                  >
                    <span className="font-mono truncate">{member.email}</span>
                    {member.user_id === currentUserId && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-teal-50 border border-teal-150/40 text-teal-650 font-bold rounded-full">
                        You
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleInvite} className="space-y-3 text-xs pt-2 border-t border-slate-100">
              <Input
                id="invite-email"
                label="Add Member by Email"
                type="email"
                placeholder="member@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              <Button type="submit" isLoading={isLoading} className="w-full">
                Add Member
              </Button>
            </form>

            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={handleLeaveRoom}
                disabled={isLoading}
                className="w-full text-xs text-rose-650 hover:text-rose-800 font-semibold cursor-pointer disabled:opacity-50"
              >
                Leave Room
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export type { RoomModalProps };