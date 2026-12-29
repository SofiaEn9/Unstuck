"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";

const never = () => () => {};
const canUseShareMenu = () => typeof navigator.share === "function";

/** Plain links, so no social network is contacted until the visitor picks one. */
export function ShareLinks({ url, title, heading }: { url: string; title: string; heading: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const hasShareMenu = useSyncExternalStore(never, canUseShareMenu, () => false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.dispatchEvent(new CustomEvent("unstuck-feedback", { detail: "Link copied" }));
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setCopied(false);
        // Cleared so that copying again is announced again.
        window.dispatchEvent(new CustomEvent("unstuck-feedback", { detail: "" }));
      }, 3000);
    } catch {
      window.dispatchEvent(new CustomEvent("unstuck-problem", { detail: "The link couldn’t be copied. Copy it from your browser’s address bar instead." }));
    }
  }

  async function openShareMenu() {
    try {
      await navigator.share({ title, url });
    } catch (error) {
      // Closing the menu without sharing is not a problem.
      if (error instanceof DOMException && error.name === "AbortError") return;
      window.dispatchEvent(new CustomEvent("unstuck-problem", { detail: "The share menu couldn’t be opened. Try copying the link instead." }));
    }
  }

  const linkedIn = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url);
  const whatsApp = "https://wa.me/?text=" + encodeURIComponent(`${title} ${url}`);
  const email = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;

  return <section className="share-links">
    <h2>{heading}</h2>
    <ul>
      {/* New tabs keep an exercise or focus session in progress. */}
      <li><a className="action-secondary" href={linkedIn} target="_blank" rel="noopener noreferrer"><Icon name="linkedin"/>LinkedIn<span className="sr-only"> (opens in a new tab)</span></a></li>
      <li><a className="action-secondary" href={whatsApp} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp"/>WhatsApp<span className="sr-only"> (opens in a new tab)</span></a></li>
      <li><a className="action-secondary" href={email}><Icon name="mail"/>Email</a></li>
      <li><button type="button" className="action-secondary" onClick={copyLink}><Icon name={copied ? "check" : "link"}/>{copied ? "Link copied" : "Copy link"}</button></li>
      {hasShareMenu && <li><button type="button" className="action-secondary" onClick={openShareMenu}><Icon name="share"/>More options</button></li>}
    </ul>
  </section>;
}
