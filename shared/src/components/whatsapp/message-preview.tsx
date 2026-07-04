"use client"

import { Smartphone } from "lucide-react"

interface MessagePreviewProps {
  body: string
  recipientName?: string
}

export function MessagePreview({ body, recipientName }: MessagePreviewProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      {recipientName && (
        <p className="text-sm text-muted-foreground">
          Preview for <span className="font-semibold text-foreground">{recipientName}</span>
        </p>
      )}

      {/* Phone shell */}
      <div className="relative w-[270px] border-[6px] border-foreground/10 rounded-[2rem] shadow-2xl bg-background overflow-hidden select-none">
        {/* Status bar */}
        <div className="bg-[#075E54] px-4 py-2.5 flex items-center gap-2">
          <Smartphone className="size-3 text-white/70" />
          <span className="text-white text-xs font-semibold flex-1">WhatsApp</span>
          <span className="text-white/70 text-[10px]">9:41 AM</span>
        </div>

        {/* Chat area */}
        <div className="bg-[#ECE5DD] dark:bg-[#1a1a1a] min-h-[260px] p-3 relative">
          {/* Wallpaper dots pattern */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "20px 20px" }}
          />

          {/* Bubble */}
          <div className="relative max-w-[80%] ml-auto">
            <div className="bg-[#DCF8C6] dark:bg-[#005C4B] text-foreground rounded-tl-xl rounded-tr-sm rounded-b-xl px-3.5 py-2.5 shadow-sm">
              <pre className="text-[12px] leading-relaxed whitespace-pre-wrap font-sans break-words">
                {body || "Your message will appear here..."}
              </pre>
              <p className="text-[10px] text-right text-black/40 dark:text-white/40 mt-1">✓✓</p>
            </div>
          </div>
        </div>

        {/* Input bar */}
        <div className="bg-[#F0F0F0] dark:bg-[#1f2c34] px-3 py-2 flex items-center gap-2 border-t">
          <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-full px-3 py-1.5 text-[11px] text-muted-foreground">
            Type a message
          </div>
          <div className="size-8 rounded-full bg-[#075E54] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="size-4 fill-white" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
