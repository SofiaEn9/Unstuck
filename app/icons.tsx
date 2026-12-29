import type { SVGProps } from "react";
export type IconName = "feedback" | "meeting" | "reset" | "stress" | "conversation" | "arrow" | "compass" | "close" | "clock" | "boundary" | "priority" | "help" | "confidence" | "recovery" | "menu" | "search" | "rain" | "waves" | "wind" | "fire" | "noise" | "music" | "sunrise" | "sun" | "moon" | "check" | "coffee" | "link" | "share" | "mail" | "linkedin" | "whatsapp";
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
 rain:<><path d="M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 15z"/><path d="m8 18-1 3m6-3-1 3m6-3-1 3"/></>,
 waves:<path d="M3 8c2 0 2-2 4.5-2S10 8 12 8s2-2 4.5-2S19 8 21 8M3 13c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2M3 18c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2"/>,
 wind:<path d="M3 9h10a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2"/>,
 fire:<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 2-2 1-6 2-9z"/>,
 noise:<path d="M4 10v4m4-7v10m4-13v16m4-13v10m4-7v4"/>,
 music:<><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></>,
 sunrise:<><path d="M3 18h18M7 18a5 5 0 0 1 10 0"/><path d="M12 9V4m-3 2.5 3-2.5 3 2.5M5 11l1.5 1.5M19 11l-1.5 1.5"/></>,
 sun:<><circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></>,
 moon:<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>,
 check:<path d="m5 12.5 4.5 4.5L19 7.5"/>,
 coffee:<><path d="M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M9 3v3m4-3v3"/></>,
 link:<><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1"/></>,
 share:<><path d="M12 15V3.5m-4 4 4-4 4 4"/><path d="M7 11H5v9.5h14V11h-2"/></>,
 mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></>,
 linkedin:<><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5.5M8 7.5v.01M12 16.5V11m0 2.8c0-1.8 1-2.8 2.3-2.8s2.2 1 2.2 2.8v2.7"/></>,
 whatsapp:<><path d="m3.5 20.5 1.3-4.2a8.7 8.7 0 1 1 3.1 3z"/><path d="M9 8.5c-.5 3.5 3 7 6.5 6.5l.5-1.7-2.2-1-1 1c-1-.5-1.7-1.2-2.2-2.2l1-1-1-2.1z"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>
 };
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
