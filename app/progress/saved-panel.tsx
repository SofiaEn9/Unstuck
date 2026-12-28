"use client";

import Link from "next/link";
import { useRef } from "react";
import { Icon } from "../icons";
import { toggleKit, useKit, useKitInAccount } from "../kit-store";
import { ScriptActions } from "../practice-interactions";
import { useTools } from "../toolkit-context";
import { toolIcon } from "../toolkit-model";

export function SavedPanel() {
  const tools = useTools();
  const { saved, scripts } = useKit();
  const inAccount = useKitInAccount();
  const heading = useRef<HTMLHeadingElement>(null);

  return <section id="saved" className="surface content-panel progress-saved">
    <h2 ref={heading} tabIndex={-1}>What I’ve saved</h2>
    {!saved.length && !scripts.length ? <p>Nothing saved yet. Choose Save on any toolkit and you’ll find it here.</p> : <p>{inAccount ? "Your saved toolkits and phrases are kept in your account, so you’ll find them wherever you log in." : "Your saved toolkits and phrases are kept in this browser. When you log in, they move to your account."}</p>}
    {saved.length > 0 && <><h3>Toolkits</h3>
      <ul className="progress-list skill-list">{saved.map(index => <li key={tools[index].id}>
        <span className="round-icon" aria-hidden="true"><Icon name={toolIcon(tools[index])}/></span>
        <div><Link href={"/toolkit/" + tools[index].slug}>{tools[index].title}</Link><p>{tools[index].activity} · {tools[index].minutes} min</p></div>
        <button type="button" className="text-button" aria-label={`Remove ${tools[index].title} from saved`} onClick={() => { if (toggleKit("saved", index, tools)) heading.current?.focus(); }}>Remove</button>
      </li>)}</ul></>}
    {scripts.length > 0 && <><h3>Phrases</h3>
      <ul className="progress-list">{scripts.map(index => <li key={tools[index].id}>
        <Link href={"/toolkit/" + tools[index].slug}>{tools[index].title}</Link>
        <p>{tools[index].script}</p>
        <ScriptActions script={tools[index].script} index={index} showSavedLink={false}/>
      </li>)}</ul></>}
    <p className="saved-browse"><Link className="action-primary" href="/tools">{saved.length || scripts.length ? "Find more tools" : "Browse tools to save"}</Link></p>
  </section>;
}
