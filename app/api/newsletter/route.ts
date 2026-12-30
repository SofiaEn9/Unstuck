import { sameOrigin } from "../../admin-access";
import { requestNewsletterSubscription } from "../../newsletter-store";
import { visitorAddress, withinLimit } from "../../rate-limit";
import { reportError } from "../../../lib/report-error";

// The name appears in the welcome email, so links and markup are not accepted.
const unsafeName=/[<>{}[\]\\/@:\x00-\x1f\x7f]|\.[a-z]{2,}/i;

export const runtime="nodejs";
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:"Forbidden."},{status:403});
 try{
  const body:unknown=await request.json();
  if(!body||typeof body!=="object")return Response.json({error:"Enter your first name and a valid email address."},{status:400});
  const {firstName,email}=body as Record<string,unknown>;
  const name=typeof firstName==="string"?firstName.trim():"";
  const address=typeof email==="string"?email.trim().toLowerCase():"";
  if(!name||name.length>80||address.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){
   return Response.json({error:"Enter your first name and a valid email address."},{status:400});
  }
  if(unsafeName.test(name))return Response.json({error:"Enter your first name without links or symbols."},{status:400});
  if(!(await withinLimit("newsletter-visitor",visitorAddress(request)))||!(await withinLimit("newsletter-address",address))){
   return Response.json({error:"Too many attempts. Please try again later."},{status:429});
  }
  await requestNewsletterSubscription(name,address);
  return Response.json({ok:true});
 }catch(error){
  if(error instanceof SyntaxError)return Response.json({error:"Invalid form data."},{status:400});
  reportError("Newsletter signup failed",error);
  return Response.json({error:"We couldn’t save your subscription. Please try again."},{status:500});
 }
}
