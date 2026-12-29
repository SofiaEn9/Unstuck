"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { chime, sounds, startSound, type PlayingSound } from "./ambient-sounds";
import { Icon } from "./icons";
import { useTools } from "./toolkit-context";

const intentions=["Drafting & writing","Clearing inbox","Deep thinking"];
const breathSeconds=4;
const modes={
 focus:{
  presets:[15,25,45],initial:25,pill:"Focus Timer & Ambient Sound",title:"Settle into one clear block of work.",
  lead:"Pair a quiet countdown with gentle ambient soundscapes, designed to hold your attention without harsh alerts or clutter.",
  heading:"Focus Countdown",ready:"Ready when you are",running:"Focus in progress",paused:"Paused",done:"Complete",start:"Start focus",finished:"Your countdown is complete.",
 },
 reset:{
  presets:[1,2,5],initial:2,pill:"Quick Reset",title:"A quiet moment to reset.",
  lead:"Take a short pause, notice your surroundings, and choose your next small step.",
  heading:"Take a breather",ready:"Ready when you are",running:"On a break",paused:"Paused",done:"Break complete",start:"Start break",finished:"Your break is complete. What is one small thing to do next?",
 },
};
function currentTime(){return Date.now();}
export function FocusStudio({resetMode=false,children}:{resetMode?:boolean;children?:ReactNode}) {
 const mode=resetMode?modes.reset:modes.focus;
 const tools=useTools();
 const meetingTool=tools.find(tool=>tool.id==="meeting");
 const resetTool=tools.find(tool=>tool.id==="reset");
 const [minutes,setMinutes]=useState(mode.initial);
 const [remaining,setRemaining]=useState(mode.initial*60);
 const [running,setRunning]=useState(false);
 const [intention,setIntention]=useState(0);
 const [playing,setPlaying]=useState<number|null>(null);
 const [volume,setVolume]=useState(50);
 const [ring,setRing]=useState(true);
 const [finished,setFinished]=useState(false);
 const deadline=useRef(0);
 const audio=useRef<AudioContext|null>(null);
 const current=useRef<PlayingSound|null>(null);
 const ringRef=useRef(true);
 function context(){
  if(!audio.current||audio.current.state==="closed")audio.current=new AudioContext();
  if(audio.current.state==="suspended")void audio.current.resume();
  return audio.current;
 }
 useEffect(()=>()=>{if(audio.current&&audio.current.state!=="closed")void audio.current.close();},[]);
 useEffect(()=>{
  if(!running)return;
  const tick=()=>{
   const seconds=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));setRemaining(seconds);
   if(seconds===0){setRunning(false);setFinished(true);if(ringRef.current&&audio.current?.state==="running")chime(audio.current);}
  };
  const id=window.setInterval(tick,200);return ()=>window.clearInterval(id);
 },[running]);
 function toggleTimer(){
  if(running){setRunning(false);return;}
  if(ring)context();
  const seconds=remaining>0?remaining:minutes*60;
  setRemaining(seconds);deadline.current=currentTime()+seconds*1000;setFinished(false);setRunning(true);
 }
 function resetTimer(n=minutes){setRunning(false);setMinutes(n);setRemaining(n*60);setFinished(false);}
 function toggleSound(i:number){
  current.current?.stop();current.current=null;
  if(playing===i){setPlaying(null);return;}
  current.current=startSound(context(),sounds[i].type,volume);
  setPlaying(i);
 }
 const elapsed=minutes*60-remaining;
 const percent=remaining/(minutes*60)*100;
 const paused=!running&&remaining>0&&(elapsed>0);
 const breathing=resetMode&&(running||paused);
 const caption=!resetMode?intentions[intention]:finished?"Well done":!breathing?"Breathe easily":Math.floor(elapsed/breathSeconds)%2===0?"Breathe in":"Breathe out";
 return <main className="site-width inner-page focus-page">
  <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>{mode.pill}</div>
   <h1>{mode.title}</h1>
   <p>{mode.lead}</p>
  </section>
  <div className="home-workspace focus-grid">
   <section className="surface focus-panel">
    <div className="panel-heading"><div><p className="mono accent">{running?mode.running:finished?mode.done:paused?mode.paused:mode.ready}</p><h2>{mode.heading}</h2></div>
     <div className="preset-list" role="group" aria-label="Countdown length">{mode.presets.map(n=><button key={n} className={"chip "+(minutes===n?"selected":"")} aria-pressed={minutes===n} aria-label={n+(n===1?" minute":" minutes")} onClick={()=>resetTimer(n)}>{n} min</button>)}</div>
    </div>
    <div className="timer-stage">
     <div className={"timer-ring"+(breathing?" is-breathing":"")+(paused?" is-paused":"")} style={{background:`conic-gradient(transparent ${percent}%, #e2dff1 ${percent}% 100%), conic-gradient(#82a9ed, #b7a3e8 50%, #efac83 100%)`}}><div className="timer-face">
      <span className="timer-value" role="timer">{String(Math.floor(remaining/60)).padStart(2,"0")}:{String(remaining%60).padStart(2,"0")}</span>
      <span className="timer-caption">{caption}</span>
     </div></div>
     {resetMode?<p className="muted timer-hint">Follow the circle if it helps, or simply breathe at your own pace.</p>:
      <div className="preset-list" role="group" aria-label="What are you working on?">{intentions.map((v,i)=><button key={v} className={"chip "+(i===intention?"selected":"")} aria-pressed={i===intention} onClick={()=>setIntention(i)}>{v}</button>)}</div>}
    </div>
    <div className="panel-actions"><button className="action-primary" onClick={toggleTimer}>{running?"Pause":paused?"Resume":mode.start}</button>
     <button className="action-secondary" onClick={()=>resetTimer()}>Reset</button>
     <label className="chime-toggle"><input type="checkbox" checked={ring} onChange={e=>{setRing(e.target.checked);ringRef.current=e.target.checked;}}/> Soft chime at end</label>
    </div>
    {finished&&<p role="status" className="muted timer-finished">{mode.finished}</p>}
   </section>
   <section className="surface sound-panel"><div><h2>Ambient Sound</h2><p className="muted">Choose a sound to play it. Choose it again to stop.</p></div>
    <div className="sound-list">{sounds.map((s,i)=><button key={s.type} className={"sound-choice "+(playing===i?"selected":"")} aria-pressed={playing===i} onClick={()=>toggleSound(i)}>
     <span className="round-icon" aria-hidden="true"><Icon name={s.icon}/></span><span><strong>{s.name}</strong><small>{playing===i?"Playing":s.hint}</small></span>
    </button>)}</div>
    <div className="sound-controls"><label>Volume <input type="range" min="0" max="100" value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);current.current?.setVolume(v);}}/></label></div>
   </section>
  </div>
  <section className="library-section"><h2>{resetMode?"When you’re ready to return":"Bookend your focus block"}</h2><p className="section-lead">{resetMode?"Carry the calm into whatever comes next.":"Small rituals before and after a timer keep your attention clear."}</p>
   <div className="two-cards">{meetingTool&&<Link href={"/toolkit/"+meetingTool.slug} className="surface mini-card"><span className="lime-arrow"><Icon name="arrow"/></span><h3>{meetingTool.title}</h3><p>{meetingTool.description}</p></Link>}
   {resetTool&&<Link href={"/toolkit/"+resetTool.slug} className="surface mini-card"><span className="lime-arrow"><Icon name="arrow"/></span><h3>{resetTool.title}</h3><p>{resetTool.description}</p></Link>}</div>
  </section>
  {children}
 </main>;
}
