import type { Tool } from "./toolkit-data";

type ToolId=Tool["id"];
const related:Partial<Record<ToolId,ToolId[]>>={
 feedback:["conversation","confidence","self-doubt"],meeting:["priority","confidence"],
 reset:["stress","priority"],stress:["reset","boundary","switch-off"],
 conversation:["feedback","boundary","give-feedback"],boundary:["conversation","stress","interruptions"],
 priority:["start","meeting","help"],help:["confidence","priority"],
 confidence:["self-doubt","feedback","help"],recovery:["feedback","help","self-doubt"],
 start:["priority","help"],interruptions:["boundary","priority"],
 "switch-off":["stress","boundary"],"self-doubt":["confidence","feedback"],
 "give-feedback":["conversation","feedback"]
};
// Closest matches first, then the same category, then anything else.
export function relatedTools(tools:Tool[],tool:Tool,count=3) {
 const ids=related[tool.id]??[];
 const rank=(other:Tool)=>ids.includes(other.id)?ids.indexOf(other.id):tool.category&&other.category===tool.category?ids.length:ids.length+1;
 return tools.filter(other=>other.id!==tool.id).sort((a,b)=>rank(a)-rank(b)).slice(0,count);
}
// The order matches the headspace choices in the check-in.
const headspaceFit:ToolId[][]=[
 ["meeting","priority","confidence"],["priority","interruptions","reset","meeting"],
 ["reset","stress","conversation"],["reset","boundary","help","self-doubt","switch-off"],
 ["start","help","reset"]
];

export function recommendTool(tools:Tool[],situation:number,head:number,minutes:number) {
 const selected=tools[situation]??tools.find(t=>t.id==="reset")??tools[0];
 const preferred=headspaceFit[head]??[];
 const candidates=[selected,...(related[selected.id]??[]).flatMap(id=>tools.filter(t=>t.id===id))];
 // A related toolkit that suits the feeling can outrank the chosen situation, as
 // long as it does not cost the user a toolkit that fits their time.
 const score=(tool:Tool)=>
  (tool.id===selected.id?6:2)+(preferred.includes(tool.id)?5:0)+(tool.minutes<=minutes?3:0);
 const result=candidates.reduce((best,tool)=>score(tool)>score(best)?tool:best,selected);
 return {result,selected,index:tools.indexOf(result),selectedIndex:tools.indexOf(selected)};
}
