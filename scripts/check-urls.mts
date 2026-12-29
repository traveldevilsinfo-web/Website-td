// Every old WordPress URL and every sitemap URL must open in at most one redirect.
// Usage: npm run check:urls -- http://localhost:3000   (a local production build)
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const path = (u: string) => new URL(u.trim()).pathname.replace(/(.)\/$/, "$1"); // Next itself drops a trailing slash first
const old = readFileSync(new URL("../content/traveldevils/urls.txt", import.meta.url), "utf8").split("\n").filter(Boolean).map(path);
const map = [...(await (await fetch(`${base}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)/g)].map((m) => path(m[1]));
if (!map.length) throw new Error("empty sitemap");
const inMap = new Set(map), todo = [...new Set([...old, ...map])], bad: string[] = [];

async function check(p: string) {
  let url = base + p, hops = 0;
  for (;;) {
    const r = await fetch(url, { redirect: "manual" });
    await r.arrayBuffer();
    const to = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && to) {
      url = new URL(to, url).href;
      if (new URL(url).pathname === "/login") return; // account pages ask visitors to log in
      if (++hops > 5) return void bad.push(`${p}: redirect loop`);
      continue;
    }
    if (r.status !== 200) bad.push(`${p}: ${r.status} at ${url}`);
    else if (hops > (inMap.has(p) ? 0 : 1)) bad.push(`${p}: ${hops} redirects, ends at ${url}`);
    return;
  }
}
const total = todo.length;
await Promise.all(Array.from({ length: 16 }, async () => { for (let p; (p = todo.pop()); ) await check(p); }));
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${total} URLs ok`);
