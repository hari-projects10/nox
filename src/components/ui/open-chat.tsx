"use client";

import { MessageCircle } from "lucide-react";

import { openChat } from "@/lib/chat/open";

import { pill, PillChip } from "./pill";

/** A button that opens the assistant, wherever it is on the page. */
export function OpenChat({ children, className }: { children: string; className?: string }) {
  return (
    <button type="button" onClick={openChat} className={pill("solid", "md", className)}>
      {children}
      <PillChip icon={MessageCircle} turn={false} />
    </button>
  );
}
