"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { useTools } from "./toolkit-context";
import { toolIcon } from "./toolkit-model";
import { searchToolkits } from "./toolkit-search";

export function ToolSearchDialog() {
 const tools = useTools();
 const dialog = useRef<HTMLDialogElement>(null);
 const trigger = useRef<HTMLButtonElement>(null);
 const input = useRef<HTMLInputElement>(null);
 const [query, setQuery] = useState("");
 const results = searchToolkits(tools, query);
 const visible = query.trim() ? results : results.slice(0, 5);

 function open() {
  // Cleared here, not on close, so the results stay still while the box fades out.
  setQuery("");
  dialog.current?.showModal();
  input.current?.focus();
 }
 function close() { dialog.current?.close(); }
 return <>
  <button ref={trigger} type="button" className="header-search" aria-label="Search tools" aria-haspopup="dialog" onClick={open}>
   <Icon name="search"/>
  </button>
  <dialog ref={dialog} className="tool-search-dialog" aria-labelledby="tool-search-title"
   onClose={() => trigger.current?.focus()}
   onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
   }}>
   <div className="tool-search-heading"><h2 id="tool-search-title">Search tools</h2>
    <button type="button" className="header-search" aria-label="Close search" onClick={close}><Icon name="close"/></button>
   </div>
   <label className="tool-search-label" htmlFor="tool-search-input">Find a toolkit</label>
   <div className="tool-search-input-wrap"><Icon name="search"/><input ref={input} id="tool-search-input" type="search" value={query}
    placeholder="Try feedback, focus or meetings" onChange={event => setQuery(event.target.value)}/></div>
   <p className="mono tool-search-count" role="status">{query.trim() ? `${results.length} ${results.length === 1 ? "toolkit" : "toolkits"} found` : "Explore toolkits"}</p>
   {visible.length ? <ul className="tool-search-results">{visible.map(tool => <li key={tool.id}>
    <Link href={`/toolkit/${tool.slug}`} onClick={close}>
     <span className="round-icon"><Icon name={toolIcon(tool)}/></span>
     <span><strong>{tool.title}</strong><small>{tool.description}</small></span><Icon name="arrow"/>
    </Link>
   </li>)}</ul> : <p className="muted">No matching tools. Try a different word.</p>}
   <Link className="text-button tool-search-all" href="/tools" onClick={close}>Browse all tools</Link>
  </dialog>
 </>;
}
