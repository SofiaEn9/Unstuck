import type { IconName } from "./icons";
import { additionalTools } from "./additional-tools";

export type Tool = {
 id: Extract<IconName, "feedback" | "meeting" | "reset" | "stress" | "conversation" | "boundary" | "priority" | "help" | "confidence" | "recovery">;
 slug: string;
 title: string;
 description: string;
 activity: string;
 minutes: number;
 steps: string[];
 overview: string;
 tips: {title: string; text: string}[];
 scenario: string;
 script: string;
 takeaway: string;
};

export const tools: Tool[] = [
 {
  id:"feedback", slug:"receiving-feedback", title:"Receiving feedback",
  scenario:"A colleague says your update was hard to follow. Ask which part needed more context, then use that example to shape your next update.",
  script:"“Thanks for telling me. Could you share a specific example of where the update was unclear?”",
  takeaway:"Look for one specific observation you can act on.",
  description:"Take in feedback with clarity and turn it into a useful next step.",
  activity:"The feedback reflection", minutes:5,
  steps:["Write down the feedback as you heard it, using neutral words.","Separate the observation from your interpretation. What is one thing you could clarify?","Choose one small action and decide when to follow up."],
  overview:"Feedback can be useful even when it feels uncomfortable. Taking a moment to understand the specific example and its impact can help you decide what to do next.",
  tips:[
   {title:"Make room to listen",text:"Let the other person finish. If you need time to process, say you’ll reflect and arrange a follow-up."},
   {title:"Ask for an example",text:"Try asking, “Could you walk me through a specific moment?” Look for the behavior and its impact."},
   {title:"Agree on a next step",text:"Summarize what you heard and ask what improvement would look like. Choose an action you can review later."}
  ],
 },
 {
  id:"meeting", slug:"preparing-for-meetings", title:"Preparing for meetings",
  scenario:"You have a project meeting with several competing priorities. Write down the decision needed and send the two key questions in advance.",
  script:"“By the end of this meeting, can we agree on the next milestone and who will own it?”",
  takeaway:"A clear outcome helps you decide what belongs in the meeting.",
  description:"Walk into your next meeting with a clear purpose and a plan.",
  activity:"The meeting brief", minutes:5,
  steps:["Write the outcome you want from the meeting in one sentence.","List the two points or questions that matter most.","Note any decisions needed and share the context with attendees if useful."],
  overview:"A little preparation helps everyone use meeting time well. Start with the purpose, identify the people who can help, and make the expected outcome clear.",
  tips:[
   {title:"Define the outcome",text:"Decide whether the meeting should produce a decision, a plan or shared understanding. Consider whether an update could be shared in writing."},
   {title:"Share a short agenda",text:"List the key topics, questions and time available. Send any essential background in advance."},
   {title:"Plan the follow-up",text:"Leave time to recap decisions and assign owners and dates to next actions."}
  ],
 },
 {
  id:"reset", slug:"pause-and-reset", title:"Pause & reset",
  scenario:"After a demanding call, take a brief pause before opening the next task. Notice your surroundings and choose one small action to restart.",
  script:"“I’m going to take two minutes to reset, then I’ll come back to this.”",
  takeaway:"A comfortable pause can help you choose your next step.",
  description:"Find a moment of calm and return to your work with fresh focus.",
  activity:"The two-minute reset", minutes:2,
  steps:["Set down your task and notice your feet on the floor.","Take a few comfortable, unhurried breaths and look around you.","Choose the smallest useful next step before returning to work."],
  overview:"A short pause can help you notice what you need before moving on. Try a comfortable grounding exercise between tasks or after a demanding interaction.",
  tips:[
   {title:"Notice your surroundings",text:"Look for three things you can see and notice the support of your chair or the floor."},
   {title:"Let breathing stay comfortable",text:"If it feels helpful, breathe gently without forcing a deeper breath. You can focus on sounds or objects instead."},
   {title:"Return with intention",text:"Name one task to do next. If you still need a break, give yourself space to take one when possible."}
  ],
 },
 {
  id:"stress", slug:"managing-stress", title:"Managing stress",
  scenario:"Two deadlines land on the same day. List what you can influence and ask your manager to help clarify which deliverable takes priority.",
  script:"“I have capacity for one of these today. Which should I prioritize, and can we adjust the other deadline?”",
  takeaway:"Identify one change or source of support you can ask for.",
  description:"Make space for frustration and identify what you can influence.",
  activity:"The control check", minutes:5,
  steps:["Name what is frustrating you in a sentence.","Make two lists: what you can influence and what is outside your control.","Pick one manageable action from the first list. Consider asking for support if needed."],
  overview:"Work pressure can build when demands feel difficult to meet. Noticing the sources of stress can help you choose a manageable action and identify where support or a change at work is needed.",
  tips:[
   {title:"Name the pressure",text:"Write down what is happening and what feels difficult. Notice patterns such as workload, unclear priorities or conflict."},
   {title:"Identify what you can influence",text:"Choose one practical action, such as clarifying a deadline or asking which task takes priority."},
   {title:"Bring in support",text:"If stress persists or affects your health, consider speaking with a trusted manager, an employee support service or a healthcare professional."}
  ],
 },
 {
  id:"conversation", slug:"difficult-conversations", title:"Difficult conversations",
  scenario:"A teammate repeatedly interrupts you in meetings. Choose a private moment, describe a specific instance and ask how you can both make space to speak.",
  script:"“In yesterday’s meeting I was interrupted before I finished. Could we agree to let each other finish our points?”",
  takeaway:"Start with a concrete observation and invite the other person’s perspective.",
  description:"Approach a tricky conversation with empathy, structure and confidence.",
  activity:"The conversation planner", minutes:7,
  steps:["Describe the situation using specific observations.","Write how it affected you and what you need.","Prepare an open question and a practical request, then choose a suitable time to talk."],
  overview:"A difficult conversation may involve conflicting expectations, emotions or a sensitive issue. Preparing a clear opening and listening to the other person can help you work toward a constructive next step.",
  tips:[
   {title:"Choose a suitable setting",text:"Arrange a private time where possible. Consider whether a manager or HR should support the conversation, especially for formal concerns."},
   {title:"Describe the impact",text:"Start with a specific observation and explain its effect. Avoid guessing the other person’s motives."},
   {title:"Invite their perspective",text:"Ask an open question, listen to the response and agree on a realistic next step together."}
  ],
 },
 ...additionalTools
];
