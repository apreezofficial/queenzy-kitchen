"use client";
import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, play, setMuted, subscribe } from "@/lib/sounds";

export default function SoundToggle({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);
  return (
    <button
      data-sound="off"
      aria-label={muted ? "Turn sounds on" : "Turn sounds off"}
      title={muted ? "Sounds off" : "Sounds on"}
      onClick={() => { setMuted(!muted); if (muted) setTimeout(() => play("pop"), 30); }}
      className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${dark ? "border-white/15 bg-white/[.06] text-white/80 hover:bg-white/15" : "border-ink/15 bg-white text-ink hover:bg-ink/5"} ${className}`}
    >
      {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
    </button>
  );
}
