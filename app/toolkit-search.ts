import type { Tool } from "./toolkit-data";

function normalize(value: string) {
 return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function searchToolkits(tools: Tool[], query: string) {
 const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
 if (!terms.length) return tools;
 return tools.filter(tool => {
  const content = normalize([tool.title, tool.slug, tool.description, tool.category ?? "", tool.activity,
   tool.overview, tool.scenario, tool.script, tool.takeaway, ...tool.steps,
   ...tool.tips.flatMap(tip => [tip.title, tip.text])].join(" "));
  return terms.every(term => content.includes(term));
 });
}
