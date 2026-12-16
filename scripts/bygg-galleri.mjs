// Bygger färdiga sidan till mappen _site/:
//  - kopierar index.html + assets/
//  - förminskar alla bilder i bilder/<kategori>/ till webboptimerade WebP (liten + stor)
//  - skriver galleri.json som sidan läser in
//
// Mappar i bilder/:
//   bilder/hero/     -> startbilden bakom stora texten (första bilden används)
//   bilder/om-mig/   -> bilden i "Om mig" (första bilden används)
//   alla andra mappar (t.ex. sport, bilar) blir en kategori i galleriet.
// Bilderna sorteras på filnamn, så döp gärna dem 01-..., 02-... för att styra ordningen.

import { readdir, mkdir, rm, cp, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(ROOT, "bilder");
const OUT = path.join(ROOT, "_site");
const EXT = /\.(jpe?g|png|webp|tiff?|heic|avif)$/i;
const SPECIAL = new Set(["hero", "om-mig"]);
const NAMN = { bilar: "Bilar", sport: "Sport", event: "Event" };

const nice = s => s.replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ").trim();
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

async function listImages(dir) {
  try {
    return (await readdir(dir)).filter(f => EXT.test(f)).sort((a, b) => a.localeCompare(b, "sv", { numeric: true }));
  } catch { return []; }
}

async function process(kat, file) {
  const base = path.parse(file).name.toLowerCase().replace(/[^a-z0-9åäö]+/g, "-").replace(/^-|-$/g, "");
  const outDir = path.join(OUT, "media", kat);
  await mkdir(outDir, { recursive: true });
  const input = sharp(path.join(SRC, kat, file)).rotate(); // rotate = följ EXIF-orientering
  const thumb = `media/${kat}/${base}-900.webp`;
  const full = `media/${kat}/${base}-2200.webp`;
  const info = await input.clone().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, thumb));
  await input.clone().resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(OUT, full));
  return { kategori: kat, thumb, full, w: info.width, h: info.height, alt: cap(nice(path.parse(file).name)) };
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(path.join(ROOT, "index.html"), path.join(OUT, "index.html"));
await cp(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
await writeFile(path.join(OUT, ".nojekyll"), "");

const kategorier = [];
const perKat = [];
let hero = null, om = null;

const dirs = [];
for (const d of await readdir(SRC).catch(() => [])) {
  if ((await stat(path.join(SRC, d))).isDirectory()) dirs.push(d);
}
dirs.sort((a, b) => a.localeCompare(b, "sv", { numeric: true }));

for (const d of dirs) {
  const files = await listImages(path.join(SRC, d));
  if (!files.length) continue;
  if (d === "hero") { hero = await process(d, files[0]); continue; }
  if (d === "om-mig") { om = await process(d, files[0]); continue; }
  if (SPECIAL.has(d)) continue;
  const id = d.toLowerCase();
  kategorier.push({ id, namn: NAMN[id] || cap(nice(d)) });
  const list = [];
  for (const f of files) { list.push(await process(d, f)); console.log("  ✓", d + "/" + f); }
  perKat.push(list);
}

// Varva kategorierna så galleriet blir blandat: sport, bil, sport, bil ...
const bilder = [];
for (let i = 0; perKat.some(l => l[i]); i++) perKat.forEach(l => l[i] && bilder.push(l[i]));

await writeFile(path.join(OUT, "galleri.json"), JSON.stringify({ kategorier, bilder, hero, om }, null, 2));
console.log(`Klart: ${bilder.length} bilder i ${kategorier.length} kategorier${hero ? ", startbild" : ""}${om ? ", om mig-bild" : ""}.`);
