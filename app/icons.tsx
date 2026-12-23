import type { SVGProps } from "react";
export type IconName = "feedback" | "meeting" | "reset" | "stress" | "conversation" | "arrow" | "compass" | "close" | "clock" | "boundary" | "priority" | "help" | "confidence" | "recovery" | "menu" | "search";
export function Icon({name,...props}: SVGProps<SVGSVGElement> & {name:IconName}) {
 const paths: Record<IconName,React.ReactNode> = {
 feedback:<><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></>,
 meeting:<><rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v6m8-6v6M4 11h16m-11 4h3m-3 3h6"/></>,
 reset:<><path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/><path d="M12 8v4l3 2"/></>,
 stress:<><path d="M3 13c3 0 3-5 6-5s3 8 6 8 3-5 6-5"/><path d="M3 18c3 0 3-4 6-4m6-6c3 0 3-4 6-4"/></>,
 conversation:<><path d="M3 5h13v10H8l-5 4z"/><path d="M18 9h3v10l-4-3h-5"/></>,
 boundary:<><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"/><path d="M8 12h8"/></>,
 priority:<><path d="M8 6h13M8 12h10M8 18h7M3 6h1m-1 6h1m-1 6h1"/></>,
 help:<><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3h.01"/></>,
 confidence:<><path d="M4 5h16v11H9l-5 4zM8 10h8"/></>,
 recovery:<><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/><path d="m9 13 2 2 4-5"/></>,
 arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
 compass:<><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2 5.6-5.6 2 2-5.6z"/></>,
 close:<path d="m6 6 12 12M18 6 6 18"/>,
 menu:<path d="M4 7h16M4 12h16M4 17h16"/>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>
 };
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
