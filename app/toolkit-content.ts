import { cache } from "react";
import { unstable_cache } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { Tool } from "./toolkit-data";
import {
  isToolkitIcon,
  toolkitCacheTag,
  toolkitCategories,
  type ToolkitCategory,
  type ToolkitIcon,
} from "./toolkit-model";

type ToolkitRow = Omit<Tool, "steps" | "tips" | "icon" | "category"> & {
  sort_order: number;
  icon_key: ToolkitIcon;
  category: ToolkitCategory;
};
type StepRow = { toolkit_id: string; position: number; text: string };
type TipRow = StepRow & { title: string };
export type PracticeExample = {
  before: string;
  alternative: string;
  reflection: string;
};
type ExampleRow = {
  toolkit_id: string;
  before_text: string;
  alternative: string;
  reflection: string;
};

class SupabaseConnectionError extends Error {}

async function readTable<T>(table: string): Promise<T[]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase is not configured.");
  const endpoint = new URL("/rest/v1/" + table, url);
  endpoint.searchParams.set("select", "*");
  let response: Response;
  try {
    response = await fetch(endpoint, {
      headers: { apikey: key },
      cache: "no-store",
      redirect: "error",
    });
  } catch (cause) {
    unstable_rethrow(cause);
    throw new SupabaseConnectionError("Could not connect to Supabase.", {
      cause,
    });
  }
  if (!response.ok)
    throw new Error("Could not load " + table + " from Supabase.");
  return response.json() as Promise<T[]>;
}

async function loadToolkitContent() {
  const [rows, steps, tips, examples] = await Promise.all([
    readTable<ToolkitRow>("toolkits"),
    readTable<StepRow>("toolkit_steps"),
    readTable<TipRow>("toolkit_tips"),
    readTable<ExampleRow>("practice_examples"),
  ]);
  const ordered = <T extends StepRow>(items: T[], id: string) =>
    items
      .filter((item) => item.toolkit_id === id)
      .sort((a, b) => a.position - b.position);
  const tools: Tool[] = rows
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      icon: isToolkitIcon(row.icon_key) ? row.icon_key : "compass",
      category: toolkitCategories.includes(row.category)
        ? row.category
        : "Communication",
      activity: row.activity,
      minutes: row.minutes,
      overview: row.overview,
      scenario: row.scenario,
      script: row.script,
      takeaway: row.takeaway,
      steps: ordered(steps, row.id).map((step) => step.text),
      tips: ordered(tips, row.id).map((tip) => ({
        title: tip.title,
        text: tip.text,
      })),
    }));
  const practiceExamples: Record<string, PracticeExample> = {};
  for (const tool of tools) {
    const example = examples.find((item) => item.toolkit_id === tool.id);
    if (!example || !tool.steps.length || !tool.tips.length) {
      throw new Error("Incomplete toolkit content: " + tool.slug);
    }
    practiceExamples[tool.slug] = {
      before: example.before_text,
      alternative: example.alternative,
      reflection: example.reflection,
    };
  }
  return { tools, practiceExamples };
}

// Keep one complete copy between visits so pages do not wait for the database.
// Admin edits clear it right away. Changes made in Supabase itself show up
// after about five minutes.
const loadCachedToolkitContent = unstable_cache(
  loadToolkitContent,
  [toolkitCacheTag],
  { tags: [toolkitCacheTag], revalidate: 300 },
);

export const getToolkitContent = cache(async () => {
  try {
    return await loadCachedToolkitContent();
  } catch (error) {
    if (
      process.env.NODE_ENV !== "development" ||
      !(error instanceof SupabaseConnectionError)
    )
      throw error;
    console.warn(
      "Supabase is unreachable. Using the original toolkit content for local development.",
    );
    const [{ tools }, { practiceExamples }] = await Promise.all([
      import("./toolkit-data"),
      import("./practice-examples"),
    ]);
    return { tools, practiceExamples };
  }
});
