"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmSubscription } from "./actions";

export function ConfirmForm({ token }: { token: string }) {
 const [state, action, pending] = useActionState(confirmSubscription, "idle");
 if (state === "confirmed") return <div role="status"><p>You’re subscribed. Thanks for joining the Unstuck newsletter!</p><Link className="action-primary" href="/tools">Explore all tools</Link></div>;
 if (state === "invalid") return <p role="alert">This link has expired or was already used. If you’re not subscribed yet, sign up again.</p>;
 return <form action={action}>
  <input type="hidden" name="token" value={token}/>
  <button className="action-primary" type="submit" disabled={pending}>{pending ? "Confirming…" : "Confirm subscription"}</button>
  {state === "error" && <p role="alert">We couldn’t confirm your subscription. Please try again.</p>}
 </form>;
}
