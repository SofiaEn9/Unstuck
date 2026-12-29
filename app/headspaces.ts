import type { Headspace } from "./progress/progress-model";
import type { IconName } from "./icons";

export const headspaces: { key: Headspace; label: string; hint: string; note: string; icon: IconName }[] = [
  { key: "steady", label: "Steady & Clear", hint: "Open and ready to move", note: "You have some clarity to work with, so this is a good moment to prepare.", icon: "compass" },
  { key: "scattered", label: "Scattered & Pulled", hint: "Too many tabs open at once", note: "With a lot pulling at you, take one step at a time and let the rest wait.", icon: "stress" },
  { key: "tense", label: "Tense & Guarded", hint: "Carrying frustration from a call", note: "You don’t have to respond right away. Let things settle before you begin.", icon: "conversation" },
  { key: "low", label: "Low & Drained", hint: "Running low, needing gentle pace", note: "Keep this light. The first step on its own is enough for now.", icon: "reset" },
  { key: "restless", label: "Restless & Stuck", hint: "Wanting to start, unsure where to begin", note: "Starting small counts. Try the first step and see what follows.", icon: "meeting" },
];
