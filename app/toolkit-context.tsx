"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Tool } from "./toolkit-data";

const ToolkitContext = createContext<Tool[] | null>(null);
export function ToolkitProvider({ tools, children }: { tools: Tool[]; children: ReactNode }) {
 return <ToolkitContext.Provider value={tools}>{children}</ToolkitContext.Provider>;
}
export function useTools() {
 const tools = useContext(ToolkitContext);
 if (!tools) throw new Error("ToolkitProvider is required.");
 return tools;
}
