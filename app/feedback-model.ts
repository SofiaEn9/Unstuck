export const feedbackKinds = { idea: "Idea", problem: "Problem", liked: "Something I liked" } as const;
export type FeedbackKind = keyof typeof feedbackKinds;
export type FeedbackStatus = "new" | "reviewed";
export const messageLimit = 2000;

export const isFeedbackKind = (value: unknown): value is FeedbackKind =>
 typeof value === "string" && Object.hasOwn(feedbackKinds, value);
export const isFeedbackStatus = (value: unknown): value is FeedbackStatus =>
 value === "new" || value === "reviewed";
