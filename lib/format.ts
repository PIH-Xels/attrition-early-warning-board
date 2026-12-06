export function inr(n: number) {
  const v = Math.round(n || 0);
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2)} Cr`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(1)} L`;
  return `₹${v.toLocaleString("en-IN")}`;
}
export const initials = (n: string) => n.split(" ").map(x => x[0]).slice(0, 2).join("").toUpperCase();
const PAL = ["#2f5ea8", "#0f8a7a", "#7a4fb5", "#c2571a", "#b0386b", "#3d7a2e", "#a07a0c", "#4a5fc1"];
export const colorFor = (n: string) => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
export const bandColor = (b: string) => (b === "High" ? "#d64545" : b === "Medium" ? "#d98a0b" : "#1f9d6b");
