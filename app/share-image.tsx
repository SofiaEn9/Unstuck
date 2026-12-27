import { ImageResponse } from "next/og";

export const shareSize = { width: 1200, height: 630 };

type Art = "home" | "check" | "rhythm" | "focus" | "reset" | "kit" | "tools" | "profile" | "document" | "admin" | "communication" | "planning" | "wellbeing";

const drawings: Record<Art, React.ReactNode> = {
  home: <><circle cx="150" cy="150" r="65"/><path d="M150 52v35m0 126v35M52 150h35m126 0h35"/><path d="m150 105 18 45-18 45-18-45z" fill="#9185c5"/></>,
  check: <><rect x="73" y="68" width="154" height="164" rx="24"/><path d="m104 148 30 30 62-66"/></>,
  rhythm: <><rect x="67" y="78" width="166" height="150" rx="22"/><path d="M67 121h166M105 61v34m90-34v34m-92 60h26m24 0h40m-90 33h52"/></>,
  focus: <><circle cx="150" cy="158" r="72"/><path d="M127 62h46m-23 0v24m51 17 19-19m-70 74 33-38"/><circle cx="150" cy="158" r="5" fill="#6754a8"/></>,
  reset: <><path d="M77 131a77 77 0 1 1 8 67M77 80v51h51"/><path d="M133 119v62m34-62v62"/></>,
  kit: <><rect x="61" y="105" width="178" height="119" rx="23"/><path d="M109 105V88q0-19 19-19h44q19 0 19 19v17M61 151h178m-99 0v20h20v-20"/></>,
  tools: <><rect x="72" y="78" width="70" height="66" rx="14"/><rect x="158" y="78" width="70" height="66" rx="14"/><rect x="72" y="160" width="70" height="66" rx="14"/><rect x="158" y="160" width="70" height="66" rx="14"/></>,
  profile: <><circle cx="150" cy="113" r="37"/><path d="M75 225q4-63 75-63t75 63"/></>,
  document: <><path d="M95 65h78l39 39v124H95zM173 65v39h39m-94 35h69m-69 28h69m-69 28h45"/></>,
  admin: <><rect x="66" y="75" width="168" height="150" rx="21"/><path d="M66 112h168m-137 34h72m-72 30h105m-105 29h52"/></>,
  communication: <><path d="M72 86h133q22 0 22 22v62q0 22-22 22h-69l-36 28v-28H72q-15 0-15-20v-65q0-21 15-21z"/><path d="M91 125h99m-99 29h70"/></>,
  planning: <><rect x="80" y="68" width="140" height="164" rx="18"/><path d="m101 113 10 10 19-22m12 13h52m-93 48 10 10 19-22m12 13h52"/></>,
  wellbeing: <><path d="M150 222q-83-49-83-102 0-35 34-40 29-4 49 27 20-31 49-27 34 5 34 40 0 53-83 102z"/><path d="M94 148h36l15-28 20 52 15-24h30"/></>,
};

export function shareImage(title: string, subtitle: string, art: Art) {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "linear-gradient(120deg, #f8f5fc 0%, #e4ddfa 55%, #f8d8db 100%)", color: "#191c29", padding: "58px 66px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 665 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 13, fontSize: 32, fontWeight: 700, color: "#3c2f8f" }}>
          <svg width="43" height="43" viewBox="0 0 32 32"><path d="M24 8a11.3 11.3 0 1 0 3.3 8" fill="none" stroke="#9185c5" strokeWidth="4" strokeLinecap="round"/></svg>
          Unstuck
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: title.length > 32 ? 49 : 60, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-2px" }}>{title}</div>
          <div style={{ display: "flex", fontSize: 27, lineHeight: 1.3, color: "#49415e", maxWidth: 630 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 19, color: "#514475" }}>
          <div style={{ display: "flex", width: 11, height: 11, borderRadius: 20, background: "#9185c5" }}/> Calm workday navigation
        </div>
      </div>
      <div style={{ position: "absolute", right: -105, top: 45, width: 540, height: 540, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 270, border: "2px solid #b9a7dd" }}>
        <div style={{ width: 450, height: 450, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 225, border: "2px solid #b9a7dd", background: "#ffffff50" }}>
          <svg width="330" height="330" viewBox="0 0 300 300" fill="none" stroke="#6754a8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">{drawings[art]}</svg>
        </div>
      </div>
    </div>,
    shareSize,
  );
}
