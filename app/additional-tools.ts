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
 },
 {
  id:"start",icon:"compass",category:"Focus & wellbeing",slug:"getting-started",title:"Getting started when you’re stuck",
  description:"Turn a task you keep putting off into one small first step.",
  activity:"The small start",minutes:3,
  overview:"Putting a task off often means it feels too big, unclear or uncomfortable. Naming what is in the way and shrinking the first step can make it easier to begin.",
  scenario:"A report has been on your list all week. Open the document and write three rough headings before you do anything else.",
  script:"“I’m starting with a rough outline. Could I show it to you early to check I’m on the right track?”",
  takeaway:"Make the first step small enough to do now.",
  tips:[{title:"Find the sticking point",text:"Ask whether the task is unclear, too large or uncomfortable. Each one needs a different first step."},{title:"Allow a rough version",text:"Give yourself permission to write a messy first draft. You can improve it once it exists."},{title:"Set a short limit",text:"Work for five minutes, then check in with yourself. Stopping after that is still a start."}],
  steps:["Name the task you are putting off and what makes it hard to begin.","Write a first step you could finish in two minutes, such as opening the file or writing a rough title.","Do that step now, then decide whether to continue or choose a time to return."]
 },
 {
  id:"interruptions",icon:"priority",category:"Focus & wellbeing",slug:"handling-interruptions",title:"Handling interruptions",
  description:"Protect your focus and find your place again when you’re interrupted.",
  activity:"The return note",minutes:3,
  overview:"Interruptions are part of most workdays, and some of them matter. Deciding what needs an answer now, and leaving yourself a note before you switch, can make it easier to pick up where you left off.",
  scenario:"A colleague stops by with a question while you are checking figures. Note the row you are on, then agree on a time to talk.",
  script:"“I’m in the middle of something and want to give this my full attention. Can I come back to you at 2:00, or is it urgent?”",
  takeaway:"Leave yourself a note before you switch tasks.",
  tips:[{title:"Check the urgency",text:"Ask when an answer is needed. Many requests can wait until you reach a natural stopping point."},{title:"Make your focus time visible",text:"Set a status or block your calendar, and say how to reach you if something is urgent."},{title:"Group your replies",text:"Where your role allows it, check messages at set times instead of as each one arrives."}],
  steps:["Write down what you are working on and the very next thing you were about to do.","List what usually interrupts you and mark what truly needs a quick answer.","Choose one change for your next focus block, such as muting a channel or setting a time to reply."]
 },
 {
  id:"switch-off",icon:"reset",category:"Focus & wellbeing",slug:"switching-off-after-work",title:"Switching off after work",
  description:"Close your workday clearly so you can leave it behind.",
  activity:"The closing routine",minutes:5,
  overview:"Unfinished tasks can stay on your mind after you stop working. Writing down what is open and deciding when you will return to it can help you step away.",
  scenario:"You keep thinking about an unanswered email during dinner. Write down when you will reply tomorrow, then put the note away.",
  script:"“I’m finishing for today. I’ll pick this up first thing tomorrow.”",
  takeaway:"Put open tasks on paper so you don’t have to carry them.",
  tips:[{title:"Set a finish line",text:"Choose an end time and begin closing down ten minutes before it."},{title:"Create some distance",text:"Turn off work notifications or keep your work device out of sight, where your role allows it."},{title:"Notice a pattern",text:"If work regularly fills your evenings or affects your sleep, consider talking to your manager about workload or to a healthcare professional."}],
  steps:["Write down everything still open, including small things you are trying to remember.","Choose the first task for your next workday and note where to begin.","Close your work apps and do one thing that marks the end of the day, such as tidying your desk or taking a short walk."]
 },
 {
  id:"self-doubt",icon:"confidence",category:"Focus & wellbeing",slug:"quieting-self-doubt",title:"Quieting self-doubt",
  description:"Look at the evidence when you feel you’re not good enough.",
  activity:"The evidence check",minutes:5,
  overview:"Many people doubt themselves at work, especially in a new role or when they are learning something. Separating what you feel from what you know can give you a fairer picture and a useful next step.",
  scenario:"You start a new role and everyone seems to know more than you. List what you have learned so far and choose one question to ask this week.",
  script:"“I’d like to do this well. What strengths do you see me bringing, and where should I focus on learning?”",
  takeaway:"A doubt is a feeling to check, not a fact to accept.",
  tips:[{title:"Keep a record",text:"Save kind messages, finished work and problems you solved. Read them when doubt shows up."},{title:"Compare fairly",text:"You see other people’s results, not their drafts or questions. Compare your work with where you started."},{title:"Talk to someone you trust",text:"Ask a colleague or mentor how they see your work. If self-doubt is persistent or distressing, consider speaking with a healthcare professional."}],
  steps:["Write down the doubtful thought exactly as it sounds in your head.","List three facts about your work, such as a task you finished, a problem you solved or feedback you received.","Rewrite the thought so it fits the facts, then choose one thing to learn or ask about."]
 },
 {
  id:"give-feedback",icon:"feedback",category:"Communication",slug:"giving-feedback",title:"Giving feedback",
  description:"Share useful feedback with care, clarity and a specific example.",
  activity:"The feedback builder",minutes:5,
  overview:"Useful feedback describes what happened and why it matters, then makes room for the other person’s view. Preparing one clear example can help you be both kind and direct.",
  scenario:"A teammate’s handoff was missing the client’s deadline. Mention that example, explain the delay it caused and ask what would help next time.",
  script:"“I noticed a key detail was missing last time, and it cost us some time. How did it look from your side, and what would help next time?”",
  takeaway:"Describe the behavior and its effect, then ask for their view.",
  tips:[{title:"Be timely",text:"Share feedback while the example is still fresh, once you feel calm enough to talk."},{title:"Stay with one point",text:"Choose the change that would help most. A long list is hard to act on."},{title:"Say what works too",text:"Give specific, sincere praise when it is due, and not only to soften criticism."}],
  steps:["Write down one specific thing you saw or heard, without judging the person.","Add the effect it had on you, the team or the work.","Prepare a question or suggestion, then choose a private time to talk."]
 }
];
