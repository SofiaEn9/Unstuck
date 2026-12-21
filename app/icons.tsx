import type { SVGProps } from "react";
export type IconName = "feedback" | "meeting" | "reset" | "stress" | "conversation" | "arrow" | "compass" | "close" | "clock";
export function Icon({name,...props}: SVGProps<SVGSVGElement> & {name:IconName}) {
 const paths: Record<IconName,React.ReactNode> = {
 feedback:<><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></>,
 meeting:<><rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v6m8-6v6M4 11h16m-11 4h3m-3 3h6"/></>,
 reset:<><path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/><path d="M12 8v4l3 2"/></>,
 stress:<><path d="M3 13c3 0 3-5 6-5s3 8 6 8 3-5 6-5"/><path d="M3 18c3 0 3-4 6-4m6-6c3 0 3-4 6-4"/></>,
 conversation:<><path d="M3 5h13v10H8l-5 4z"/><path d="M18 9h3v10l-4-3h-5"/></>,
 arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
 compass:<><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2 5.6-5.6 2 2-5.6z"/></>,
 close:<path d="m6 6 12 12M18 6 6 18"/>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>
 };
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
