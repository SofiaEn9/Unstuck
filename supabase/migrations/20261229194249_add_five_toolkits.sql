-- Add five toolkits: four for focus and wellbeing, one for communication.
insert into public.toolkits (id, slug, title, description, activity, minutes, overview, scenario, script, takeaway, sort_order, icon_key, category) values
  ('start', 'getting-started', 'Getting started when you’re stuck', 'Turn a task you keep putting off into one small first step.', 'The small start', 3, 'Putting a task off often means it feels too big, unclear or uncomfortable. Naming what is in the way and shrinking the first step can make it easier to begin.', 'A report has been on your list all week. Open the document and write three rough headings before you do anything else.', '“I’m starting with a rough outline. Could I show it to you early to check I’m on the right track?”', 'Make the first step small enough to do now.', 10, 'compass', 'Focus & wellbeing'),
  ('interruptions', 'handling-interruptions', 'Handling interruptions', 'Protect your focus and find your place again when you’re interrupted.', 'The return note', 3, 'Interruptions are part of most workdays, and some of them matter. Deciding what needs an answer now, and leaving yourself a note before you switch, can make it easier to pick up where you left off.', 'A colleague stops by with a question while you are checking figures. Note the row you are on, then agree on a time to talk.', '“I’m in the middle of something and want to give this my full attention. Can I come back to you at 2:00, or is it urgent?”', 'Leave yourself a note before you switch tasks.', 11, 'priority', 'Focus & wellbeing'),
  ('switch-off', 'switching-off-after-work', 'Switching off after work', 'Close your workday clearly so you can leave it behind.', 'The closing routine', 5, 'Unfinished tasks can stay on your mind after you stop working. Writing down what is open and deciding when you will return to it can help you step away.', 'You keep thinking about an unanswered email during dinner. Write down when you will reply tomorrow, then put the note away.', '“I’m finishing for today. I’ll pick this up first thing tomorrow.”', 'Put open tasks on paper so you don’t have to carry them.', 12, 'reset', 'Focus & wellbeing'),
  ('self-doubt', 'quieting-self-doubt', 'Quieting self-doubt', 'Look at the evidence when you feel you’re not good enough.', 'The evidence check', 5, 'Many people doubt themselves at work, especially in a new role or when they are learning something. Separating what you feel from what you know can give you a fairer picture and a useful next step.', 'You start a new role and everyone seems to know more than you. List what you have learned so far and choose one question to ask this week.', '“I’d like to do this well. What strengths do you see me bringing, and where should I focus on learning?”', 'A doubt is a feeling to check, not a fact to accept.', 13, 'confidence', 'Focus & wellbeing'),
  ('give-feedback', 'giving-feedback', 'Giving feedback', 'Share useful feedback with care, clarity and a specific example.', 'The feedback builder', 5, 'Useful feedback describes what happened and why it matters, then makes room for the other person’s view. Preparing one clear example can help you be both kind and direct.', 'A teammate’s handoff was missing the client’s deadline. Mention that example, explain the delay it caused and ask what would help next time.', '“I noticed a key detail was missing last time, and it cost us some time. How did it look from your side, and what would help next time?”', 'Describe the behavior and its effect, then ask for their view.', 14, 'feedback', 'Communication');
insert into public.toolkit_steps (toolkit_id, position, text) values
  ('start', 0, 'Name the task you are putting off and what makes it hard to begin.'),
  ('start', 1, 'Write a first step you could finish in two minutes, such as opening the file or writing a rough title.'),
  ('start', 2, 'Do that step now, then decide whether to continue or choose a time to return.'),
  ('interruptions', 0, 'Write down what you are working on and the very next thing you were about to do.'),
  ('interruptions', 1, 'List what usually interrupts you and mark what truly needs a quick answer.'),
  ('interruptions', 2, 'Choose one change for your next focus block, such as muting a channel or setting a time to reply.'),
  ('switch-off', 0, 'Write down everything still open, including small things you are trying to remember.'),
  ('switch-off', 1, 'Choose the first task for your next workday and note where to begin.'),
  ('switch-off', 2, 'Close your work apps and do one thing that marks the end of the day, such as tidying your desk or taking a short walk.'),
  ('self-doubt', 0, 'Write down the doubtful thought exactly as it sounds in your head.'),
  ('self-doubt', 1, 'List three facts about your work, such as a task you finished, a problem you solved or feedback you received.'),
  ('self-doubt', 2, 'Rewrite the thought so it fits the facts, then choose one thing to learn or ask about.'),
  ('give-feedback', 0, 'Write down one specific thing you saw or heard, without judging the person.'),
  ('give-feedback', 1, 'Add the effect it had on you, the team or the work.'),
  ('give-feedback', 2, 'Prepare a question or suggestion, then choose a private time to talk.');
insert into public.toolkit_tips (toolkit_id, position, title, text) values
  ('start', 0, 'Find the sticking point', 'Ask whether the task is unclear, too large or uncomfortable. Each one needs a different first step.'),
  ('start', 1, 'Allow a rough version', 'Give yourself permission to write a messy first draft. You can improve it once it exists.'),
  ('start', 2, 'Set a short limit', 'Work for five minutes, then check in with yourself. Stopping after that is still a start.'),
  ('interruptions', 0, 'Check the urgency', 'Ask when an answer is needed. Many requests can wait until you reach a natural stopping point.'),
  ('interruptions', 1, 'Make your focus time visible', 'Set a status or block your calendar, and say how to reach you if something is urgent.'),
  ('interruptions', 2, 'Group your replies', 'Where your role allows it, check messages at set times instead of as each one arrives.'),
  ('switch-off', 0, 'Set a finish line', 'Choose an end time and begin closing down ten minutes before it.'),
  ('switch-off', 1, 'Create some distance', 'Turn off work notifications or keep your work device out of sight, where your role allows it.'),
  ('switch-off', 2, 'Notice a pattern', 'If work regularly fills your evenings or affects your sleep, consider talking to your manager about workload or to a healthcare professional.'),
  ('self-doubt', 0, 'Keep a record', 'Save kind messages, finished work and problems you solved. Read them when doubt shows up.'),
  ('self-doubt', 1, 'Compare fairly', 'You see other people’s results, not their drafts or questions. Compare your work with where you started.'),
  ('self-doubt', 2, 'Talk to someone you trust', 'Ask a colleague or mentor how they see your work. If self-doubt is persistent or distressing, consider speaking with a healthcare professional.'),
  ('give-feedback', 0, 'Be timely', 'Share feedback while the example is still fresh, once you feel calm enough to talk.'),
  ('give-feedback', 1, 'Stay with one point', 'Choose the change that would help most. A long list is hard to act on.'),
  ('give-feedback', 2, 'Say what works too', 'Give specific, sincere praise when it is due, and not only to soften criticism.');
insert into public.practice_examples (toolkit_id, before_text, alternative, reflection) values
  ('start', '“I’ll start when I have a clear afternoon.”', 'You have a new project and no idea where it begins. List what you already know and turn the first gap into a question for the project lead.', 'What made the first step feel possible?'),
  ('interruptions', '“Sure, go ahead,” while losing track of what you were doing.', 'Chat messages keep arriving while you write a proposal. Mute what isn’t urgent and tell your team when you will reply.', 'Which interruptions could wait, and which needed you right away?'),
  ('switch-off', '“I’ll just check my messages one more time.”', 'You work from home and the day has no clear end. Pick a finish time, close your laptop and leave the space where you work.', 'What helped you feel that the workday was over?'),
  ('self-doubt', '“They’re going to find out I don’t belong here.”', 'You are asked to lead a project and feel you were chosen by mistake. Ask your manager which of your strengths they had in mind.', 'Which fact was easiest to overlook?'),
  ('give-feedback', '“You’re always so careless with details.”', 'A colleague’s notes left out a decision, and two people repeated the same work. Talk in private and agree on what to include from now on.', 'How did the other person respond, and what did you agree on?');
