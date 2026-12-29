import { ImageResponse } from "next/og";
import type { Tool } from "./toolkit-data";

export const shareSize = { width: 1200, height: 630 };

type Art = "home" | "check" | "rhythm" | "focus" | "reset" | "kit" | "tools" | "profile" | "document" | "admin" | "communication" | "planning" | "wellbeing" | "sound" | "steps" | "bell" | "moon" | "evidence";

const drawings: Record<Art, React.ReactNode> = {
  home: <><circle cx="150" cy="150" r="65"/><path d="M150 52v35m0 126v35M52 150h35m126 0h35"/><path d="m150 105 18 45-18 45-18-45z" fill="#9185c5"/></>,
  check: <><rect x="73" y="68" width="154" height="164" rx="24"/><path d="m104 148 30 30 62-66"/></>,
  rhythm: <><rect x="67" y="78" width="166" height="150" rx="22"/><path d="M67 121h166M105 61v34m90-34v34m-92 60h26m24 0h40m-90 33h52"/></>,
  focus: <><circle cx="150" cy="158" r="72"/><path d="M127 62h46m-23 0v24m51 17 19-19m-70 74 33-38"/><circle cx="150" cy="158" r="5" fill="#6754a8"/></>,
  reset: <><path d="M77 131a77 77 0 1 1 8 67M77 92v39h39"/><path d="M140 128v50m28-50v50"/></>,
  kit: <><rect x="61" y="105" width="178" height="119" rx="23"/><path d="M109 105V88q0-19 19-19h44q19 0 19 19v17M61 151h178m-99 0v20h20v-20"/></>,
  tools: <><rect x="72" y="78" width="70" height="66" rx="14"/><rect x="158" y="78" width="70" height="66" rx="14"/><rect x="72" y="160" width="70" height="66" rx="14"/><rect x="158" y="160" width="70" height="66" rx="14"/></>,
  profile: <><circle cx="150" cy="113" r="37"/><path d="M75 225q4-63 75-63t75 63"/></>,
  document: <><path d="M95 65h78l39 39v124H95zM173 65v39h39m-94 35h69m-69 28h69m-69 28h45"/></>,
  admin: <><rect x="66" y="75" width="168" height="150" rx="21"/><path d="M66 112h168m-137 34h72m-72 30h105m-105 29h52"/></>,
  communication: <><path d="M72 86h133q22 0 22 22v62q0 22-22 22h-69l-36 28v-28H72q-15 0-15-20v-65q0-21 15-21z"/><path d="M91 125h99m-99 29h70"/></>,
  planning: <><rect x="80" y="68" width="140" height="164" rx="18"/><path d="m101 113 10 10 19-22m12 13h52m-93 48 10 10 19-22m12 13h52"/></>,
  wellbeing: <><path d="M150 222q-83-49-83-102 0-35 34-40 29-4 49 27 20-31 49-27 34 5 34 40 0 53-83 102z"/><path d="M94 148h36l15-28 20 52 15-24h30"/></>,
  sound: <path d="M80 130v40m35-70v100m35-130v160m35-125v90m35-65v40"/>,
  steps: <path d="M66 222h46v-46h46v-46h46V84h32"/>,
  bell: <><path d="M150 76q-46 0-46 50v36l-20 32h132l-20-32v-36q0-50-46-50zm0 0V60"/><path d="M132 218q18 18 36 0"/></>,
  moon: <path d="M222 172A78 78 0 1 1 128 78a62 62 0 0 0 94 94z"/>,
  evidence: <><circle cx="138" cy="138" r="60"/><path d="m182 182 42 42m-112-84 18 18 36-38"/></>,
};

// Toolkits that would otherwise share the general picture for their category.
const toolDrawings: Record<string, Art> = { start: "steps", interruptions: "bell", "switch-off": "moon", "self-doubt": "evidence" };

export function toolArt(tool?: Tool): Art {
  if (tool && Object.hasOwn(toolDrawings, tool.id)) return toolDrawings[tool.id];
  return tool?.category === "Communication" ? "communication" : tool?.category === "Planning & delivery" ? "planning" : "wellbeing";
}

// Shortens long text at a word boundary so it always fits the image.
function shorten(text: string, limit: number) {
  if (text.length <= limit) return text;
  return text.slice(0, limit).replace(/\s+\S*$/, "") + "…";
}

// The Unstuck logo ring. Each use on an image needs its own gradient id.
function LogoRing({ size, id, strokeWidth }: { size: number; id: string; strokeWidth: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32">
    <defs><linearGradient id={id} x1="3" y1="5" x2="29" y2="27" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#7398e5"/><stop offset="0.5" stopColor="#9a87d6"/><stop offset="1" stopColor="#e59b6c"/>
    </linearGradient></defs>
    <path d="M24 8a11.3 11.3 0 1 0 3.3 8" fill="none" stroke={`url(#${id})`} strokeWidth={strokeWidth} strokeLinecap="round"/>
  </svg>;
}

export function shareImage(title: string, subtitle: string, art: Art, label = "Practical tools for your workday") {
  const heading = shorten(title, 72);
  const headingSize = heading.length > 40 ? 50 : heading.length > 15 ? 72 : 84;
  // A long title leaves less room for the text below it.
  const detail = shorten(subtitle, heading.length > 40 ? 85 : 130);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "#f8f7fc", backgroundImage: "radial-gradient(circle at 0% 0%, #cddcfa 0%, rgba(205,220,250,0) 45%), radial-gradient(circle at 100% 100%, #f9d3bd 0%, rgba(249,211,189,0) 50%), radial-gradient(circle at 80% 0%, #ded6f8 0%, rgba(222,214,248,0) 50%)", color: "#191c29", padding: "56px 60px 56px 68px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 670, height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 40, letterSpacing: "-1px", WebkitTextStroke: "1px #191c29" }}>
          <LogoRing size={54} id="logo" strokeWidth={4}/>
          unstuck
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", fontSize: headingSize, textWrap: "balance", lineHeight: 1.08, letterSpacing: "-0.03em", WebkitTextStroke: "2px #191c29" }}>{heading}</div>
          <div style={{ display: "flex", fontSize: 32, lineHeight: 1.35, color: "#494b5a" }}>{detail}</div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "12px 26px", borderRadius: 40, background: "#3c2f8f", color: "#ffffff", fontSize: 25 }}>{label}</div>
        </div>
      </div>
      <div style={{ width: 380, height: 380, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 40, left: 40, width: 300, height: 300, borderRadius: 150, background: "rgba(255,255,255,0.75)", display: "flex" }}/>
        <div style={{ position: "absolute", top: -45, left: -45, display: "flex" }}><LogoRing size={470} id="frame" strokeWidth={1.6}/></div>
        <svg width="250" height="250" viewBox="0 0 300 300" fill="none" stroke="#3c2f8f" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">{drawings[art]}</svg>
      </div>
    </div>,
    shareSize,
  );
}
