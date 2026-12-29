import type { IconName } from "../icons";

/** A plain string is a paragraph. */
export type GuideBlock =
  | string
  | { list: { title: string; text: string }[] }
  | { steps: string[] }
  | { table: { caption: string; columns: string[]; rows: string[][] } };

export type Guide = {
  slug: string;
  title: string;
  /** Shorter title for search results. " | Unstuck" is added to it. */
  searchTitle: string;
  /** Used in search results, so keep it under 160 characters. */
  description: string;
  summary: string;
  icon: IconName;
  art: "focus" | "sound" | "reset" | "communication" | "planning";
  /** Dates are YYYY-MM-DD. Change `updated` when the advice changes. */
  published: string;
  updated: string;
  answer: string;
  sections: { heading: string; blocks: GuideBlock[] }[];
  action: { heading: string; text: string; label: string; href: string };
  /** Toolkits to suggest. These toolkits also link back to the guide. */
  toolkitIds: string[];
  sources?: { label: string; href: string }[];
};

export const guides: Guide[] = [
  {
    slug: "25-vs-45-minute-focus-sessions",
    title: "25 vs 45-minute focus sessions: which should you use?",
    searchTitle: "25 vs 45-Minute Focus Sessions: Which Is Better?",
    description: "Use 25 minutes to get started or clear small tasks, and 45 for work that needs a warm-up. Compare both, then try each with a free focus timer.",
    summary: "How to match your timer to the task, and a simple way to find your own best length.",
    icon: "clock",
    art: "focus",
    published: "2026-12-29",
    updated: "2026-12-29",
    answer: "Choose 25 minutes when you’re struggling to start, feeling tired or working through small tasks. Choose 45 minutes when the work takes a while to get into, such as writing, analysis or coding. Neither length is proven to be best, so let the task decide.",
    sections: [
      {
        heading: "25 and 45 minutes compared",
        blocks: [
          { table: {
            caption: "How 25 and 45-minute focus sessions compare",
            columns: ["", "25 minutes", "45 minutes"],
            rows: [
              ["Good for", "Email, admin, reviews, getting started", "Writing, analysis, coding, planning"],
              ["Main strength", "Easy to commit to", "More time once you’re absorbed"],
              ["Main drawback", "Can cut you off mid-thought", "Harder to start and to protect"],
              ["Break to try", "About 5 minutes", "About 10 minutes"],
              ["Fits a day of", "Meetings with short gaps", "Longer open blocks"],
            ],
          } },
        ],
      },
      {
        heading: "What the research says",
        blocks: [
          "The 25-minute session comes from the Pomodoro Technique. It’s a handy convention rather than a scientific limit on attention.",
          "A 2025 study followed 94 university students through a two-hour study session. Some used 25-minute Pomodoro blocks, some set their break length by how long they had worked, and some took breaks whenever they liked. The groups did not differ overall in productivity or task completion.",
          "Tiredness did rise faster in the Pomodoro group than in the group choosing its own breaks. The study was small and only involved students, so treat it as a reason to experiment, not a rule.",
        ],
      },
      {
        heading: "Choose by situation",
        blocks: [
          { list: [
            { title: "You keep putting it off: 25", text: "A short session feels manageable. If 25 still feels like too much, start with 15." },
            { title: "You need time to load the problem into your head: 45", text: "If it takes ten minutes to find your place, a 25-minute timer leaves you only fifteen minutes of real progress." },
            { title: "You have a meeting in half an hour: 25", text: "Finish one contained piece of work and leave a few minutes to prepare." },
            { title: "Your energy is low: 25", text: "Shorter blocks give you more chances to stop and check how you’re doing." },
            { title: "You’re already in flow when the timer ends: keep going", text: "Reach a natural stopping point, write down your next step, then take a longer break." },
          ] },
        ],
      },
      {
        heading: "Find your own length in four sessions",
        blocks: [
          { steps: [
            "Pick one type of work you do often, such as writing reports.",
            "Do two sessions of 25 minutes and two of 45, at a similar time of day.",
            "After each one, note what you finished and how tired you feel from 1 to 5.",
            "Keep the length that gave you useful progress without draining you. Repeat for a different type of work if you like.",
          ] },
        ],
      },
    ],
    action: { heading: "Try both lengths now", text: "The focus timer has 15, 25 and 45-minute sessions, with optional background sounds.", label: "Open the focus timer", href: "/focus" },
    toolkitIds: ["priority", "reset"],
    sources: [
      { label: "Smits, Wenzel and de Bruin (2025), comparing self-regulated, Pomodoro and Flowtime breaks, Behavioral Sciences", href: "https://www.mdpi.com/2076-328X/15/7/861" },
    ],
  },
  {
    slug: "brown-noise-vs-rain-sounds-for-focus",
    title: "Brown noise vs rain sounds for focus",
    searchTitle: "Brown Noise vs Rain Sounds for Focus",
    description: "Brown noise is steady and good for covering chatter. Rain feels more natural. Compare the two, see what research shows, and play both for free.",
    summary: "One covers chatter, the other feels more natural. See which suits your workspace.",
    icon: "noise",
    art: "sound",
    published: "2026-12-29",
    updated: "2026-12-29",
    answer: "Try brown noise if voices or office sounds keep pulling you away, because it’s deep and even. Try rain if a constant hum bothers you and you’d like something more natural. If you already focus well in silence, you may not need either.",
    sections: [
      {
        heading: "Brown noise and rain compared",
        blocks: [
          { table: {
            caption: "How brown noise and rain sounds compare",
            columns: ["", "Brown noise", "Rain sounds"],
            rows: [
              ["What it’s like", "A deep, steady rumble", "A soft wash with light drops"],
              ["Variation", "Almost none", "Small, irregular changes"],
              ["Good for", "Open offices, nearby conversations", "Quiet rooms, reading, winding down"],
              ["Possible drawback", "Can feel heavy or dull", "Individual drops may catch your ear"],
            ],
          } },
        ],
      },
      {
        heading: "What the research says",
        blocks: [
          "There’s less evidence than the popularity of brown noise suggests. A 2024 review looked for studies on white, pink and brown noise and attention, and found none that tested brown noise.",
          "For white and pink noise, the review found a small benefit on tasks for children and young adults with ADHD or strong ADHD symptoms. For people without them, noise made performance slightly worse.",
          "So a sound that helps a colleague may distract you. Your own experience is a better guide than any claim that one noise boosts focus.",
        ],
      },
      {
        heading: "Choose by situation",
        blocks: [
          { list: [
            { title: "People are talking nearby: brown noise", text: "An even sound can make speech less noticeable. Raise it only until the words blur, not until they vanish." },
            { title: "Your room is too quiet: rain", text: "A little natural variation can take the edge off silence without asking for your attention." },
            { title: "You’re reading or writing something difficult: start with silence", text: "Add sound only if something around you is getting in the way." },
            { title: "Neither feels right: try waves or wind", text: "Both sit between the two, with a slow rise and fall." },
          ] },
        ],
      },
      {
        heading: "Test them fairly",
        blocks: [
          { steps: [
            "Choose one task and set a 15-minute timer.",
            "Play brown noise at a low, comfortable volume.",
            "Repeat with rain, then once with no sound.",
            "Keep whichever you noticed least. A good background sound is one you forget about.",
          ] },
          "Keep the volume low, especially with headphones, and stop if a sound feels uncomfortable.",
        ],
      },
    ],
    action: { heading: "Listen to both", text: "Play brown noise, soft rain, waves and more in your browser, with or without a timer.", label: "Open the focus sounds", href: "/focus" },
    toolkitIds: ["reset", "stress"],
    sources: [
      { label: "Nigg and colleagues (2024), review of white, pink and brown noise and attention, abstract on PubMed", href: "https://pubmed.ncbi.nlm.nih.gov/38428577/" },
      { label: "Summary of the same review on EurekAlert", href: "https://www.eurekalert.org/news-releases/1054233" },
    ],
  },
  {
    slug: "what-to-say-when-you-have-too-much-work",
    title: "What to say when your manager gives you too much work",
    searchTitle: "What to Say When You Have Too Much Work",
    description: "Ready-to-use phrases for telling your manager you have too much work, asking what to drop, and replying if they push back. For chat, email or a 1:1.",
    summary: "Phrases for a new request, an overloaded week and a manager who pushes back.",
    icon: "conversation",
    art: "communication",
    published: "2026-12-29",
    updated: "2026-12-29",
    answer: "Say what you’re already working on, then ask what should move. For example: “I’m working on the client report and the launch plan this week. If I take this on, which one should wait?” You’re giving your manager a choice to make, not a complaint or a flat no.",
    sections: [
      {
        heading: "Phrases for common situations",
        blocks: [
          { list: [
            { title: "A new task lands on a full week", text: "“I can do this. To finish it by Thursday, I’d need to move the report to next week. Does that work?”" },
            { title: "Everything is marked urgent", text: "“I have three things due Friday and time to do two of them well. Which two matter most?”" },
            { title: "You’re asked on the spot", text: "“Let me check what I have on, and I’ll tell you by 3 pm what’s realistic.”" },
            { title: "You’ve already said yes and it’s too much", text: "“I agreed to Friday, but I’ve looked at it again and I can’t do it properly by then. I can send a first draft on Friday or the full version on Tuesday. Which is more useful?”" },
            { title: "The overload never stops", text: "“My workload has been more than I can finish for the past month. Could we spend 20 minutes this week going through it and deciding what to drop, delay or share?”" },
          ] },
        ],
      },
      {
        heading: "Prepare in five minutes",
        blocks: [
          { steps: [
            "List what you’re working on, with a deadline and rough hours for each.",
            "Mark anything that blocks another person.",
            "Decide what you’d suggest moving, reducing or handing over.",
            "Write one opening sentence and say it aloud once.",
          ] },
          "The list does much of the work. Your manager may not know everything you’ve been given, especially if requests come from several people.",
        ],
      },
      {
        heading: "Small wording changes that help",
        blocks: [
          { table: {
            caption: "Phrases to swap when talking about workload",
            columns: ["Instead of", "Try", "Why"],
            rows: [
              ["“I’m swamped.”", "“I have about 50 hours of work due this week.”", "Specific and easier to act on"],
              ["“I can’t do that.”", "“I can do that if the report moves.”", "Shows the trade-off"],
              ["“Sorry, I’m just really busy.”", "“I can start this on Monday.”", "Clear, with no apology needed"],
              ["“It’s fine, I’ll manage.”", "“I can manage this week, but not every week.”", "Honest before it becomes a pattern"],
            ],
          } },
        ],
      },
      {
        heading: "If your manager pushes back",
        blocks: [
          { list: [
            { title: "“It all has to get done.”", text: "“Understood. In what order would you like it? I’ll start at the top and tell you on Wednesday how far I’ve got.”" },
            { title: "“Everyone is busy.”", text: "“I know, and I want to be useful to the team. That’s why I’d like to agree on what comes first.”" },
            { title: "“It’ll only take five minutes.”", text: "“It might. I’d like to do it properly, so can I look at it after the report goes out?”" },
          ] },
          "After you talk, send a short note with what you agreed. “Thanks for talking this through. I’ll finish the launch plan first and move the report to the 14th.”",
          "If nothing changes, or the workload is affecting your health, consider speaking with HR, an employee support service or a healthcare professional.",
        ],
      },
    ],
    action: { heading: "Write your own version", text: "Use the five-minute boundary builder to turn your situation into one clear sentence.", label: "Try the boundary exercise", href: "/toolkit/setting-boundaries" },
    toolkitIds: ["boundary", "stress", "conversation"],
  },
  {
    slug: "best-2-minute-resets-after-a-stressful-meeting",
    title: "The best 2-minute resets after a stressful meeting",
    searchTitle: "Best 2-Minute Resets After a Stressful Meeting",
    description: "Five quick ways to reset after a stressful meeting, matched to how you feel. No equipment needed, and most can be done at your desk.",
    summary: "Five short resets, matched to whether you feel tense, drained or stuck replaying it.",
    icon: "reset",
    art: "reset",
    published: "2026-12-29",
    updated: "2026-12-29",
    answer: "If you feel tense, walk for two minutes. If your mind keeps replaying the meeting, write down one fact and one next step. If you can’t leave your desk, breathe slowly and look around the room. Pick the one that fits how you feel and leave your inbox until afterward.",
    sections: [
      {
        heading: "Which reset fits right now?",
        blocks: [
          { table: {
            caption: "Two-minute resets by how you feel",
            columns: ["You feel", "Try", "Where"],
            rows: [
              ["Tense or angry", "A short walk", "Hallway, stairs or outside"],
              ["Stuck replaying it", "The two-line note", "At your desk"],
              ["Shaky or on edge", "Easy breathing", "Anywhere, unnoticed"],
              ["Scattered", "Look around the room", "Anywhere, unnoticed"],
              ["Drained", "Step away from screens", "By a window or the kitchen"],
            ],
          } },
        ],
      },
      {
        heading: "How to do each one",
        blocks: [
          { list: [
            { title: "A short walk", text: "Stand up and walk at an easy pace. Leave your phone behind so you don’t fill the gap with messages." },
            { title: "The two-line note", text: "Write one thing that was actually said, then one thing you’ll do about it. Leave out what you think people meant. When the replay starts again, you can point to the note." },
            { title: "Easy breathing", text: "Breathe in for about four seconds and out for about four. Don’t force it. If focusing on your breath feels uncomfortable, choose another reset." },
            { title: "Look around the room", text: "Name three things you can see and two you can hear. Feel your feet on the floor." },
            { title: "Step away from screens", text: "Get some water or look out of a window. Let yourself do nothing useful for two minutes." },
          ] },
        ],
      },
      {
        heading: "Does two minutes really help?",
        blocks: [
          "It can help with how you feel. A 2022 review combined 22 study samples on breaks of ten minutes or less. It found small improvements in energy and tiredness.",
          "It found no clear overall improvement in performance, and longer breaks tended to help performance more. After a very demanding meeting, take ten minutes or more if you can.",
        ],
      },
      {
        heading: "Before you go back to work",
        blocks: [
          { steps: [
            "Wait before replying to anyone from the meeting. If you must write something now, save it as a draft.",
            "Choose one small task you can finish in ten minutes.",
            "If something needs to be addressed, set a time for it so you can stop carrying it around.",
          ] },
          "If meetings with the same person or team often leave you feeling this way, the reset is only a patch. It may be time for a direct conversation, or for support from someone you trust, HR or a healthcare professional.",
        ],
      },
    ],
    action: { heading: "Take two minutes now", text: "Start a two-minute countdown with a breathing circle to follow and optional calming sounds.", label: "Start a quick reset", href: "/quick-reset" },
    toolkitIds: ["reset", "stress", "conversation"],
    sources: [
      { label: "Albulescu and colleagues (2022), review of micro-breaks, well-being and performance, PLOS ONE", href: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272460" },
    ],
  },
  {
    slug: "how-to-prioritize-when-everything-is-urgent",
    title: "How to prioritize when everything is urgent",
    searchTitle: "How to Prioritize When Everything Is Urgent",
    description: "When everything is urgent, ask three questions about each task to find what comes first. Includes a worked example and phrases for agreeing on it.",
    summary: "Three questions that separate real deadlines from loud ones, with a worked example.",
    icon: "priority",
    art: "planning",
    published: "2026-12-29",
    updated: "2026-12-29",
    answer: "Ask three questions about each task: what happens if it’s late, who is blocked without it, and is the deadline real? Start with the task that has the most serious consequence today. If two are tied, ask the person who owns them to choose.",
    sections: [
      {
        heading: "Sort your list in ten minutes",
        blocks: [
          { steps: [
            "Write everything down in one place, including the small things.",
            "Next to each task, write what happens if it isn’t done today. “Someone will be annoyed” and “we miss the filing date” are very different answers.",
            "Mark tasks that stop another person from working.",
            "Check any deadline you’re unsure of. Ask “What is this needed for, and when?”",
            "Pick one task to start. Then choose up to two more for today.",
            "Tell the people whose work will wait, and give them a new time.",
          ] },
        ],
      },
      {
        heading: "A worked example",
        blocks: [
          "It’s 9 am and four things are “urgent”. Here’s how the three questions sort them.",
          { table: {
            caption: "Four urgent tasks, sorted by consequence",
            columns: ["Task", "What the questions show", "Decision"],
            rows: [
              ["Fix an error in a client invoice", "Payment goes out at noon", "First"],
              ["Approve a colleague’s design", "They can’t continue without it", "Second, takes 10 minutes"],
              ["Finish slides for Thursday", "Real deadline, but not today", "This afternoon"],
              ["Reply to a “quick question” marked urgent", "No deadline when you ask", "Tomorrow, and say so"],
            ],
          } },
          "The design approval could also go first. It’s quick, and it frees someone else to work. Just make sure quick tasks don’t fill the time you need before noon.",
        ],
      },
      {
        heading: "Why everything feels urgent",
        blocks: [
          "Deadlines attract attention even when they don’t matter much. Across five experiments published in 2018, researchers found that people often chose tasks that only seemed urgent over tasks with a better payoff. They called this the mere urgency effect.",
          "Asking about consequences before you start helps you notice when a task is loud rather than important.",
        ],
      },
      {
        heading: "What to say when priorities clash",
        blocks: [
          { list: [
            { title: "To your manager", text: "“I can finish either the invoice or the slides by noon. I plan to do the invoice first because the payment goes out today. Do you agree?”" },
            { title: "To two people who both want to be first", text: "“You’ve both asked for this today and I can do one. Could you agree between you which goes first, or should I ask Sam?”" },
            { title: "To someone who has to wait", text: "“I’ve seen this and I’ll get to it tomorrow morning. If that causes a problem, tell me what it affects.”" },
          ] },
        ],
      },
      {
        heading: "If everything is urgent every week",
        blocks: [
          "Sorting helps you through a busy day. If the list is still impossible every week, the problem is the amount of work, not how you order it. Keep a note of what gets delayed and use it to talk about workload with your manager.",
        ],
      },
    ],
    action: { heading: "Sort your own list", text: "The five-minute priority sort walks you through your three most pressing tasks.", label: "Try the priority sort", href: "/toolkit/prioritizing-tasks" },
    toolkitIds: ["priority", "boundary", "stress"],
    sources: [
      { label: "Zhu, Yang and Hsee (2018), The Mere Urgency Effect, Journal of Consumer Research", href: "https://academic.oup.com/jcr/article-abstract/45/3/673/4847790" },
    ],
  },
];

export function findGuide(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}
