"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NewsletterForm(){
 const pathname=usePathname();
 const [status,setStatus]=useState<"idle"|"loading"|"success"|"error">("idle");
 const [message,setMessage]=useState("");
 async function subscribe(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const form=e.currentTarget;
  const data=new FormData(form);
  setStatus("loading");setMessage("");
  try{
   const response=await fetch("/api/newsletter",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({firstName:data.get("firstName"),email:data.get("email")})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||"Something went wrong. Please try again.");
   setStatus("success");setMessage("You’re subscribed. Thanks for joining the Unstuck newsletter!");form.reset();
  }catch(error){
   setStatus("error");setMessage(error instanceof TypeError?"Couldn’t connect. Please try again.":error instanceof Error?error.message:"Something went wrong. Please try again.");
  }
 }
 if(pathname==="/settings"||pathname==="/progress"||pathname==="/admin"||pathname.startsWith("/admin/"))return null;
 return <section className="newsletter surface" aria-labelledby="newsletter-title">
  <div className="newsletter-intro"><div className="eyebrow-pill"><span className="lime-dot"/>Newsletter</div>
   <h2 id="newsletter-title">A little Unstuck in your inbox.</h2>
   <p>Subscribe for practical workday tips and new toolkit updates.</p>
  </div>
  <form className="newsletter-form" onSubmit={subscribe}>
   <div className="newsletter-fields">
    <label htmlFor="newsletter-name">First name<input id="newsletter-name" name="firstName" autoComplete="given-name" required maxLength={80} placeholder="Your first name"/></label>
    <label htmlFor="newsletter-email">Email address<input id="newsletter-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label>
    <button className="action-primary" type="submit" disabled={status==="loading"}>{status==="loading"?"Subscribing…":"Subscribe"}</button>
   </div>
   <p className="newsletter-note">By subscribing, you agree to receive newsletter emails. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
   <p className="newsletter-status success" role="status" aria-atomic="true">{status==="success"?message:""}</p>
   <p className="newsletter-status error" role="alert" aria-atomic="true">{status==="error"?message:""}</p>
  </form>
 </section>;
}
