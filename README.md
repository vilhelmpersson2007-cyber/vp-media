# VP Media — portfolio

Portfoliosida för VP Media (sport- och bilfoto). Statisk sida som publiceras gratis via GitHub Pages.

**Adress (när Pages är påslaget):** https://vilhelmpersson2007-cyber.github.io/vp-media/

## Status (2026-12-16)

Klart:
- Startsida i stil med stor typografi och rutnät, galleri med filter (Sport/Bilar) och bildvisare, Om mig, Tjänster (offert vid kontakt), kontaktformulär, sidfot.
- Färger: mörkgrön `#0F3B2B`, mörkgrå `#141716`, dämpad salviagrön accent `#A9C9B0`.
- Egen logga (`assets/logo.svg`), svenska, fungerar på mobil.
- Högerklicksspärr och dragspärr på bilder.
- Kontaktformulär via FormSubmit → vilhelm.persson2007@gmail.com (`FORM_ENDPOINT` i `assets/app.js`).
- Automatisk bildoptimering och publicering: `.github/workflows/publicera.yml`.

## Nästa steg

1. [ ] Gör repot **Public** (Settings → General → Danger Zone → Change visibility).
2. [ ] Slå på Pages: Settings → Pages → Source: **GitHub Actions**.
3. [ ] Actions → *Publicera sidan* → **Run workflow**, och kontrollera sedan att sidan är live.
4. [ ] Skicka en testförfrågan via formuläret och klicka på **Activate** i mejlet från FormSubmit. Byt eventuellt e-postadressen i `FORM_ENDPOINT` mot den slumpade kod som FormSubmit skickar.
5. [ ] Lägg in riktiga bilder (se [LAGG-IN-BILDER.md](LAGG-IN-BILDER.md)). Exempelbilderna försvinner automatiskt.
6. [ ] Gå igenom texten under Om mig, och lägg till namn om du vill.
7. [ ] Valfritt: egen domän, t.ex. vpmedia.se.

## Struktur

| Sökväg | Innehåll |
|---|---|
| `index.html` | Sidans innehåll och texter |
| `assets/style.css` | Design och färger (variabler högst upp) |
| `assets/app.js` | Galleri, bildvisare, formulär, högerklicksspärr |
| `assets/logo.svg` | Logga och favicon |
| `bilder/<kategori>/` | Originalbilder. Varje mapp blir en flik i galleriet. `hero/` = startbild, `om-mig/` = porträtt |
| `scripts/bygg-galleri.mjs` | Förminskar bilderna och bygger `_site/` + `galleri.json` |

Bygga lokalt: `npm install && npm run build`. Resultatet hamnar i `_site/`.
