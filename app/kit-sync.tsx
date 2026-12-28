"use client";

import { useEffect } from "react";
import { connectAccountKit, type SavedItem } from "./kit-store";
import { useTools } from "./toolkit-context";

// Hands the account's saved items to the kit. Items are null when logged out,
// or when they could not be loaded, and the kit then uses this browser only.
export function KitSync({ items }: { items: SavedItem[] | null }) {
  const tools = useTools();
  useEffect(() => { void connectAccountKit(items, tools); }, [items, tools]);
  return null;
}
