# VP Media — portfolio

Portfoliosida för VP Media (sport- och bilfoto). Statisk sida som publiceras gratis via GitHub Pages.

**Live:** https://vpmediafoto.se (domänen köpt 2026-12-16, kopplas via Settings → Pages → Custom domain)
Reservadress: https://vilhelmpersson2007-cyber.github.io/vp-media/

## Status (2026-12-16)

Klart:
- Startsida i stil med stor typografi och rutnät, galleri med filter (Sport/Bilar) och bildvisare, Om mig, Tjänster (offert vid kontakt), kontaktformulär, sidfot.
- Färger: mörkgrön `#0F3B2B`, mörkgrå `#141716`, dämpad salviagrön accent `#A9C9B0`.
- Egen logga (`assets/logo.svg`), svenska, fungerar på mobil.
- Högerklicksspärr och dragspärr på bilder.
- Kontaktformulär via FormSubmit → vilhelm.persson2007@gmail.com (`FORM_ENDPOINT` i `assets/app.js`).
- Automatisk bildoptimering och publicering: `.github/workflows/publicera.yml`.

## Nästa steg

1. [x] Gör repot **Public** (Settings → General → Danger Zone → Change visibility).
2. [x] Slå på Pages: Settings → Pages → Source: **GitHub Actions**.
3. [x] Actions → *Publicera sidan* → **Run workflow**, och kontrollera sedan att sidan är live.
4. [ ] Skicka en testförfrågan via formuläret och klicka på **Activate** i mejlet från FormSubmit. Byt eventuellt e-postadressen i `FORM_ENDPOINT` mot den slumpade kod som FormSubmit skickar.
5. [ ] Lägg in riktiga bilder (se [LAGG-IN-BILDER.md](LAGG-IN-BILDER.md)). Exempelbilderna försvinner automatiskt.
6. [ ] Gå igenom texten under Om mig, och lägg till namn om du vill.
7. [ ] Egen domän vpmediafoto.se (köpt och betald hos Loopia 2026-12-16):
   - [x] Loopia: DNS-pekning typ A → 185.199.108.153, "Synkronisera www" ikryssat.
   - [x] GitHub: Custom domain = vpmediafoto.se inlagd i Settings → Pages.
   - [ ] Vänta tills .se-registret har publicerat domänen (den svarade "finns inte" 2026-12-16 kl. ~10:30).
   - [ ] Settings → Pages → Check again, och sedan Enforce HTTPS.
   - [ ] Kontrollera att https://vpmediafoto.se visar sidan.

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
