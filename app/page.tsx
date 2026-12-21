"use client";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "./icons";
import { Landscape } from "./landscape";
type Tool = {id:IconName; title:string; description:string; activity:string; minutes:number; steps:string[]};
const tools:Tool[] = [
 {id:"feedback",title:"Receiving feedback",description:"Take in feedback with clarity and turn it into a useful next step.",activity:"The feedback reflection",minutes:5,steps:["Write down the feedback as you heard it, using neutral words.","Separate the observation from your interpretation. What is one thing you could clarify?","Choose one small action and decide when to follow up."]},
 {id:"meeting",title:"Preparing for meetings",description:"Walk into your next meeting with a clear purpose and a plan.",activity:"The meeting brief",minutes:5,steps:["Write the outcome you want from the meeting in one sentence.","List the two points or questions that matter most.","Note any decisions needed and share the context with attendees if useful."]},
 {id:"reset",title:"Pause & reset",description:"Find a moment of calm and return to your work with fresh focus.",activity:"The two-minute reset",minutes:2,steps:["Set down your task and notice your feet on the floor.","Take a few comfortable, unhurried breaths and look around you.","Choose the smallest useful next step before returning to work."]},
 {id:"stress",title:"Managing stress",description:"Make space for frustration and identify what you can influence.",activity:"The control check",minutes:5,steps:["Name what is frustrating you in a sentence.","Make two lists: what you can influence and what is outside your control.","Pick one manageable action from the first list. Consider asking for support if needed."]},
 {id:"conversation",title:"Difficult conversations",description:"Approach a tricky conversation with empathy, structure and confidence.",activity:"The conversation planner",minutes:7,steps:["Describe the situation using specific observations.","Write how it affected you and what you need.","Prepare an open question and a practical request, then choose a suitable time to talk."]}
];
const questions = [
 {title:"What are you navigating today?",options:tools.map(t=>t.title)},
 {title:"How are you feeling about it?",options:["A little unsure","Overwhelmed or frustrated","Ready to take action"]},
 {title:"How much time do you have?",options:["2 minutes","5 minutes","10 minutes"]}
];
export default function Home() {
 const [open,setOpen]=useState(false);
 const [step,setStep]=useState(0);
 const [answers,setAnswers]=useState<number[]>([]);
 const [detail,setDetail]=useState<Tool|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLElement|null>(null);
 function start() { trigger.current=document.activeElement as HTMLElement; setDetail(null); setAnswers([]); setStep(0); setOpen(true); }
 function showTool(t:Tool) { trigger.current=document.activeElement as HTMLElement; setDetail(t); setOpen(true); }
 function close() { setOpen(false); }
 useEffect(()=>{const el=dialog.current; if(!el)return; if(open&&!el.open)el.showModal(); if(!open&&el.open){el.close();trigger.current?.focus();}},[open]);
 function choose(i:number){const next=[...answers];next[step]=i;setAnswers(next);setStep(step+1);}
 const recommended=tools[answers[0]??0];
 const result=detail??recommended;
 return <>
  <header className="header"><div className="nav-wrap">
   <a className="brand" href="#top" aria-label="Unstuck home"><span className="brand-mark"><Icon name="compass"/></span>Unstuck<span className="brand-dot">.</span></a>
   <nav aria-label="Main navigation"><a href="#toolkit">The toolkit</a><a href="#how-it-works">How it works</a><button className="nav-button" onClick={start}>Find a tool <Icon name="arrow"/></button></nav>
  </div></header>
  <main id="top">
   <section className="hero wrap" aria-labelledby="hero-title">
    <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> YOUR WORKDAY TOOLKIT</div>
     <h1 id="hero-title">Find your way<br/>through the <em>workday.</em></h1>
     <p>Whatever your workday brings, find a practical tool to help you navigate it.</p>
     <div className="hero-actions"><button className="primary" onClick={start}>Find my tool <Icon name="arrow"/></button><span className="quick"><Icon name="clock"/> 3 quick questions</span></div>
    </div>
    <div className="art-frame"><Landscape/><div className="art-caption"><span className="caption-line"/> A little direction goes a long way</div></div>
   </section>
   <section id="toolkit" className="toolkit" aria-labelledby="toolkit-title"><div className="wrap">
    <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> EXPLORE THE TOOLKIT</div><h2 id="toolkit-title">What do you need today?</h2></div><p>Explore practical tools for the moments<br className="desktop-break"/> that can feel a little challenging.</p></div>
    <div className="cards">{tools.map((t,i)=><button className="card" key={t.id} onClick={()=>showTool(t)}><span className={"icon-box tone-"+i}><Icon name={t.id}/></span><span className="card-title">{t.title}</span><span className="card-description">{t.description}</span><span className="card-link">Explore tool <Icon name="arrow"/></span></button>)}</div>
   </div></section>
   <section id="how-it-works" className="how wrap"><div><div className="eyebrow"><span className="eyebrow-line"/> HOW IT WORKS</div><h2>One small step at a time.</h2><p>Answer three questions about your situation, how you feel, and the time you have. We’ll suggest a practical exercise to get you started.</p></div><button className="primary" onClick={start}>Find my tool <Icon name="arrow"/></button></section>
  </main>
  <footer><div className="wrap footer-inner"><span className="footer-brand">Unstuck.</span><span>Practical support for your workday.</span></div></footer>
  <dialog ref={dialog} onCancel={close} onClose={close} aria-labelledby="dialog-title" onClick={e=>{if(e.target===e.currentTarget)close();}}>
   <div className="dialog-content"><button className="close" aria-label="Close dialog" onClick={close}><Icon name="close"/></button>
   {detail||step===3 ? <>
    <div className="eyebrow"><span className="eyebrow-line"/>{detail?"TOOLKIT ACTIVITY":"YOUR RECOMMENDATION"}</div>
    <h2 id="dialog-title">{result.activity}</h2><p className="duration"><Icon name="clock"/> {result.minutes} minutes</p>
    {!detail&&answers[1]===1&&<p>Take this at your own pace. It’s fine to pause before starting.</p>}
    {!detail&&answers[2]===0&&result.minutes>2&&<p>Short on time? Start with the first step now and return to the rest later.</p>}
    <ol className="steps">{result.steps.map(s=><li key={s}>{s}</li>)}</ol>
    <button className="primary" onClick={close}>Done <Icon name="arrow"/></button>
   </> : <>
    <div className="eyebrow"><span className="eyebrow-line"/> QUESTION {step+1} OF 3</div>
    <div className="progress" aria-label={"Question "+(step+1)+" of 3"}>{questions.map((_,i)=><span key={i} className={i<=step?"filled":""}/>)}</div>
    <h2 id="dialog-title">{questions[step].title}</h2>
    <div className="options">{questions[step].options.map((o,i)=><button key={o} onClick={()=>choose(i)}>{o}<Icon name="arrow"/></button>)}</div>
    {step>0&&<button className="back" onClick={()=>setStep(step-1)}>Back</button>}
   </>}
   </div>
  </dialog>
 </>;
}
