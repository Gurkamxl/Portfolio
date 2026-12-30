import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Gurkamalpreet Singh — Software Engineer";
export default function Og() {
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
      justifyContent: "center", padding: 72, background: "#171310", color: "#f2e8d5",
      fontFamily: "sans-serif" }}>
      <div style={{ color: "#e8a33d", fontSize: 26, letterSpacing: 6 }}>GS. · PUNJAB, INDIA → WORLDWIDE</div>
      <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.02, marginTop: 28, display: "flex", flexDirection: "column" }}><span>Gurkamalpreet</span><span>Singh</span></div>
      <div style={{ fontSize: 34, marginTop: 30, color: "#c9b995" }}>
        Software engineer — full-stack · cloud · motion. Open to any tech role.
      </div>
      <div style={{ fontSize: 24, marginTop: 44, color: "#8ec07c" }}>terminal · hero · paper · projects · retro · contact</div>
    </div>), size);
}
