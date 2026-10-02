type CivicIconName = "location" | "search" | "arrow" | "phone" | "email" | "external" | "check" | "office";

type CivicIconProps = {
  name: CivicIconName;
  size?: number;
};

export default function CivicIcon({ name, size = 18 }: CivicIconProps) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

  if (name === "location") return <svg {...common}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 4.2 4.2" /></svg>;
  if (name === "arrow") return <svg {...common}><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></svg>;
  if (name === "phone") return <svg {...common}><path d="M5.5 4.5 8 4l2 4-1.8 1.8a15 15 0 0 0 6 6L16 14l4 2-.5 2.5c-.2 1-1.1 1.7-2.1 1.5C10.7 18.8 5.2 13.3 4 6.6c-.2-1 .5-1.9 1.5-2.1Z" /></svg>;
  if (name === "email") return <svg {...common}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 5 7.5-5" /></svg>;
  if (name === "external") return <svg {...common}><path d="M14 5h5v5" /><path d="m19 5-8 8" /><path d="M19 13v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" /></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  return <svg {...common}><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 5V3M16 5V3M4 9h16M8 13h3M8 16h6" /></svg>;
}
