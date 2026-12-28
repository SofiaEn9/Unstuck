import type { Headspace } from "./progress/progress-model";
import type { IconName } from "./icons";

export const headspaces: { key: Headspace; label: string; hint: string; icon: IconName }[] = [
  { key: "steady", label: "Steady & Clear", hint: "Open and ready to move", icon: "compass" },
  { key: "scattered", label: "Scattered & Pulled", hint: "Too many tabs open at once", icon: "stress" },
  { key: "tense", label: "Tense & Guarded", hint: "Carrying frustration from a call", icon: "conversation" },
  { key: "low", label: "Low & Drained", hint: "Running low, needing gentle pace", icon: "reset" },
  { key: "restless", label: "Restless & Stuck", hint: "Wanting to start, unsure where to begin", icon: "meeting" },
];
