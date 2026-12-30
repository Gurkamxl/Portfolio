/* One-page ATS-friendly resume, generated as a real PDF with selectable
   text and clickable links. Served at /Gurkamalpreet-Singh-Resume.pdf so
   the download works from any deploy of this repo. */
type Line = { t: string; s?: number; b?: boolean; gap?: number; color?: string; link?: string;
  /* extra link annotations on one line: x/w in characters from line start */
  links?: { u: string; x: number; w: number }[] };
const LINES: Line[] = [
  { t: "GURKAMALPREET SINGH", s: 21, b: true },
  { t: "Software Engineer  |  Full-Stack, Cloud & DevOps  |  Open to Any Tech Role", s: 10.5, b: true, color: "0.64 0.24 0.11", gap: 4 },
  { t: "Punjab, India  |  Remote Worldwide (IST)", s: 9.5, gap: 2 },
  { t: "gurkamal556880@gmail.com", s: 9.5, link: "mailto:gurkamal556880@gmail.com" },
  { t: "github.com/Gurkamxl  |  linkedin.com/in/gurkamal-preet-singh-410b91249", s: 9.5,
    links: [{ u: "https://github.com/Gurkamxl", x: 0, w: 19 },
            { u: "https://www.linkedin.com/in/gurkamal-preet-singh-410b91249", x: 24, w: 44 }] },
  { t: "Portfolio: portfolio-murex-eta-90.vercel.app", s: 9.5, link: "https://portfolio-murex-eta-90.vercel.app", gap: 10 },
  { t: "SUMMARY", s: 11, b: true, color: "0.64 0.24 0.11" },
  { t: "B.E. Computer Science (Cloud Computing) graduate, Chandigarh University, 2026. New to tech and", s: 9.8, gap: 3 },
  { t: "already shipping: built and deployed a live gym management system and a multi-world interactive", s: 9.8 },
  { t: "portfolio end to end. Looking for a first tech role - frontend, full-stack, cloud or DevOps -", s: 9.8 },
  { t: "where real products get built, deployed and kept running.", s: 9.8, gap: 10 },
  { t: "SKILLS", s: 11, b: true, color: "0.64 0.24 0.11" },
  { t: "Frontend: HTML5, CSS3, JavaScript, TypeScript, React, Next.js, Tailwind CSS", s: 9.8, gap: 3 },
  { t: "Backend & Data: Node.js, Express, REST APIs, PostgreSQL, Supabase, SQL", s: 9.8 },
  { t: "Cloud & Tools: Cloud Computing (degree specialisation), Vercel deployment, Git, GitHub", s: 9.8 },
  { t: "Motion & 3D: Three.js, GSAP, scroll-driven animation, WebAudio", s: 9.8 },
  { t: "Cloud & Tools: Vercel, AWS basics, Linux, Git/GitHub, VS Code, Postman", s: 9.8 },
  { t: "Familiar / Learning: Python, MySQL, MongoDB, Docker, GitHub Actions CI/CD", s: 9.8, gap: 10 },
  { t: "PROJECTS", s: 11, b: true, color: "0.64 0.24 0.11" },
  { t: "Gym Management System - Live Product", s: 10.5, b: true, gap: 3 },
  { t: "gym-v2-five.vercel.app  |  Next.js, Supabase, PostgreSQL, Vercel", s: 9.3, link: "https://gym-v2-five.vercel.app" },
  { t: "- Full product for independent gyms: member records, plans, payments, class bookings,", s: 9.8 },
  { t: "  expenses, point of sale, referrals and reminder queues in one owner console.", s: 9.8 },
  { t: "- Owner and receptionist roles with owner-set permissions; every price and amount editable.", s: 9.8 },
  { t: "- Public website per gym with owner-toggleable sections; member portal; classes and bookings.", s: 9.8 },
  { t: "- International settings: currency, country, tax and timezone; custom-domain routing per client.", s: 9.8, gap: 7 },
  { t: "Interactive Portfolio - Live", s: 10.5, b: true },
  { t: "portfolio-murex-eta-90.vercel.app  |  Next.js, TypeScript, Three.js, GSAP", s: 9.3, link: "https://portfolio-murex-eta-90.vercel.app" },
  { t: "- Three worlds in one site: a working typed terminal, a 3D hero with scroll-driven sections,", s: 9.8 },
  { t: "  project stage, and a retro arcade with six playable games and a poster wall.", s: 9.8 },
  { t: "- Built end to end: design, motion, games, contact form, resume download, deployment.", s: 9.8, gap: 7 },
  { t: "Concept Builds - Clearly Labelled, In Progress", s: 10.5, b: true },
  { t: "- Booking, invoicing, enquiry, inventory and ticketing concepts reusing the gym product engine.", s: 9.8, gap: 10 },
  { t: "EDUCATION", s: 11, b: true, color: "0.64 0.24 0.11" },
  { t: "B.E. Computer Science and Engineering - Specialisation in Cloud Computing", s: 10.3, b: true, gap: 3 },
  { t: "Chandigarh University  |  2026", s: 9.8, gap: 10 },
  { t: "AVAILABILITY", s: 11, b: true, color: "0.64 0.24 0.11" },
  { t: "Open to any tech role - frontend, full-stack, cloud, DevOps or support engineering - and to", s: 9.8, gap: 3 },
  { t: "freelance product builds. Based in Punjab, India; remote worldwide; replies within a day.", s: 9.8 },
];
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
function buildPdf(): Uint8Array {
  let y = 800; const ops: string[] = []; const links: { r: number[]; u: string }[] = [];
  ops.push("0.09 0.07 0.05 rg 0 828 595 14 re f");
  for (const l of LINES) {
    const size = l.s ?? 10; y -= (l.gap ?? 0) + size * 1.28;
    ops.push(`BT /${l.b ? "F2" : "F1"} ${size} Tf ${l.color ?? "0.10 0.08 0.06"} rg 44 ${y.toFixed(1)} Td (${esc(l.t)}) Tj ET`);
    if (l.link) links.push({ r: [44, y - 3, 44 + l.t.length * size * 0.52, y + size], u: l.link });
    for (const k of l.links ?? [])
      links.push({ r: [44 + k.x * size * 0.52, y - 3, 44 + (k.x + k.w) * size * 0.52, y + size], u: k.u });
  }
  const stream = ops.join("\n");
  const objs: string[] = [];
  const annots = links.map((_, i) => `${6 + i} 0 R`).join(" ");
  objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objs[2] = "<< /Type /Pages /Kids [3 0 R] /Count 1 >>";
  objs[3] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> ${links.length ? `/Annots [${links.map((_, i) => `${7 + i} 0 R`).join(" ")}]` : ""} >>`;
  objs[4] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  objs[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objs[6] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  links.forEach((l, i) => { objs[7 + i] = `<< /Type /Annot /Subtype /Link /Rect [${l.r.map(n => n.toFixed(1)).join(" ")}] /Border [0 0 0] /A << /S /URI /URI (${esc(l.u)}) >> >>`; });
  void annots;
  let pdf = "%PDF-1.4\n"; const offsets: number[] = [];
  for (let i = 1; i < objs.length; i++) { offsets[i] = pdf.length; pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objs.length} /Root 1 0 R /Info << /Title (Gurkamalpreet Singh - Resume) /Author (Gurkamalpreet Singh) >> >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
export function GET() {
  return new Response(buildPdf() as BodyInit, { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": 'inline; filename="Gurkamalpreet-Singh-Resume.pdf"',
    "Cache-Control": "public, max-age=3600",
  }});
}
