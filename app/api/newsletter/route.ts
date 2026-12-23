import { subscribeToNewsletter } from "../../newsletter-store";

export const runtime="nodejs";
export async function POST(request:Request){
 try{
  const body:unknown=await request.json();
  if(!body||typeof body!=="object")return Response.json({error:"Enter your first name and a valid email address."},{status:400});
  const {firstName,email}=body as Record<string,unknown>;
  const name=typeof firstName==="string"?firstName.trim():"";
  const address=typeof email==="string"?email.trim().toLowerCase():"";
  if(!name||name.length>80||address.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){
   return Response.json({error:"Enter your first name and a valid email address."},{status:400});
  }
  await subscribeToNewsletter(name,address);
  return Response.json({ok:true});
 }catch(error){
  if(error instanceof SyntaxError)return Response.json({error:"Invalid form data."},{status:400});
  return Response.json({error:"We couldn’t save your subscription. Please try again."},{status:500});
 }
}
