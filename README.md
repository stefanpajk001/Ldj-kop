# LDJ KOP: sajt

Sajt firme LDJ KOP iz Beograda: sečenje i razbijanje betona i usluge mini bagerom.

Sajt je napisan ručno u HTML-u, CSS-u i vanilla JavaScript-u. Nema build koraka: fajlovi se samo postave na hosting.

## Struktura
- `index.html`: početna strana
- `usluge-mini-bagerom.html`: usluge mini bagerom i cene
- `css/style.css`: svi stilovi
- `js/main.js`: meni, uvodna animacija, forma; `js/animacije.js`: GSAP animacije; `js/vendor/`: GSAP 3.12.5
- `img/`: slike (AVIF, WebP i JPG), `fonts/`: lokalni fontovi
- `.htaccess`: sažimanje i keširanje na Apache hostingu
- `404.html`: strana za pogrešan link, `.nojekyll`: GitHub Pages servira fajlove kakvi jesu

## Postavljanje na GitHub Pages
1. Na github.com napravite novi repozitorijum (npr. `ldj-kop-sajt`). Za besplatan GitHub Pages repozitorijum mora biti javan.
2. Kliknite "uploading an existing file" i prevucite **sadržaj** ove fascikle (ne samu fasciklu), uključujući `.nojekyll`.
3. Settings > Pages > Source: "Deploy from a branch", grana `main`, fascikla `/ (root)` > Save.
4. Posle 1 do 2 minuta sajt je na `https://KORISNIK.github.io/ldj-kop-sajt/`.
5. Za pravi domen: Settings > Pages > Custom domain, pa kod registra domena dodati CNAME zapis ka `KORISNIK.github.io`.

Kad sajt dobije konačnu adresu, u obe HTML strane promeniti `canonical`, `og:url` i `og:image` (og:image mora biti puna adresa, npr. `https://domen.rs/img/og.jpg`).

Napomena: `.htaccess` GitHub Pages ne koristi (ne smeta). Koristan je ako se sajt kasnije prebaci na običan Apache hosting.

## Pre objave
- U `index.html` umesto `[WEB3FORMS_KLJUC]` upisati ključ sa web3forms.com, da bi upiti stizali na mejl.
- Upisati radno vreme (sada stoji `[RADNO VREME ...]`).
- Zameniti privremene fotografije pravim slikama sa terena.

Dizajn: Stefan Pajić
