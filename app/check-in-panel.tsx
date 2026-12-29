"use client";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useTools } from "./toolkit-context";
import { Icon, type IconName } from "./icons";
import { toggleKit, useKit } from "./kit-store";
import { chosenFeeling, startCheckInWith } from "./check-in-start";
import { headspaces } from "./headspaces";
import { recommendTool } from "./recommendation";
import { SavedLink } from "./tool-card";
import { toolIcon } from "./toolkit-model";
import { saveCheckIn } from "./progress/actions";
import { localDate } from "./progress/progress-model";
import { SaveProgressStatus, useSaveProgress } from "./progress/save-progress";
import { askHelper, HelperNote } from "./helper/ask-helper";
import { maxNoteLength, timeChoices, type CheckInReply } from "./helper/helper-model";
import { useProfileDetails } from "./settings/profile-context";

export function CheckInPanel({showHelper}:{showHelper:boolean}) {
 const tools=useTools();
 return tools.length ? <CheckInWithTools showHelper={showHelper}/> : <section className="surface check-panel"><h2>No toolkits available</h2><p className="muted">Check back when new toolkits are added.</p></section>;
}
function CheckInWithTools({showHelper}:{showHelper:boolean}) {
 const tools=useTools();
 const [head,setHead]=useState<number|null>(chosenFeeling);
 const [step,setStep]=useState(head===null?0:1);
 const [situation,setSituation]=useState<number|null>(null);
 const [time,setTime]=useState<number|null>(null);
 // The note and the AI's answer live only on this page.
 const [note,setNote]=useState("");
 const [reply,setReply]=useState<CheckInReply|null>(null);
 const [problem,setProblem]=useState("");
 const [canRetry,setCanRetry]=useState(true);
 const [pending,setPending]=useState(false);
 // Ignore an answer that arrives after the user has moved on.
 const attempt=useRef(0);
 const heading=useRef<HTMLHeadingElement>(null);
 const previousStep=useRef(0);
 const stepLabel=useId();
 // Used once, so coming back later starts a new check-in.
 useEffect(()=>startCheckInWith(null),[]);
 useEffect(()=>{
  if(previousStep.current!==step){heading.current?.focus();previousStep.current=step;}
 },[step]);
 const {saved}=useKit();
 const progress=useSaveProgress();
 const savesProgress=useProfileDetails()?.saveProgress;
 const kind=step===0?"head":step===1?"situation":step===2?"time":"note";
 const steps=showHelper?4:3;
 const title=kind==="head"?"How are you feeling right now?":kind==="situation"?"What is in front of you right now?":kind==="time"?"How much time do you have?":"Want to say a bit more?";
 const options=kind==="head"?headspaces.map(h=>({label:h.label,hint:h.hint,icon:h.icon})):kind==="situation"?tools.map(t=>({label:t.title,hint:"",icon:toolIcon(t)})):timeChoices.map(n=>({label:n+" minutes",hint:"",icon:"clock" as IconName}));
 function choose(i:number) {
  if(kind==="head")setHead(i);
  else if(kind==="situation")setSituation(i);
  else {setTime(i);if(!showHelper)record(timeChoices[i]);}
  setStep(s=>s+1);
 }
 // The AI is only asked when the user presses its button. Without an answer,
 // the check-in's own match is shown instead.
 async function askAi(event:FormEvent) {
  event.preventDefault();
  if(pending)return;
  const current=++attempt.current;
  setPending(true);
  const answer=await askHelper<CheckInReply>("check-in",{headspace:headspaces[head??0].key,situationId:selected.id,minutes,note});
  if(current!==attempt.current)return;
  setPending(false);
  if("error" in answer){setCanRetry(!answer.tomorrow);finish(null,answer.error);return;}
  finish(answer.reply,"");
 }
 function finish(answer:CheckInReply|null,error:string) {
  attempt.current++;
  setPending(false);setReply(answer);setProblem(error);setStep(4);
  if(answer?.kind!=="support")record(minutes,answer?.kind==="suggestion"?answer.toolkitId:undefined);
 }
 function goBack(){attempt.current++;setPending(false);setStep(s=>s-1);}
 function tryAgain(){progress.reset();setReply(null);setProblem("");setStep(3);}
 function record(available:number,suggestedId?:string) {
  const {result,selected}=recommendTool(tools,situation??2,head??0,available);
  const entry={headspace:headspaces[head??0].key,situationId:selected.id,recommendedId:suggestedId??result.id,minutes:available,date:localDate()};
  progress.save(()=>saveCheckIn(entry));
 }
 function restart(){attempt.current++;progress.reset();setNote("");setReply(null);setProblem("");setPending(false);setStep(0);setSituation(null);setHead(null);setTime(null);}
 const minutes=timeChoices[time??0];
 const match=recommendTool(tools,situation??2,head??0,minutes);
 const selected=match.selected;
 const suggestion=reply?.kind==="suggestion"?reply:null;
 const suggestedIndex=suggestion?tools.findIndex(t=>t.id===suggestion.toolkitId):-1;
 const toolIndex=suggestedIndex>=0?suggestedIndex:match.index;
 const result=tools[toolIndex];
 if(reply?.kind==="support")return <section className="surface check-panel"><h2 ref={heading} tabIndex={-1}>You deserve support with this</h2>
  <p className="helper-support">{reply.text}</p>
  <div className="panel-actions"><button className="text-button" onClick={restart}>Start over</button></div>
 </section>;
 return <section className="surface check-panel">
  {step<steps?<><div id={stepLabel} className="step-label mono">Step {step+1} of {steps} <span className="step-dots" aria-hidden="true">{Array.from({length:steps},(_,i)=><i key={i} className={i<=step?"on":""}/>)}</span></div>
   <h2 ref={heading} tabIndex={-1} aria-describedby={stepLabel}>{title}</h2><p className="question-hint">{kind==="head"?"Pick the state closest to how things feel in this moment.":kind==="situation"?"Choose the moment that best matches what you are navigating.":kind==="time"?"Choose a time window that feels manageable.":"A few words help the AI choose a toolkit and explain why it fits. You can also leave this empty."}</p>
   {kind==="note"?<form className="helper-form" onSubmit={askAi}>
    <label htmlFor="check-in-note">What’s going on? <span className="muted">(optional)</span></label>
    <textarea id="check-in-note" rows={3} maxLength={maxNoteLength} value={note} readOnly={pending} aria-describedby="check-in-note-info" onChange={e=>setNote(e.target.value)} placeholder="For example: my manager moved my deadline again and I’m exhausted"/>
    <HelperNote id="check-in-note-info" sent="If you ask the AI, your note and check-in answers go"/>
    <div className="panel-actions"><button type="submit" className="action-primary" aria-disabled={pending}>{pending?"Finding what fits…":"Get an AI suggestion"}</button>
     <button type="button" className="action-secondary" onClick={()=>finish(null,"")}>Skip the AI</button></div>
    <p role="status" className="sr-only">{pending?"Finding what fits…":""}</p>
   </form>:<div className="choice-grid">{options.map((o,i)=><button className="choice" key={o.label} onClick={()=>choose(i)}>
    <span className="round-icon" aria-hidden="true"><Icon name={o.icon}/></span><span><strong>{o.label}</strong>{o.hint&&<small>{o.hint}</small>}</span><Icon name="arrow" className="choice-arrow"/>
   </button>)}</div>}
   <div className="panel-bottom"><span>{step===0?"Select an option to begin":kind==="note"?"Your note isn’t saved by Unstuck":savesProgress?"Your finished check-in is saved privately to your account":"Your answers stay in this session"}</span>{step>0&&<button className="text-button" onClick={goBack}>Back</button>}</div>
  </>:<><div className="step-label mono">Your recommendation</div><h2 ref={heading} tabIndex={-1} aria-describedby={stepLabel}> {result.activity}</h2>
   {(problem||reply?.kind==="no-match")&&<p className="helper-notice">{problem?problem+" Here is our standard match instead.":reply?.kind==="no-match"&&reply.text}</p>}
   <p className="question-hint">{suggestion?suggestion.text:result.description}</p>
   <p id={stepLabel} className="muted recommendation-reason">For {selected.title.toLowerCase()} · {headspaces[head??0].label} · {minutes} min available.
    {result.id!==selected.id?" This related activity suits how you feel.":""}</p>
   {suggestion?<><p className="helper-first-step"><span className="helper-label">Small first step</span>{suggestion.firstStep}</p>
    <p className="helper-phrase"><span className="helper-label">A phrase to try</span>“{suggestion.phrase}”</p></>:<>
   <p>{headspaces[head??0].note}</p>
   {result.minutes>minutes&&<p className="muted">Use your {minutes} minutes for the first step.</p>}
   <ol className="result-steps">{(result.minutes>minutes?result.steps.slice(0,1):result.steps).map(s=><li key={s}>{s}</li>)}</ol></>}
   <div className="panel-actions"><Link className="action-primary" href={"/toolkit/"+result.slug}>Open toolkit</Link><button className="action-secondary" aria-pressed={saved.includes(toolIndex)} onClick={()=>{
    toggleKit("saved",toolIndex,tools);
   }}>{saved.includes(toolIndex)?"Remove from saved":"Save this toolkit"}</button>{saved.includes(toolIndex)&&<SavedLink className="text-button"/>}{problem&&canRetry&&<button className="text-button" onClick={tryAgain}>Try the AI again</button>}<button className="text-button" onClick={restart}>Start over</button></div>
   {suggestion&&<p className="helper-note">Suggested by AI, which can make mistakes.</p>}
   <SaveProgressStatus progress={progress}/>
   {result.id!==selected.id&&<Link className="text-button alternative-link" href={"/toolkit/"+selected.slug}>Open {selected.title.toLowerCase()} instead</Link>}
  </>}
 </section>;
}
