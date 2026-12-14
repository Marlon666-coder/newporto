"use client";

import { useEffect, useState } from "react";
import { disposeSound, setSound } from "@/lib/sound";

export default function SoundToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => disposeSound(), []);
  return (
    <button
      type="button"
      className={`flex items-center gap-2 rounded-full px-3 h-10 text-[12px] font-medium text-ink-soft hover:text-ink transition-colors ${className}`}
      aria-pressed={on}
      aria-label={on ? "Turn ambient sound off" : "Turn ambient sound on"}
      onClick={() => {
        const next = !on;
        setOn(next);
        setSound(next);
      }}
      data-cursor="hover"
    >
      <span className="sound-bars flex items-end gap-[2px] h-[14px]" data-on={on} aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <span className="eyebrow !text-[10px] !tracking-[.18em] whitespace-nowrap">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
