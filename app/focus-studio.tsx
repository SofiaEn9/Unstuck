"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { useTools } from "./toolkit-context";

const sounds=[
 {name:"Soft Rain",hint:"Filtered, steady noise",type:"rain"},
 {name:"Warm Hum",hint:"Low, soft tone",type:"hum"},
 {name:"Distant Wind",hint:"Slow, airy drift",type:"wind"},
 {name:"Quiet Room",hint:"Subtle room presence",type:"room"}
];
const intentions=["Drafting & writing","Clearing inbox","Deep thinking"];
function currentTime(){return Date.now();}
function fillNoise(data:Float32Array,wind:boolean){
 let last=0;
 for(let i=0;i<data.length;i++){const white=Math.random()*2-1;last=(last+.025*white)/1.025;data[i]=wind?last*5:white*.45;}
}
function chime(context:AudioContext) {
 const oscillator=context.createOscillator(),gain=context.createGain(),now=context.currentTime;
 oscillator.type="sine";oscillator.frequency.setValueAtTime(660,now);oscillator.frequency.setValueAtTime(880,now+.18);
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.12,now+.04);gain.gain.exponentialRampToValueAtTime(.001,now+.8);
 oscillator.connect(gain);gain.connect(context.destination);oscillator.start(now);oscillator.stop(now+.85);
 oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
}
export function FocusStudio({resetMode=false,embedded=false}:{resetMode?:boolean;embedded?:boolean}) {
 const tools=useTools();
 const meetingTool=tools.find(tool=>tool.id==="meeting");
 const resetTool=tools.find(tool=>tool.id==="reset");
 const initial=resetMode?2:25;
 const [minutes,setMinutes]=useState(initial);
 const [remaining,setRemaining]=useState(initial*60);
 const [running,setRunning]=useState(false);
 const [intention,setIntention]=useState(0);
 const [sound,setSound]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [volume,setVolume]=useState(35);
 const [ring,setRing]=useState(true);
 const [finished,setFinished]=useState(false);
 const deadline=useRef(0);
 const audio=useRef<AudioContext|null>(null);
 const source=useRef<AudioNode[]>([]);
 const volumeNode=useRef<GainNode|null>(null);
 const ringRef=useRef(true);
 function context(){
  if(!audio.current||audio.current.state==="closed")audio.current=new AudioContext();
  if(audio.current.state==="suspended")void audio.current.resume();
  return audio.current;
 }
 function stopSound(){
  source.current.forEach(n=>{try{if(n instanceof AudioBufferSourceNode||n instanceof OscillatorNode)n.stop();n.disconnect();}catch{}});
  source.current=[];volumeNode.current=null;
 }
 function playSound(index:number,level:number){
  const ctx=context();stopSound();
  const gain=ctx.createGain();gain.gain.value=level/100*.22;gain.connect(ctx.destination);volumeNode.current=gain;
  const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=[1400,180,650,450][index];filter.connect(gain);
  if(index===1){
   const osc=ctx.createOscillator();osc.type="sine";osc.frequency.value=110;osc.connect(filter);osc.start();source.current=[osc,filter,gain];
  }else{
   const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);
   fillNoise(data,index===2);
   const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.connect(filter);noise.start();source.current=[noise,filter,gain];
  }
 }
 useEffect(()=>()=>{source.current.forEach(n=>{try{if(n instanceof AudioBufferSourceNode||n instanceof OscillatorNode)n.stop();n.disconnect();}catch{}});if(audio.current&&audio.current.state!=="closed")void audio.current.close();},[]);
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
 function toggleSound(){if(playing){stopSound();setPlaying(false);}else{playSound(sound,volume);setPlaying(true);}}
 function selectSound(i:number){setSound(i);if(playing)playSound(i,volume);}
 const percent=remaining/(minutes*60)*100;
 const Wrapper=embedded?"section":"main";
 return <Wrapper className={embedded?"focus-page embedded-focus":"site-width inner-page focus-page"} aria-label={embedded?"Focus countdown and ambient sound":undefined}>
  {!embedded&&<section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>{resetMode?"Quick Reset":"Focus Timer & Ambient Sound"}</div>
   <h1>{resetMode?"A quiet moment to reset.":"Settle into one clear block of work."}</h1>
   <p>{resetMode?"Take a two-minute pause, notice your surroundings, and choose your next small step.":"Pair a quiet countdown with gentle ambient soundscapes, designed to hold your attention without harsh alerts or clutter."}</p>
  </section>}
  <div className="home-workspace focus-grid">
   <section className="surface focus-panel">
    <div className="panel-heading"><div><p className="mono accent">{running?"Focus in progress":finished?"Complete":"Deep Focus · Ready"}</p><h2>{resetMode?"Reset Countdown":"Focus Countdown"}</h2></div>
     <div className="preset-list">{[15,25,45,2].map(n=><button key={n} className={"chip "+(minutes===n?"selected":"")} aria-pressed={minutes===n} onClick={()=>resetTimer(n)}>{n}m</button>)}</div>
    </div>
    <div className="timer-stage">
     <div className="timer-ring" style={{background:`conic-gradient(transparent ${percent}%, #e2dff1 ${percent}% 100%), conic-gradient(#82a9ed, #b7a3e8 50%, #efac83 100%)`}}><div className="timer-face">
      <span className="timer-value" role="timer">{String(Math.floor(remaining/60)).padStart(2,"0")}:{String(remaining%60).padStart(2,"0")}</span>
      <span className="mono"><i className="lime-dot"/>{intentions[intention]}</span>
     </div></div>
     <div className="preset-list">{intentions.map((v,i)=><button key={v} className={"chip "+(i===intention?"selected":"")} aria-pressed={i===intention} onClick={()=>setIntention(i)}>{v}</button>)}</div>
    </div>
    <div className="panel-actions"><button className="action-primary" onClick={toggleTimer}>{running?"Pause":remaining<minutes*60&&remaining>0?"Resume":"Start Focus"}</button>
     <button className="action-secondary" onClick={()=>resetTimer()}>Reset</button>
     <label className="chime-toggle"><input type="checkbox" checked={ring} onChange={e=>{setRing(e.target.checked);ringRef.current=e.target.checked;}}/> Soft chime at end</label>
    </div>
    {finished&&<p role="status" className="muted">Your countdown is complete.</p>}
   </section>
   <section className="surface sound-panel"><div className="panel-heading"><div><h2>Ambient Sound</h2><p className="muted">Layer gentle room textures</p></div><span className="chip"><i className="lime-dot"/>{playing?"Playing":"Ready"}</span></div>
    <div className="sound-list">{sounds.map((s,i)=><button key={s.type} className={"sound-choice "+(sound===i?"selected":"")} aria-pressed={sound===i} onClick={()=>selectSound(i)}>
     <span className="round-icon" aria-hidden="true"><Icon name={i===0?"reset":i===1?"stress":i===2?"compass":"meeting"}/></span><span><strong>{s.name}</strong><small>{s.hint}</small></span>
    </button>)}</div>
    <div className="sound-controls"><label>Volume <input type="range" min="0" max="100" value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);if(volumeNode.current)volumeNode.current.gain.value=v/100*.22;}}/></label>
     <button className="action-secondary" onClick={toggleSound}>{playing?"Stop sound":"Play sound"}</button></div>
   </section>
  </div>
  {!embedded&&<section className="library-section"><h2>Bookend your focus block</h2><p className="section-lead">Small rituals before and after a timer keep your attention clear.</p>
   <div className="two-cards">{meetingTool&&<Link href={"/toolkit/"+meetingTool.slug} className="surface mini-card"><span className="lime-arrow"><Icon name="arrow"/></span><h3>{meetingTool.title}</h3><p>{meetingTool.description}</p></Link>}
   {resetTool&&<Link href={"/toolkit/"+resetTool.slug} className="surface mini-card"><span className="lime-arrow"><Icon name="arrow"/></span><h3>{resetTool.title}</h3><p>{resetTool.description}</p></Link>}</div>
  </section>}
 </Wrapper>;
}
