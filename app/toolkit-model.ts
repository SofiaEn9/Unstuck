export const toolkitCacheTag = "toolkit-content";
export const toolkitIcons = ["feedback", "meeting", "reset", "stress", "conversation", "boundary", "priority", "help", "confidence", "recovery", "compass"] as const;
export type ToolkitIcon = typeof toolkitIcons[number];
export const toolkitCategories = ["Communication", "Planning & delivery", "Focus & wellbeing"] as const;
export type ToolkitCategory = typeof toolkitCategories[number];
export function isToolkitIcon(value: unknown): value is ToolkitIcon {
 return typeof value === "string" && (toolkitIcons as readonly string[]).includes(value);
}
export function toolIcon(tool: { id: string; icon?: ToolkitIcon }): ToolkitIcon {
 return tool.icon ?? (isToolkitIcon(tool.id) ? tool.id : "compass");
}
export type ToolkitDraft = {
 slug: string; title: string; description: string; activity: string; minutes: number;
 overview: string; scenario: string; script: string; takeaway: string;
 icon: ToolkitIcon; category: ToolkitCategory; steps: string[];
 tips: { title: string; text: string }[];
 example: { before: string; alternative: string; reflection: string };
};
export type ManagedToolkit = ToolkitDraft & { id: string; sort_order: number };
