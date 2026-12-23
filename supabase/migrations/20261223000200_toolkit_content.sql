-- Toolkit content and its ordered instructions, tips and practice examples.
create table if not exists public.toolkits (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null,
  activity text not null,
  minutes integer not null check (minutes > 0),
  overview text not null,
  scenario text not null,
  script text not null,
  takeaway text not null,
  sort_order integer not null unique
);
create table if not exists public.toolkit_steps (
  toolkit_id text not null references public.toolkits(id) on delete cascade,
  position integer not null,
  text text not null,
  primary key (toolkit_id, position)
);
create table if not exists public.toolkit_tips (
  toolkit_id text not null references public.toolkits(id) on delete cascade,
  position integer not null,
  title text not null,
  text text not null,
  primary key (toolkit_id, position)
);
create table if not exists public.practice_examples (
  toolkit_id text primary key references public.toolkits(id) on delete cascade,
  before_text text not null,
  alternative text not null,
  reflection text not null
);
alter table public.toolkits enable row level security;
alter table public.toolkit_steps enable row level security;
alter table public.toolkit_tips enable row level security;
alter table public.practice_examples enable row level security;
revoke all on public.toolkits, public.toolkit_steps, public.toolkit_tips, public.practice_examples from anon, authenticated;
grant select on public.toolkits, public.toolkit_steps, public.toolkit_tips, public.practice_examples to service_role;

insert into public.toolkits (id, slug, title, description, activity, minutes, overview, scenario, script, takeaway, sort_order) values
('feedback', 'receiving-feedback', 'Receiving feedback', 'Take in feedback with clarity and turn it into a useful next step.', 'The feedback reflection', '5', 'Feedback can be useful even when it feels uncomfortable. Taking a moment to understand the specific example and its impact can help you decide what to do next.', 'A colleague says your update was hard to follow. Ask which part needed more context, then use that example to shape your next update.', '“Thanks for telling me. Could you share a specific example of where the update was unclear?”', 'Look for one specific observation you can act on.', '0'),
('meeting', 'preparing-for-meetings', 'Preparing for meetings', 'Walk into your next meeting with a clear purpose and a plan.', 'The meeting brief', '5', 'A little preparation helps everyone use meeting time well. Start with the purpose, identify the people who can help, and make the expected outcome clear.', 'You have a project meeting with several competing priorities. Write down the decision needed and send the two key questions in advance.', '“By the end of this meeting, can we agree on the next milestone and who will own it?”', 'A clear outcome helps you decide what belongs in the meeting.', '1'),
('reset', 'pause-and-reset', 'Pause & reset', 'Find a moment of calm and return to your work with fresh focus.', 'The two-minute reset', '2', 'A short pause can help you notice what you need before moving on. Try a comfortable grounding exercise between tasks or after a demanding interaction.', 'After a demanding call, take a brief pause before opening the next task. Notice your surroundings and choose one small action to restart.', '“I’m going to take two minutes to reset, then I’ll come back to this.”', 'A comfortable pause can help you choose your next step.', '2'),
('stress', 'managing-stress', 'Managing stress', 'Make space for frustration and identify what you can influence.', 'The control check', '5', 'Work pressure can build when demands feel difficult to meet. Noticing the sources of stress can help you choose a manageable action and identify where support or a change at work is needed.', 'Two deadlines land on the same day. List what you can influence and ask your manager to help clarify which deliverable takes priority.', '“I have capacity for one of these today. Which should I prioritize, and can we adjust the other deadline?”', 'Identify one change or source of support you can ask for.', '3'),
('conversation', 'difficult-conversations', 'Difficult conversations', 'Approach a tricky conversation with empathy, structure and confidence.', 'The conversation planner', '7', 'A difficult conversation may involve conflicting expectations, emotions or a sensitive issue. Preparing a clear opening and listening to the other person can help you work toward a constructive next step.', 'A teammate repeatedly interrupts you in meetings. Choose a private moment, describe a specific instance and ask how you can both make space to speak.', '“In yesterday’s meeting I was interrupted before I finished. Could we agree to let each other finish our points?”', 'Start with a concrete observation and invite the other person’s perspective.', '4'),
('boundary', 'setting-boundaries', 'Setting boundaries', 'Protect your capacity and communicate clear, workable limits.', 'The boundary builder', '5', 'A boundary makes your availability or capacity clear. Naming the limit and offering a realistic next step can help people plan with you.', 'A colleague asks for a same-day review while you are finishing a deadline. Explain when you can review it and ask whether that timing works.', '“I can review this tomorrow morning. If it needs to happen today, could we discuss what should move?”', 'State your limit clearly and offer an alternative when you can.', '5'),
('priority', 'prioritizing-tasks', 'Prioritizing tasks', 'Sort competing demands into a manageable order.', 'The priority sort', '5', 'When everything feels urgent, compare deadlines, impact and dependencies. Confirm trade-offs with the people affected.', 'A report and a client update are both due today. Check which blocks other work and agree on the order with your lead.', '“I can finish the update first or the report first. Which would have the greater impact today?”', 'Choose one next task using impact and deadlines.', '6'),
('help', 'asking-for-help', 'Asking for help', 'Explain a blocker and make a specific request for support.', 'The support request', '3', 'A useful request gives enough context for someone to understand the blocker and decide how to help.', 'You cannot finish a handoff because a requirement is unclear. Share what you tried and ask the project owner for clarification.', '“I’m blocked on the approval step. I checked the brief and need help confirming who signs off. Could you point me to the owner?”', 'Describe the blocker and ask for one specific kind of help.', '7'),
('confidence', 'communicating-with-confidence', 'Communicating with confidence', 'Share an idea clearly in meetings and everyday conversations.', 'The clear contribution', '3', 'A concise point, a reason and a clear invitation can make it easier to contribute even when you feel unsure.', 'In a planning meeting you spot a dependency. State the concern and suggest a quick check before the team commits.', '“One thing to consider is the approval timeline. Could we check it before we commit to Friday?”', 'Lead with your main point and give one supporting reason.', '8'),
('recovery', 'recovering-from-mistakes', 'Recovering from mistakes', 'Take responsibility and identify a practical repair.', 'The repair plan', '5', 'After a mistake, identify the impact, communicate with the people affected and choose a proportionate repair.', 'You sent an outdated document. Notify recipients, share the correct version and check whether anyone acted on the earlier copy.', '“I sent the earlier version by mistake. Here is the corrected file. Please let me know if the earlier version affected your work.”', 'Acknowledge the mistake and make the next corrective step clear.', '9')
on conflict (id) do nothing;
insert into public.toolkit_steps (toolkit_id, position, text) values
('feedback', '0', 'Write down the feedback as you heard it, using neutral words.'),
('feedback', '1', 'Separate the observation from your interpretation. What is one thing you could clarify?'),
('feedback', '2', 'Choose one small action and decide when to follow up.'),
('meeting', '0', 'Write the outcome you want from the meeting in one sentence.'),
('meeting', '1', 'List the two points or questions that matter most.'),
('meeting', '2', 'Note any decisions needed and share the context with attendees if useful.'),
('reset', '0', 'Set down your task and notice your feet on the floor.'),
('reset', '1', 'Take a few comfortable, unhurried breaths and look around you.'),
('reset', '2', 'Choose the smallest useful next step before returning to work.'),
('stress', '0', 'Name what is frustrating you in a sentence.'),
('stress', '1', 'Make two lists: what you can influence and what is outside your control.'),
('stress', '2', 'Pick one manageable action from the first list. Consider asking for support if needed.'),
('conversation', '0', 'Describe the situation using specific observations.'),
('conversation', '1', 'Write how it affected you and what you need.'),
('conversation', '2', 'Prepare an open question and a practical request, then choose a suitable time to talk.'),
('boundary', '0', 'Identify one request that exceeds your current capacity.'),
('boundary', '1', 'Write a clear limit in one sentence.'),
('boundary', '2', 'Add an alternative or ask for help negotiating priorities.'),
('priority', '0', 'List your three most pressing tasks.'),
('priority', '1', 'Compare deadlines, impact and dependencies.'),
('priority', '2', 'Choose the first task and tell anyone affected.'),
('help', '0', 'Write the blocker in one sentence.'),
('help', '1', 'Note what you have already tried.'),
('help', '2', 'Choose who to ask and specify the help you need.'),
('confidence', '0', 'Write your idea in one sentence.'),
('confidence', '1', 'Add the most relevant reason.'),
('confidence', '2', 'Practice saying it aloud and invite a response.'),
('recovery', '0', 'Describe what happened and its impact.'),
('recovery', '1', 'Identify the correction and who needs to know.'),
('recovery', '2', 'Choose one prevention step for next time.')
on conflict (toolkit_id, position) do nothing;
insert into public.toolkit_tips (toolkit_id, position, title, text) values
('feedback', '0', 'Make room to listen', 'Let the other person finish. If you need time to process, say you’ll reflect and arrange a follow-up.'),
('feedback', '1', 'Ask for an example', 'Try asking, “Could you walk me through a specific moment?” Look for the behavior and its impact.'),
('feedback', '2', 'Agree on a next step', 'Summarize what you heard and ask what improvement would look like. Choose an action you can review later.'),
('meeting', '0', 'Define the outcome', 'Decide whether the meeting should produce a decision, a plan or shared understanding. Consider whether an update could be shared in writing.'),
('meeting', '1', 'Share a short agenda', 'List the key topics, questions and time available. Send any essential background in advance.'),
('meeting', '2', 'Plan the follow-up', 'Leave time to recap decisions and assign owners and dates to next actions.'),
('reset', '0', 'Notice your surroundings', 'Look for three things you can see and notice the support of your chair or the floor.'),
('reset', '1', 'Let breathing stay comfortable', 'If it feels helpful, breathe gently without forcing a deeper breath. You can focus on sounds or objects instead.'),
('reset', '2', 'Return with intention', 'Name one task to do next. If you still need a break, give yourself space to take one when possible.'),
('stress', '0', 'Name the pressure', 'Write down what is happening and what feels difficult. Notice patterns such as workload, unclear priorities or conflict.'),
('stress', '1', 'Identify what you can influence', 'Choose one practical action, such as clarifying a deadline or asking which task takes priority.'),
('stress', '2', 'Bring in support', 'If stress persists or affects your health, consider speaking with a trusted manager, an employee support service or a healthcare professional.'),
('conversation', '0', 'Choose a suitable setting', 'Arrange a private time where possible. Consider whether a manager or HR should support the conversation, especially for formal concerns.'),
('conversation', '1', 'Describe the impact', 'Start with a specific observation and explain its effect. Avoid guessing the other person’s motives.'),
('conversation', '2', 'Invite their perspective', 'Ask an open question, listen to the response and agree on a realistic next step together.'),
('boundary', '0', 'Name your limit', 'Be specific about your availability, workload or decision-making scope.'),
('boundary', '1', 'Keep it brief', 'A short explanation is often enough. Repeat the limit calmly if needed.'),
('boundary', '2', 'Offer a choice', 'Suggest a realistic time, scope or alternative contact.'),
('priority', '0', 'List the demands', 'Write down tasks and their actual deadlines.'),
('priority', '1', 'Check dependencies', 'Notice which tasks unblock other people or decisions.'),
('priority', '2', 'Confirm trade-offs', 'Ask your lead to resolve competing priorities when needed.'),
('help', '0', 'Explain the context', 'Name the task and what is getting in the way.'),
('help', '1', 'Share what you tried', 'Mention the relevant checks so the other person can respond quickly.'),
('help', '2', 'Make a concrete ask', 'Ask for a decision, an example or a short conversation.'),
('confidence', '0', 'Lead with the point', 'Write your main idea in a single sentence.'),
('confidence', '1', 'Add one reason', 'Use a specific example or piece of context.'),
('confidence', '2', 'Invite discussion', 'Ask a question that helps others respond.'),
('recovery', '0', 'Check the impact', 'Find out who or what may be affected.'),
('recovery', '1', 'Communicate promptly', 'Own the error and share the correction when available.'),
('recovery', '2', 'Prevent a repeat', 'Choose one practical check to add to your workflow.')
on conflict (toolkit_id, position) do nothing;
insert into public.practice_examples (toolkit_id, before_text, alternative, reflection) values
('feedback', '“That’s unfair. I thought it was fine.”', 'Feedback about a presentation feels vague. Ask which slide or moment was difficult to follow.', 'What did you learn, and what will you try next time?'),
('meeting', '“Let’s just get everyone together and see what comes up.”', 'A status update has no clear decision. Send the update in writing and reserve meeting time for the open question.', 'What outcome would make this meeting worthwhile?'),
('reset', '“I have to keep going even though I can’t focus.”', 'You have two minutes between calls. Set down your screen, notice your surroundings and choose your next task.', 'What changed during the pause, if anything?'),
('stress', '“Everything is urgent. I’ll do it all somehow.”', 'A new request arrives during a busy day. Ask which existing deadline can move to make room.', 'What is one pressure you can influence or get support with?'),
('conversation', '“You never listen to me.”', 'A handoff keeps missing details. Describe a specific example and ask what would make the handoff clearer.', 'What did you hear from the other person, and what comes next?'),
('boundary', '“Sure, I’ll do it tonight,” despite a full schedule.', 'A request arrives after hours. Share your next available time and check whether it meets the need.', 'Which limit would make your workload more sustainable?'),
('priority', '“I’ll start with whichever message arrived last.”', 'Three tasks compete for attention. Identify the one that unblocks a teammate and confirm its priority.', 'What made your first task the most useful choice?'),
('help', '“I’m stuck. Can someone fix this?”', 'An unfamiliar process blocks a handoff. Explain what you checked and ask the owner for a specific example.', 'What information made your request easier to answer?'),
('confidence', '“Sorry, this might be silly, but…”', 'A timeline seems tight. State the dependency you noticed and invite the team to check it.', 'Which sentence communicated your point most clearly?'),
('recovery', '“It probably didn’t matter that I sent the wrong file.”', 'A deadline was shared incorrectly. Correct it promptly and check whether anyone needs help adjusting.', 'What simple check could prevent a repeat?')
on conflict (toolkit_id) do nothing;
