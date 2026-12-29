"use client";
import { useState } from "react";
import Link from "next/link";
import type { ToolkitVideo } from "./toolkit-videos";

function focusPlayer(player: HTMLIFrameElement | null) {
  // The play button disappears when pressed, so keep keyboard users in place.
  player?.focus();
}

/** Contacts YouTube only after the visitor presses play. */
export function VideoEmbed({ video }: { video: ToolkitVideo }) {
  const [playing, setPlaying] = useState(false);
  const player = new URL("https://www.youtube-nocookie.com/embed/" + video.youtubeId);
  // Starts on the visitor's click, with captions on.
  player.search = new URLSearchParams({ autoplay: "1", cc_load_policy: "1", cc_lang_pref: "en", hl: "en", playsinline: "1", rel: "0" }).toString();
  return <section className="surface content-panel video-panel">
    <h2>{video.heading}</h2>
    <p>{video.summary}</p>
    <div className="video-frame">
      {playing
        // YouTube refuses to play without a referrer.
        ? <iframe ref={focusPlayer} src={player.href} title={video.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin"/>
        : <button type="button" className="video-play" onClick={() => setPlaying(true)}>
            <span className="video-play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
            <span><strong>Play video</strong> <span className="video-length">{video.length}</span></span>
          </button>}
    </div>
    <p className="video-note">Video by {video.creator}, with automatic captions. Playing it connects you to YouTube, which may collect data about your visit. <Link href="/privacy-policy#videos">Learn more</Link> or <a href={"https://www.youtube.com/watch?v=" + video.youtubeId}>watch on YouTube</a>.</p>
  </section>;
}
