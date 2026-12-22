"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { tools } from "./toolkit-data";
import { Icon } from "./icons";

const moods = [
 {label:"Stuck / Blocked",emoji:"⚡",tool:2,action:"The 2-Minute First Step",prompt:"Stuck on a task? Give yourself permission to write a bad draft. Open your workspace and type just three messy sentences without editing. Start small.",minutes:2},
 {label:"Mental Fog / Low Energy",emoji:"☁️",tool:2,action:"A Gentle Reset",prompt:"Step away from the screen, notice your surroundings and choose one small task to return to.",minutes:2},
 {label:"Needs a Micro-break",emoji:"☕",tool:2,action:"The Two-Minute Reset",prompt:"Set your work aside for a moment. Notice your feet on the floor, breathe comfortably and look around you.",minutes:2},
 {label:"Morning Kickoff",emoji:"🌅",tool:1,action:"The Morning Brief",prompt:"Write down your most important outcome for today. Identify the first action and any meeting or decision you need to prepare for.",minutes:5},
 {label:"End of Day Wrap",emoji:"🌙",tool:3,action:"The Closing Check",prompt:"Write tomorrow’s top priority, note anything you can influence and set aside one unfinished concern until your next workday.",minutes:5}
];
const extra = [
 {title:"The Feedback Reflection",description:"Turn a piece of feedback into one clear next step.",tag:"Reflection",tool:0},
 {title:"The Meeting Brief",description:"Set an outcome and prepare the questions that matter.",tag:"Planning",tool:1},
 {title:"The Control Check",description:"Sort what you can influence and choose a manageable action.",tag:"Activity",tool:3},
 {title:"The Conversation Planner",description:"Prepare a thoughtful opening for a difficult conversation.",tag:"Planning",tool:4},
 {title:"The Two-Minute Reset",description:"Take a short grounding pause between tasks.",tag:"Micro-break",tool:2}
];
const checklist=["Write tomorrow’s top priority","Close unused tabs","Take a comfortable breath"];
const questions=[{title:"What are you navigating today?",options:tools.map(t=>t.title)},{title:"How are you feeling about it?",options:["A little unsure","Overwhelmed or frustrated","Ready to take action"]},{title:"How much time do you have?",options:["2 minutes","5 minutes","10 minutes"]}];

export default function Home() {
 const [mood,setMood]=useState(0);
 const [variant,setVariant]=useState(0);
 const [saved,setSaved]=useState<number[]>([]);
 const [checked,setChecked]=useState<number[]>([]);
 const [loaded,setLoaded]=useState(false);
 const [timerEnd,setTimerEnd]=useState<number|null>(null);
 const [remaining,setRemaining]=useState(0);
 const [notice,setNotice]=useState("");
 const [quiz,setQuiz]=useState(false);
 const [step,setStep]=useState(0);
 const [answers,setAnswers]=useState<number[]>([]);
 const dialog=useRef<HTMLDialogElement>(null);
 const current=moods[mood];
 const selected=tools[current.tool];
 const first=extra.findIndex(r=>r.tool===current.tool);
 const recs=[extra[first],...extra.filter((_,i)=>i!==first)].slice(0,3);
 const featured=variant===0?{title:current.action,description:current.prompt,minutes:current.minutes}:{title:selected.activity,description:selected.steps.join(" "),minutes:selected.minutes};
 useEffect(()=>{
  const frame=window.requestAnimationFrame(()=>{
  try { const stored=JSON.parse(localStorage.getItem("unstuck-kit")||"{}"); if(Array.isArray(stored.saved))setSaved(stored.saved.filter((n:unknown)=>typeof n==="number"&&n>=0&&n<tools.length)); if(Array.isArray(stored.checked))setChecked(stored.checked.filter((n:unknown)=>typeof n==="number"&&n>=0&&n<checklist.length)); } catch {}
  setLoaded(true);
  });
  return ()=>window.cancelAnimationFrame(frame);
 },[]);
 useEffect(()=>{if(loaded){try{localStorage.setItem("unstuck-kit",JSON.stringify({saved,checked}));}catch{}}},[saved,checked,loaded]);
 useEffect(()=>{
  if(!timerEnd)return;
  const tick=()=>{const left=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));setRemaining(left);if(left===0){setTimerEnd(null);setNotice("Timer complete. Take your next step when ready.");}};
  tick();const id=window.setInterval(tick,250);return ()=>window.clearInterval(id);
 },[timerEnd]);
 useEffect(()=>{const el=dialog.current;if(!el)return;if(quiz&&!el.open)el.showModal();if(!quiz&&el.open)el.close();},[quiz]);
 function changeMood(i:number){setMood(i);setVariant(0);setNotice("");setTimerEnd(null);setRemaining(0);}
 function save(i:number){setSaved(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i]);setNotice(saved.includes(i)?"Removed from your kit.":"Saved to your kit.");}
 function timer(){if(timerEnd){setTimerEnd(null);setRemaining(0);setNotice("Timer stopped.");}else{setNotice("");setRemaining(featured.minutes*60);setTimerEnd(Date.now()+featured.minutes*60000);}}
 function startQuiz(){setStep(0);setAnswers([]);setQuiz(true);}
 function answer(i:number){const next=[...answers];next[step]=i;setAnswers(next);setStep(step+1);}
 const quizTool=tools[answers[0]??0];
 return <div className="ambient-bg">
  <div className="orb orb--one" aria-hidden="true"/><div className="orb orb--two" aria-hidden="true"/>
  <div className="workspace">

   <header className="dash-header"><div className="dash-container dash-nav">
    <a href="#top" className="dash-brand"><span className="brand-orb"/>unstuck</a>
    <nav aria-label="Main navigation"><a href="#tools">Tools</a><a href="#activities">Activities</a><a href="#my-kit">My Kit</a><a href="#rhythm">Daily Rhythm</a></nav>
    <div className="nav-extras"><span className="project-tag">SheCodes AI Project</span><button className="pill" onClick={()=>{changeMood(2);document.getElementById("activities")?.scrollIntoView({behavior:"smooth"});}}>Quick Reset</button></div>
   </div></header>
   <main className="dash-container dash-main" id="top">
    <section className="home-hero" aria-labelledby="home-title">
     <div className="dash-intro"><h1 id="home-title">Get unstuck, minute by minute.</h1><p>Curated tools, micro-activities, and tiny steps to unblock your workday based on how you feel right now.</p></div>
     <div className="mood-section" aria-labelledby="mood-title"><h2 id="mood-title">How is your workday feeling right now?</h2>
      <div className="mood-list">{moods.map((m,i)=><button key={m.label} className={"mood-chip"+(mood===i?" active":"")} aria-pressed={mood===i} onClick={()=>changeMood(i)}><span aria-hidden="true">{m.emoji}</span> {m.label}</button>)}</div>
     </div>
     <div className="dash-columns">
      <section className="feature-panel glass" id="activities" aria-labelledby="feature-title">
       <h2 id="feature-title">{featured.title}</h2><p>{featured.description}</p>
       <div className="panel-actions"><button className="small-button" onClick={timer}>{timerEnd?"Stop timer":("Start "+featured.minutes+"-min timer")}</button><button className="small-button" onClick={()=>{setVariant(v=>v===0?1:0);setTimerEnd(null);setRemaining(0);setNotice("");}}>Give me another</button>
        {timerEnd&&<span className="timer-readout" role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</span>}</div>
       <p className="dash-notice" role="status">{notice}</p>
      </section>
      <aside className="kit-panel glass" id="my-kit"><h2>My Saved Kit</h2>
       <h3>Quick actions</h3><button className="small-button" onClick={()=>save(current.tool)}>{saved.includes(current.tool)?"Remove from kit":"Save to kit"}</button>
       {saved.length>0&&<ul className="saved-list">{saved.map(i=><li key={i}><Link href={"/toolkit/"+tools[i].slug}>{tools[i].title}</Link><button aria-label={"Remove "+tools[i].title} onClick={()=>save(i)}>×</button></li>)}</ul>}
       <section className="rhythm" id="rhythm"><h3>Daily Closing Checklist</h3><ol>{checklist.map((c,i)=><li key={c}><label><input type="checkbox" checked={checked.includes(i)} onChange={()=>setChecked(p=>p.includes(i)?p.filter(n=>n!==i):[...p,i])}/><span>{c}</span></label></li>)}</ol></section>
      </aside>
     </div>
    </section>
    <section className="recommendations" id="tools" aria-labelledby="recommendations-title">
     <div className="recommend-heading"><h2 id="recommendations-title">Recommended for You Right Now</h2><p>Explore a toolkit for your next step.</p></div>
     <div className="recommend-grid">{recs.map(r=><article className="recommend-card glass" key={r.title}>
      <h3>{r.title}</h3><p>{r.description}</p><div className="tags"><span>{r.tag}</span><span>{tools[r.tool].minutes} min</span></div>
      <Link className="small-button card-action" href={"/toolkit/"+tools[r.tool].slug}>Explore tool <Icon name="arrow"/></Link>
     </article>)}</div>
     <div className="more-tools"><button className="small-button" onClick={startQuiz}>Find my tool <Icon name="arrow"/></button><span>Answer 3 quick questions</span></div>
    </section>
   </main>
  </div>
  <dialog ref={dialog} onCancel={()=>setQuiz(false)} onClose={()=>setQuiz(false)} aria-labelledby="quiz-title"><div className="dialog-content">
   <button className="close" aria-label="Close dialog" onClick={()=>setQuiz(false)}><Icon name="close"/></button>
   {step<3?<><p className="quiz-progress">Question {step+1} of 3</p><h2 id="quiz-title">{questions[step].title}</h2><div className="options">{questions[step].options.map((o,i)=><button key={o} onClick={()=>answer(i)}>{o}<Icon name="arrow"/></button>)}</div>{step>0&&<button className="back" onClick={()=>setStep(step-1)}>Back</button>}</>:<>
    <p className="quiz-progress">Your recommendation</p><h2 id="quiz-title">{quizTool.activity}</h2><p>{quizTool.minutes} minutes</p>
    {answers[1]===1&&<p>Take this at your own pace.</p>}{answers[2]===0&&quizTool.minutes>2&&<p>Start with the first step if time is short.</p>}
    <ol className="steps">{quizTool.steps.map(s=><li key={s}>{s}</li>)}</ol><Link className="small-button" href={"/toolkit/"+quizTool.slug} onClick={()=>setQuiz(false)}>Explore toolkit →</Link>
   </>}
  </div></dialog>
 </div>;
}
