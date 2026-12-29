export type ToolkitVideo = {
  /** The part after "v=" in a YouTube address. */
  youtubeId: string;
  heading: string;
  /** Names the player for screen readers. */
  title: string;
  /** Says what the video shows, for people who can't watch it. */
  summary: string;
  creator: string;
  /** Minutes and seconds. */
  length: string;
};

/** One optional video per toolkit, by toolkit id. */
export const toolkitVideos: Partial<Record<string, ToolkitVideo>> = {
  reset: {
    youtubeId: "AxlHI1kJOIU",
    heading: "Stretch at your desk",
    title: "Neck and shoulder stretches for working at a computer",
    summary: "A physical therapist demonstrates neck and shoulder stretches for after you’ve been working at a desk. Move gently, and stop if anything hurts.",
    creator: "Freedom Physical Therapy Services",
    length: "1:11",
  },
  "give-feedback": {
    youtubeId: "80chgXavudM",
    heading: "See it in a conversation",
    title: "Giving constructive feedback to a co-worker: role-play",
    summary: "Two people act out a conversation in which one gives a co-worker constructive feedback. Notice how the feedback is worded, and what you might say differently.",
    creator: "Xenium HR",
    length: "1:49",
  },
};
