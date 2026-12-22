import type { Tool } from "./toolkit-data";

export const additionalTools: Tool[] = [
 {
  id:"boundary",slug:"setting-boundaries",title:"Setting boundaries",
  description:"Protect your capacity and communicate clear, workable limits.",
  activity:"The boundary builder",minutes:5,
  overview:"A boundary makes your availability or capacity clear. Naming the limit and offering a realistic next step can help people plan with you.",
  scenario:"A colleague asks for a same-day review while you are finishing a deadline. Explain when you can review it and ask whether that timing works.",
  script:"“I can review this tomorrow morning. If it needs to happen today, could we discuss what should move?”",
  takeaway:"State your limit clearly and offer an alternative when you can.",
  tips:[{title:"Name your limit",text:"Be specific about your availability, workload or decision-making scope."},{title:"Keep it brief",text:"A short explanation is often enough. Repeat the limit calmly if needed."},{title:"Offer a choice",text:"Suggest a realistic time, scope or alternative contact."}],
  steps:["Identify one request that exceeds your current capacity.","Write a clear limit in one sentence.","Add an alternative or ask for help negotiating priorities."]
 },
 {
  id:"priority",slug:"prioritizing-tasks",title:"Prioritizing tasks",
  description:"Sort competing demands into a manageable order.",
  activity:"The priority sort",minutes:5,
  overview:"When everything feels urgent, compare deadlines, impact and dependencies. Confirm trade-offs with the people affected.",
  scenario:"A report and a client update are both due today. Check which blocks other work and agree on the order with your lead.",
  script:"“I can finish the update first or the report first. Which would have the greater impact today?”",
  takeaway:"Choose one next task using impact and deadlines.",
  tips:[{title:"List the demands",text:"Write down tasks and their actual deadlines."},{title:"Check dependencies",text:"Notice which tasks unblock other people or decisions."},{title:"Confirm trade-offs",text:"Ask your lead to resolve competing priorities when needed."}],
  steps:["List your three most pressing tasks.","Compare deadlines, impact and dependencies.","Choose the first task and tell anyone affected."]
 },
 {
  id:"help",slug:"asking-for-help",title:"Asking for help",
  description:"Explain a blocker and make a specific request for support.",
  activity:"The support request",minutes:3,
  overview:"A useful request gives enough context for someone to understand the blocker and decide how to help.",
  scenario:"You cannot finish a handoff because a requirement is unclear. Share what you tried and ask the project owner for clarification.",
  script:"“I’m blocked on the approval step. I checked the brief and need help confirming who signs off. Could you point me to the owner?”",
  takeaway:"Describe the blocker and ask for one specific kind of help.",
  tips:[{title:"Explain the context",text:"Name the task and what is getting in the way."},{title:"Share what you tried",text:"Mention the relevant checks so the other person can respond quickly."},{title:"Make a concrete ask",text:"Ask for a decision, an example or a short conversation."}],
  steps:["Write the blocker in one sentence.","Note what you have already tried.","Choose who to ask and specify the help you need."]
 },
 {
  id:"confidence",slug:"communicating-with-confidence",title:"Communicating with confidence",
  description:"Share an idea clearly in meetings and everyday conversations.",
  activity:"The clear contribution",minutes:3,
  overview:"A concise point, a reason and a clear invitation can make it easier to contribute even when you feel unsure.",
  scenario:"In a planning meeting you spot a dependency. State the concern and suggest a quick check before the team commits.",
  script:"“One thing to consider is the approval timeline. Could we check it before we commit to Friday?”",
  takeaway:"Lead with your main point and give one supporting reason.",
  tips:[{title:"Lead with the point",text:"Write your main idea in a single sentence."},{title:"Add one reason",text:"Use a specific example or piece of context."},{title:"Invite discussion",text:"Ask a question that helps others respond."}],
  steps:["Write your idea in one sentence.","Add the most relevant reason.","Practice saying it aloud and invite a response."]
 },
 {
  id:"recovery",slug:"recovering-from-mistakes",title:"Recovering from mistakes",
  description:"Take responsibility and identify a practical repair.",
  activity:"The repair plan",minutes:5,
  overview:"After a mistake, identify the impact, communicate with the people affected and choose a proportionate repair.",
  scenario:"You sent an outdated document. Notify recipients, share the correct version and check whether anyone acted on the earlier copy.",
  script:"“I sent the earlier version by mistake. Here is the corrected file. Please let me know if the earlier version affected your work.”",
  takeaway:"Acknowledge the mistake and make the next corrective step clear.",
  tips:[{title:"Check the impact",text:"Find out who or what may be affected."},{title:"Communicate promptly",text:"Own the error and share the correction when available."},{title:"Prevent a repeat",text:"Choose one practical check to add to your workflow."}],
  steps:["Describe what happened and its impact.","Identify the correction and who needs to know.","Choose one prevention step for next time."]
 }
];
