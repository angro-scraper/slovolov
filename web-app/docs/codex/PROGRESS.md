# Progres

## Roditeljsko deljenje za organski rast — 28. novembar 2026.

- U roditeljskoj sekciji aplikacije postoji deljenje ka Google Play-u i App
  Store-u; poruka je lokalizovana za srpski, engleski, nemački i francuski.
- Google Play URL dobija poseban `utm_campaign` po jeziku roditelja
  (`organic_parent_2026_{sr,en,de,fr}`), pa se preporuke mogu razlikovati u
  izveštajima prodavnice. Apple kampanjska atribucija koristi opcioni
  `VITE_APP_STORE_PROVIDER_TOKEN`; bez njega se koristi standardni App Store
  link, bez tvrdnje da su Apple kampanje već merljive.
- Dodati su regresioni testovi za sva četiri Play koda kampanje i za nemački
  sistemski share sheet. Funkcija je na izolovanoj grani
  `codex/parent-share-attribution-main-integration`; nije push-ovana niti
  objavljena.
- Provere u `web-app`: `npm test -- --run` — 55 fajlova, 268/268 testova;
  `npm run typecheck` — uspešno; `npm run build` — uspešno, 149 PWA precache
  stavki. Vite i dalje prijavljuje poznato upozorenje za glavni JS paket od
  556,66 kB. `git diff --check` — bez grešaka.

## Android audio pouzdanost — 21. avgust 2026.

Problem je reprodukovan pregledom nativnog toka: `MediaPlayer.prepareAsync()` je
dobijao `AssetFileDescriptor` iz bloka koji ga zatvara odmah nakon
`setDataSource()`. Pojedini Android 13 tableti i telefoni zato nisu mogli
pouzdano da otvore lokalni MP3. Aktivnost je, nezavisno od reprodukcije,
zadrzavala audio fokus tokom celog prikaza aplikacije.

Izmena:

- descriptor lokalnog APK snimka ostaje otvoren do zavrsetka, greske ili Stop
  akcije;
- fokus se uzima samo dok snimak stvarno svira i odmah oslobadja nakon toga;
- privremeni gubitak fokusa pauzira i bezbedno nastavlja snimak;
- potpuni gubitak fokusa bezbedno zaustavlja plejer;
- `MainActivity` vise ne trazi audio fokus na svakom `onResume`.

Provere:

- `npm test -- --run src/nativeShell.test.ts src/services/nativeAudioPlayback.test.ts src/services/speech.test.ts src/services/narration.test.ts` — 25 passed;
- `npm test -- --run --reporter=dot` — 47 test fajlova, 221 passed;
- `npm run cap:sync` — uspesno kopira web i lokalne audio resurse u Android omot;
- `ANDROID_HOME=C:\\Users\\49162\\AppData\\Local\\Android\\Sdk .\\gradlew.bat :app:assembleDebug` — BUILD SUCCESSFUL.

U trenutku provere nijedan Android uredjaj ili emulator nije bio povezan kroz
`adb devices`, pa stvarni zvucni smoke test mora biti ponovljen na prijavljenom
tabletu/telefonu pre javne Play objave.

## Kandidat 3.4.1 — 25. oktobar 2026.

- Polazna tačka je izdanje 3.4.0 (`8b62cdb`) i tri lokalna commita za vraćanje
  odobrenih naratora, tri odgovora u pametnoj lekciji i odloženo keširanje zvuka
  (`64926a8`, `3e4bace`, `001400d`). Stari prototip nije uključen.
- Kandidat je podignut na Android `versionCode 31` / `versionName 3.4.1` i iOS
  marketinšku verziju `3.4.1`; Codemagic sam dodeljuje sledeći raspoloživi iOS
  build broj. Android 3.4.0 (30) je u trenutku provere i dalje na Play pregledu;
  iOS 3.4.0 build 15 je `Ready for Distribution`.
- Provere: `npm test -- --maxWorkers=2` — 52 fajla, 248/248 testova;
  `npm run build` — uspešno, 144 PWA precache stavke (poznato upozorenje za
  glavni JS paket od 548,81 kB); `git diff --check` — bez whitespace grešaka.
- U ovoj tački Android 3.4.1 (31) i iOS 3.4.1 još nisu poslati prodavnicama.

## Predaja kandidata 3.4.1 prodavnicama — 25. oktobar 2026.

- Commit `212bcb6` je poslat u namenski javni repozitorijum
  `angro-scraper/slovolov` na `main`, uz vlasnikovo izričito odobrenje za
  izdavanje. Stariji prototip i BriefAI nisu dirani.
- GitHub Actions `store-aab.yml`, run `40183366745`, uspešno je završio testove,
  Capacitor sinhronizaciju i potpisani Android bundle. Preuzet je
  `app-release.aab` (79.870.950 bajtova), SHA-256
  `9E9308F8D10F7DF51829382BF4E8A17FE2E4794A1D2C5DDD627898943E34DF2F`;
  `jarsigner -verify` je potvrdio `jar verified`.
- Sa Google Play pregleda povučen je stari zahtev za 30 (3.4.0). U proizvodni
  kanal dodat je tačno bundle 31 (3.4.1), cilj SDK 36, sa 100% uvođenjem u sve
  prethodno ciljane zemlje. Play prikazuje novu verziju kao jedinu promenu na
  pregledu. Jedino neblokirajuće upozorenje odnosi se na fajl za odmaskiranje.
- U App Store Connect napravljen je iOS nacrt 3.4.1 i sačuvani su opis promena
  i tačne napomene za pregled. Codemagic App Store Release je ručno pokrenut
  iz taga `ios-release-3.4.1-20261025`, build
  `6addd9434a72334e32e4f6b5`. Testovi, sinhronizacija, potpisivanje i IPA
  izrada su prošli; otprema builda 16, verzije 3.4.1, za `rs.slovolov.app`
  uspela je bez grešaka, sa minimumom iOS 15.0. Codemagic je potom podneo
  verziju Apple-u na pregled; App Store Connect nezavisno prikazuje iOS 3.4.1,
  build 16, sa statusom `Waiting for Review`.
- Završna provera: Google Play prikazuje samo proizvodnu 31 (3.4.1) pod
  `Promene na pregledu`, a Apple iOS 3.4.1 build 16 kao `Waiting for Review`.
  Obe prodavnice su podešene za javno izdavanje posle odobrenja, ali nijedna
  nova verzija još nije potvrđena kao javno dostupna.

## Kandidat 3.4.2 — samo bojanka, 26. oktobar 2026.

- Osnova je javni commit `212bcb6` za već poslato izdanje 3.4.1; lokalni
  `8e55678` iznad njega menjao je samo ovaj izveštaj. Rad je na grani
  `codex/autonomous-stabilization/coloring-3-4-2`, bez zahvata u naratore,
  pretplatu, čitanje, lekciju ili ostale ekrane.
- Preneti su samo prikaz i interakcija bojanke, 11 grafičkih fajlova i testovi.
  Svih 11 fajlova su SHA-256 identični prethodno pregledanim lokalnim crtežima.
  Novi regresioni test prolazi kroz svih 30 predmeta, proverava rutiranje i
  postojanje odgovarajućeg fajla; odvojene konture čuvaju avion, balon, ekser,
  kita, ćilim i hleb od prelivanja susednih sličica.
- Neophodna oznaka novog izdanja je 3.4.2: Android `versionCode 32`, iOS
  izvorni build 17. Codemagic i dalje sam određuje sledeći slobodan iOS build
  broj i zadržava postojeće store-safe/premium postavke.
- Polazna zbirka pre izmena: `npm test -- --run --maxWorkers=2` — 248/248.
  Posle portovanja: ista komanda — 258/258; ciljani testovi nakon konačne
  provere svih 30 putanja — 74/74. `npm run build` i oba store-safe builda
  (Android i iOS promenljive kao u objavnom toku) su uspešni.
- `npx cap copy android`, `:app:installDebug` za zasebni
  `rs.slovolov.app.coloringpreview`, `npx cap sync android`, `:app:bundleRelease`
  i `npx cap copy ios` su uspešni. Emulator prikazuje čiste crteže za predmet
  1 (avion) i 7 (ekser), bez pada aplikacije; snimci su u
  `C:\Users\49162\AppData\Local\Temp\slovolov-release-coloring-1.png` i
  `C:\Users\49162\AppData\Local\Temp\slovolov-release-coloring-7.png`.
- Lokalni AAB ima svih 11 grafičkih fajlova, ali je **nepotpisan** (`jarsigner`
  javlja `jar is unsigned`), pa nije za Play upload. Potpisani paket zahteva
  postojeći GitHub Actions secret tok; iOS IPA zahteva Codemagic. Do ovog
  zapisa nije bilo push-a, pokretanja tih tokova niti predaje prodavnicama.
- Naknadna samo-čitanje provera u prodavnicama: App Store Connect prikazuje
  iOS 3.4.1 build 16 kao `Ready for Distribution`; Google Play i dalje drži
  proizvodnu 31 (3.4.1) pod `Promene na pregledu`. Odvojena izmena ikonice
  Play listinga je sačuvana, ali još nije poslata na pregled. Nijedna od tih
  postojećih promena nije menjana tokom pripreme bojanke.

## Predaja bojanke 3.4.2 — 26. oktobar 2026.

- Vlasnik je izričito odobrio izuzetak za Slovolov 3.4.2: push, potpisani
  Android build i slanje oba paketa u prodavnice. `git ls-remote` je pre
  push-a potvrdio da je javni `main` još na `212bcb6`. Commit `7238d72`
  (bojanka `9b6cc98` i release dokumentacija) poslat je bez force opcije u
  `angro-scraper/slovolov` na `main`.
- GitHub Actions `store-aab.yml`, run `40338386854`, završio je uspešno na
  tačno `7238d72`. Preuzet je potpisani `app-release.aab` (87.328.608
  bajtova); `jarsigner -verify` javlja `jar verified` (uobičajena napomena o
  self-signed upload certifikatu). Play je učitao paket kao **32 (3.4.2)**,
  cilj SDK 36, bez gubitka podržanih uređaja. Jedino neblokirajuće upozorenje
  je izostanak fajla za odmaskiranje, kao i ranije.
- U Play proizvodnom kanalu sačuvano je izdanje `Slovolov 3.4.2 - bojanka`,
  100% za sve postojeće ciljane zemlje, sa napomenom samo o 30 detaljnijih
  ilustracija. Zasebna neposlata izmena ikonice je ostavljena za kasnije.
  Slanje tačno jedne promene (bojanke) zamenilo je prethodni 3.4.1 pregled;
  Play sada prikazuje 3.4.2 pod `Promene na pregledu` i brze provere pre
  konačnog pregleda.
- Tag `ios-release-3.4.2-20261026` poslat je na `7238d72`. Codemagic
  workflow `Slovolov iOS App Store Release`, build #20
  (`6adf62b54a72334e32e55d71`) ručno je pokrenut iz tog taga. Testovi,
  iOS sinhronizacija, potpisani IPA, upload i završna App Store distribucija
  su završili; Codemagic prikazuje status `finished`. U App Store Connect-u
  napravljen je nacrt 3.4.2 sa novostima samo za bojanku i automatskim
  objavljivanjem posle odobrenja. Apple prikazuje verziju **3.4.2 build 17**
  kao `Waiting for Review`.
- Poslednja nezavisna provera: Google Play prikazuje samo proizvodnu 3.4.2
  pod `Promene na pregledu`, dok je izmena listing ikonice i dalje jedina
  neposlata promena. Apple prikazuje 3.4.2 build 17 pod `Waiting for Review`.
  Nijedna verzija 3.4.2 još nije potvrđena kao javno dostupna; uključena je
  postojeća tiha dnevna provera statusa prodavnica, ažurirana za 3.4.2.

## Kandidat za Render SEO objavu

- Izolovana grana `codex/slovolov-pwa-seo-deploy` polazi od `origin/main` i sadrži samo PWA SEO metapodatke, nemačku statičku `/de/` stranicu, robots/sitemap fajlove i regresioni test. Android/iOS kod i izdanja nisu menjani.
- Provere: `python tests\test_landing_seo.py` — 2/2; `npm test -- --reporter=dot` — 53 fajla, 258 testova; `npm run typecheck` — uspeh; `npm run build` — uspeh; `git diff --check` — uspeh.
- Build izlaz sadrži `dist/index.html`, `dist/de/index.html`, `dist/robots.txt` i `dist/sitemap.xml`.
- Lokalni build je spreman, ali nije deploy-ovan. Potrebno je da vlasnik odobri zaseban GitHub push ovog izolovanog PWA kandidata; Render autorizacija ne uključuje Android/iOS izdanje.

## Provera javnog SEO kanala — 28. novembar 2026.

- Read-only GET na javni Render servis potvrdio je da je `/` stara stranica
  bez `hreflang`, a `/de/` i `/sitemap.xml` vraćaju 404. SEO kandidat zato
  još nije javno dostupan.
- Izolovana grana `codex/slovolov-pwa-seo-deploy` i dalje je jedan commit
  ispred `origin/main`, bez lokalnih izmena. `python tests/test_landing_seo.py
  -v` prolazi 2/2, a `npm run build` uspešno generiše `dist/de/index.html`.
- Lokalni Vite preview je read-only proverom vratio HTTP 200 za `/`, `/de/`
  i `/sitemap.xml`; nemačka ruta sadrži title/canonical, srpska strana
  recipročni `hreflang`, a sitemap nemački URL.
- Render nije deploy-ovan i GitHub nije menjan. Postojeće odobrenje se odnosi
  na Render deploy; zaseban push ovog izolovanog kandidata nije odobren.
- Provere: `python tests/test_landing_seo.py -v` — 2/2;
  `npm run build` — uspeh; lokalni preview `/`, `/de/` i `/sitemap.xml` —
  HTTP 200; `git diff --check` — čist.

## Lokalizacija App Store CTA za DACH — 28. novembar 2026.

- Nemačka PWA stranica više ne usmerava sve iOS porodice na srpski storefront:
  dodati su posebni App Store linkovi za Nemačku (`/de/`), Austriju (`/at/`) i
  Švajcarsku (`/ch/`). Play CTA zadržava atribuciju
  `utm_campaign=de_diaspora_2026`. Strukturirani podaci za nemačku stranicu
  navode odgovarajuće storefront linkove; srpska stranica ostaje nepromenjena.
- Read-only pregled App Store stranica potvrđuje da sva tri regionalna URL-a
  prikazuju Slovolov: `https://apps.apple.com/de/app/slovolov/id6795110827`,
  `https://apps.apple.com/at/app/slovolov/id6795110827` i
  `https://apps.apple.com/ch/app/slovolov/id6795110827`.
- Regresioni test prvo je pao na starom nemačkom URL-u, zatim prolazi sa novim
  CTA/linkovima. Provere: `python tests/test_landing_seo.py -v` — 3/3;
  `npm test -- --reporter=dot` — 53 fajla, 258 testova; `npm run typecheck` —
  uspeh; `npm run build` — uspeh (postojeće upozorenje za JS chunk preko 500
  kB); `git diff --check` — uspeh.
- Samo lokalni PWA kandidat je promenjen. Nije izvršen GitHub push, Render
  deploy niti izmena Play/App Store podešavanja.

## Ponovna provera rasta i javnog SEO kanala — 28. novembar 2026.

- Ponovljeni javni GET-ovi na produkciju: `/` vraća HTTP 200, dok `/de/`,
  `/robots.txt` i `/sitemap.xml` vraćaju HTTP 404. Google Play listing za
  `rs.slovolov.app` vraća HTTP 200. SEO kandidat zato i dalje rešava stvarne
  javne nedostajuće rute, ali još nije aktivan.
- Ponovna lokalna provera izolovanog SEO kandidata: `python
  tests\test_landing_seo.py -v` — 3/3; `npm test -- --reporter=dot` — 53
  fajla, 258 testova; `npm run typecheck` — uspeh; `npm run build` — uspeh,
  uključujući `/de/`, `robots.txt` i `sitemap.xml` u izlazu. Ostaje postojeće
  upozorenje da je JS chunk veći od 500 kB.
- Grana `codex/slovolov-pwa-seo-deploy` je 3 lokalna commita ispred
  `origin/main`; kandidat ne sadrži izmene Android/iOS aplikacije. Ovaj zapis
  je jedina nova lokalna izmena. GitHub push i Render deploy još nisu izvršeni jer push u javni repozitorijum zahteva
  zasebnu izričitu dozvolu; ranije odobren Render deploy sam po sebi to ne
  odobrava.
- Play Console UI je pri ulasku prikazao drugi developerski profil i
  upozorenje da su taj profil i njegove aplikacije uklonjeni. Nije menjan niti
  korišćen. Slovolov Play analitika i
  pretplatnička metrika nisu ponovo proverene u ovoj sesiji.
- Javni Play listing prikazuje `10+ Downloads`, oznaku `In-App Purchases` i
  datum poslednjeg ažuriranja 26. oktobar 2026. `10+` je samo javni prag, ne
  tačan broj instalacija ni pretplatnika. Dodata je lokalna kontrolna lista za
  merenje levka i organske eksperimente u `docs/codex/ORGANIC_GROWTH.md`.
- Javne nemačka i austrijska App Store stranice prikazuju Premium 3,99 € mesečno
  i sedmodnevnu probu, ali navode samo srpski jezik i nemaju dovoljno ocena za
  pregled. Ovo je potvrđen lokalizacioni/konverzioni eksperiment za DACH; nije
  menjana prodavnica.

## Provera SEO/PWA kandidata — 28. novembar 2026.

- Nezavisno ponovljene provere javnog Render servisa:
  `https://slovolov-download.onrender.com/` vraća HTTP 200, a `/de/`,
  `/robots.txt` i `/sitemap.xml` vraćaju HTTP 404. Nemačka landing stranica,
  robots pravila i sitemap iz lokalnog kandidata zato rešavaju trenutno
  potvrđene nedostajuće javne rute.
- Lokalni kandidat: `python tests/test_landing_seo.py -v` — 3/3;
  `npm test -- --run` — 53 fajla, 258/258;
  `npm run typecheck` — uspešno; `npm run build` — uspešno i sadrži
  `/de/`, `robots.txt` i `sitemap.xml`; `git diff --check` — bez grešaka.
  Poznato upozorenje za JavaScript chunk veći od 500 kB ostaje.
- Izolovani kandidat je na grani
  `codex/autonomous-stabilization/seo-pwa-deploy-ready`, šest commitova iznad
  `origin/main`, bez promena native Android/iOS aplikacije. Nije push-ovan niti
  Render deploy-ovan; javna ruta ostaje 404 do odobrenog objavljivanja.

## Integrisani lokalni kandidat organskog rasta — 28. novembar 2026.

- Na novoj grani `codex/autonomous-stabilization/organic-growth-unified`
  spojeni su PWA SEO/DACH ulaz i roditeljsko deljenje aplikacije sa jezičkom
  atribucijom preporuka. Postojeće SEO i parent-share grane ostaju netaknute.
- Izlaz produkcionog builda sadrži `dist/de/index.html`, `dist/robots.txt` i
  `dist/sitemap.xml`; build čuva srpski glavni ulaz i koristi odvojene
  Google Play kampanjske oznake za lokalizovane roditeljske linkove.
- Provere: `python tests/test_landing_seo.py -v` — 3/3; `npm test -- --run` —
  55 fajlova / 268 testova; `npm run typecheck` — uspešno; `npm run build` —
  uspešno; `git diff --check` — čisto. Build prijavljuje postojeće upozorenje
  zbog glavnog JS bundle-a od 556,66 kB.
- Grana je 9 lokalnih commitova ispred `origin/main`. Nije push-ovana niti
  Render deploy-ovana; javne `/de/`, `/robots.txt` i `/sitemap.xml` rute zato
  ostaju neobjavljene. Nije bilo spoljne promocije niti slanja poruka.

## Ponovna provera SEO/PWA kandidata — 28. novembar 2026.

- Na trenutnom HEAD-u `99d96e6` ponovo su prošli `npm test -- --reporter=dot`
  (55 fajlova, 268 testova), `npm run build` i
  `python tests/test_landing_seo.py -v` (3/3). Build je uspešan; ostaje
  upozorenje za glavni JavaScript bundle od oko 557 kB.
- Read-only GET produkcionih ruta potvrdio je `/` = 200, `/de/` = 404,
  `/robots.txt` = 404 i `/sitemap.xml` = 404. Kandidat još nije javno
  dostupan.
- Nema push-a ni Render deploy-a: ranije odobrenje bilo je za konkretan SEO
  kandidat `d2c5a1c`, a ovaj integrisani HEAD sadrži i naknadne promene. Za
  objavu integrisanog kandidata potrebno je odobrenje push-a ove grane na
  `angro-scraper/slovolov` i potvrda da je Render deploy obuhvaćen.

## Provera kampanjske atribucije i aktivne Android ponude — 29. novembar 2026.

- Ponovo potvrđen javni Render status read-only HTTP HEAD proverom:
  `/` = 200, `/de/` = 404. Web alat nije mogao direktno da učita ove URL-ove;
  rezultat potiče iz PowerShell `Invoke-WebRequest`, ne iz pretpostavke.
- U Play Console UI za Slovolov potvrđeni su osnovni plan `mesecno` (Aktivno,
  mesečna automatska obnova) i ponuda `trial-7-days` (Aktivno, 7 dana probe,
  175/175 zemalja). Prikazane cene: Srbija 549 RSD, Nemačka/Austrija 3,99 EUR,
  Švajcarska 3,60 CHF. Kupovina/test checkout-a i broj Android pretplatnika
  nisu potvrđeni.
- Zvanična Play Console dokumentacija potvrđuje dimenzije UTM izvor/kampanja
  na dubokim linkovima ka listingu. Kandidat koristi agregatnu Play Console
  atribuciju; nema integraciju Android Install Referrer API-ja niti vezu sa
  prvom lekcijom/naplatom. Apple App Store Connect zahteva provider token
  dobijen iz svog kampanjskog linka. Bez tokena Apple link u PWA-u ostaje
  direktan i nije kampanjski atribuiran. Školski `utm_campaign` po ustanovi
  tek treba napraviti; trenutni linkovi se razlikuju po jeziku/državi.
- Provere nakon izmene dokumentacije: `npm test` — 55 fajlova / 268 testova;
  `npm run build` — uspešno; `python tests/test_landing_seo.py -v` — 3/3;
  `git diff --check` — bez grešaka u whitespace-u. Git je prijavio samo
  upozorenje da će LF za `ORGANIC_GROWTH.md` pri sledećem zapisu postati CRLF.
- Kandidat je `codex/autonomous-stabilization/organic-growth-unified`, HEAD
  `71ae52c`, 11 commitova iznad `origin/main`; dokumentacione dopune nisu
  push-ovane. Javna `/de/` ruta ostaje nedostupna dok se ne odobri push
  integrisane grane i zatim ne potvrdi Render deploy.

## SEO kandidat — izdvojena provera (5. decembar 2026)

- U lokalnoj grani `codex/slovolov-organic-seo-publication` pripremljene su samo statičke nemačka/srpska diaspora stranice, sitemap i PWA/app-shell izuzeci, sa regresionim testovima. Nisu preneti Android pretplatnički kod, store-listing nacrti niti interni školski kontakti.
- `python tests/test_landing_seo.py -v` — 5/5 PASS; `git diff --cached --check` — PASS.
- TypeScript/Vitest/build nisu potvrđeni u ovom čistom radnom stablu: nema lokalnih zavisnosti, a `npm ci --offline` nije uspeo jer paket `zustand@5.0.14` nije u lokalnom kešu. Nije korišćena mreža.
- Kandidat ostaje samo lokalno; GitHub push i Render deploy nisu izvršeni.

## Ponovna lokalna provera SEO kandidata (5. decembar 2026)

- `npm test -- --run src/pwa-config.test.ts` — 6/6 PASS.
- `python tests/test_landing_seo.py -v` — 5/5 PASS.
- `npm run typecheck` — PASS.
- `npm run build` — exit 0; generisani su `dist/de/index.html`, `dist/srpski-za-decu/index.html`, `dist/sitemap.xml`, `dist/robots.txt` i PWA service worker. Vite je prijavio upozorenje da glavni JS chunk prelazi 500 kB; build je ipak uspešno završen.
- Ova ponovna provera potvrđuje lokalne artefakte; ne potvrđuje javni deploy. Push i Render deploy nisu izvršeni.
- Ponovljena provera u ovom prolazu: Vitest 6/6, Python SEO testovi 5/5,
  `npm run typecheck` i `npm run build` — exit 0; build je generisao 151 PWA
  precache stavku. Upozorenje za veliki glavni JS chunk (556,66 kB) ostaje i
  treba ga pratiti, ali build nije pao. `git diff --check` — bez grešaka.

## SEO kandidat — puna regresiona provera (5. decembar 2026)

- Na čistoj grani `codex/autonomous-stabilization/seo-landing-publication`,
  kandidat je proveren: `python -m unittest discover -s web-app/tests -p
  test_landing_seo.py -v` — 5/5; `npm test -- --run` — 55 fajlova / 269
  testova; `npm run build` (uključuje `tsc -b`) — exit 0.
- Build sadrži `dist/de/index.html`, `dist/srpski-za-decu/index.html` i
  `dist/sitemap.xml`; PWA precache sadrži 151 stavku. Upozorenje o glavnom JS
  chunku od 556,66 kB ostaje bez neuspeha build-a.
- Činjenica da je kandidat lokalno spreman ne znači da je javno objavljen.
  GitHub push/deploy nisu izvršeni.

## SEO landing — bojanka i merenje Play CTA (5. decembar 2026)

- Nemačka i srpska diaspora landing stranica sada uključuju bojanku sa 30 motiva/predmeta; Play CTA označen je parametrima `utm_medium=landing_page`
  i `utm_content=hero_play`, uz postojeće kampanje za DE i SR publiku.
- Dodata je regresiona provera da obe stranice ističu bojanku i sadrže UTM
  atribute. Prvi prolaz je otkrio zastarelo očekivanje starog Play URL-a u
  postojećem testu; očekivanje je usklađeno sa novim linkom.
- Provere posle ispravke: `python -m unittest discover -s web-app/tests -q`
  — 6/6; `npm test -- --run` — 55 fajlova / 269 testova; `npm run build`
  (uključuje `tsc -b`) — exit 0, PWA precache 151 stavka; `git diff --check`
  — bez grešaka. Vite i dalje prijavljuje upozorenje za JS chunk od 556,66 kB.
- Izmena je lokalna i još nije poslata u GitHub niti objavljena na Renderu.

## DACH landing — transparentnost probnog perioda (5. decembar 2026)

- Nemački roditeljski FAQ sada kaže da 7-dnevna proba zavisi od podobnosti
  naloga, da se pretplata nakon probe automatski obnavlja mesečno i da se
  otkazuje kroz Google Play/App Store. Cena 3,99 EUR je jasno ograničena na
  Nemačku/Austriju; konkretne uslove pre potvrde prikazuje prodavnica.
- Time se izbegava utisak da je besplatna proba dostupna svakom nalogu ili da
  se naplata ne obnavlja. Regresioni SEO test proverava podobnost, auto-obnovu,
  otkazivanje i prikaz cene.
- Provere: `python -m unittest discover -s web-app/tests -p
  test_landing_seo.py -v` — 5/5; `npm test -- --run` — 55 fajlova / 269
  testova; `npm run build` (uključuje TypeScript build) — exit 0;
  `git diff --check` — bez grešaka. Vite i dalje prijavljuje JS chunk od
  556,66 kB, ali build uspešno generiše landing fajlove i PWA service worker.
- Izmena je lokalna i još nije objavljena.

## Školski opt-in poziv za demonstraciju (5. decembar 2026)

- Na nemačku i srpsku diaspora stranicu dodat je vidljiv poziv nastavnicima i
  srpskim kulturnim udruženjima da sami zatraže neobaveznu demonstraciju od 15
  minuta preko `mailto:info@amia.rs`. Tekst jasno kaže da se ne traže imena ni
  podaci učenika i da upit ne predstavlja preporuku škole. Nema obrasca niti
  automatski poslatih poruka.
- Plan organskog rasta ažuriran je: SEO rute su već javne (prethodno proverene),
  a školski pilot počinje preko inbound opt-in upita. Promotivni mejlovi se ne
  šalju na javne adrese bez prethodne saglasnosti i provere lokalnih pravila.
- Regresiona provera: `python -m unittest discover -s web-app/tests -p
  test_landing_seo.py -v` — 7/7; puna Python test komanda
  `python -m unittest discover -s web-app/tests -q` — 7/7; `npm test -- --run`
  — 55 fajlova / 269 testova; `npm run build` (uključuje `tsc -b`) — exit 0,
  PWA precache 151 stavka; `git diff --check` — bez grešaka. Vite i dalje
  prijavljuje upozorenje za glavni JS chunk od 556,66 kB.
- Ovo je lokalni kandidat na grani
  `codex/autonomous-stabilization/teacher-demo-optin`; GitHub push i Render
  deploy nisu izvršeni. CTA zato još nije na javnom sajtu.
- Nisu poslati promotivni mejlovi. Broj tekućih instalacija i aktivnih
  pretplatnika i dalje nije potvrđen novim izveštajima iz prodavnica.

## Izolovan kandidat za roditeljske materijale (12. decembar 2026)

- Od aktuelne javne grane (`origin/main` na `a307497`) napravljena je zasebna
  grana `codex/autonomous-stabilization/growth-static-release`. U nju su
  prenete samo javne HTML stranice za roditelje, četiri radna lista, povezane
  veze i mapa sajta, PWA izuzeci za te rute i regresioni testovi. Ekrani
  aplikacije, Android/iOS paketi i kod kupovine nisu menjani.
- Javni Render je pri proveri prikazivao početni ekran aplikacije na
  `/materijali-za-roditelje/` i `/radni-list-slovo-m/`, a ne predviđeni
  sadržaj. Zato se ove rute ne predstavljaju kao već objavljeni radni listovi.
- Nemačka početna stranica uklanja nepotvrđenu konkretnu Google Play cenu za
  Švajcarsku; umesto toga roditelja upućuje na aktuelne uslove u prodavnici.
  Postojeći test je usklađen s tom ispravkom, uz novu proveru da se stara
  nepotvrđena cena više ne pojavljuje.
- `python -m unittest discover -s tests -p test_*.py` — 11/11;
  `npm test -- --run src/growth-landing.test.ts src/organicPrintRoute.test.ts
  src/organicNumbersPrintRoute.test.ts src/organicResourcesHub.test.ts
  src/printableSocialPreview.test.ts src/pwa-config.test.ts --reporter=dot
  --maxWorkers=2` — 27/27; kompletan `npm test -- --run --reporter=dot
  --maxWorkers=2` — 62 fajla, 294/294; `npm run build` — exit 0, PWA precache
  164 stavke. Lokalni Vite preview u jednom procesu vraća HTTP 200 i pravi
  HTML sadržaj za čvorište materijala, radni list M i radni list brojevi 1–5.
  `git diff --check` — bez grešaka.
- Ovo je lokalni kandidat. GitHub push, Render deploy i objava na društvenim
  mrežama nisu izvršeni. Za javni release potreban je poseban vlasnički
  pristanak za tačan kandidat; kanali za društvene objave i dalje nisu
  povezani.
- U isti kandidat su dodati i provereni nacrti za četiri organske objave i
  mali, individualni pilot sa tri srpske škole/udruženja u Austriji,
  Nemačkoj i Švajcarskoj. Nacrti pozivaju na neobavezni demo, ne ciljaju decu,
  ne obećavaju ishode i ne tvrde da Android pretplata radi. Kontakti nisu
  poslati, a javni nalozi nisu pravljeni.
- Javni Play listing je ponovo proveren: opis kaže „Slolovov”, „bez pretplate”
  i „Slovolov Family” kao jednokratnu kupovinu, dok ažurirane beleške navode
  Premium pretplatu; podrška vodi na email druge aplikacije. Dodata je
  spremna korekcija teksta i vlasnička kontrolna lista u
  `PLAY_LISTING_AUDIT_DEC2026.md`. Play Console nije menjan.
- Pilot-spisak je proširen na još dve javno proverene mogućnosti: Srpska
  Škola onlajn (dijaspora u pet zemalja, uzrast 7–12; sa Slovolovom se
  poklapa deo 7–10) i portal/udruženje Svi Srbi u Parizu (podrška dopunskoj
  nastavi). Nijedan nije kontaktiran; upisani su kao istraživački tragovi,
  ne kao odobreni partneri.
- Plan rasta je ažuriran da odražava sadašnje dokaze: tačni install/subscriber
  brojevi nisu javni, store copy je konfliktan, društvene mreže nisu povezane,
  a roditeljski materijali nisu deploy-ovani. Sledeći redosled je ispraviti
  listing, odobriti i objaviti landing stranice, povezati zvanični kanal, pa
  meriti instalacije i plaćene obnove odvojeno.
- Javni pretraživački upiti za Slovolov nisu prikazali vodiče među rezultatima
  (samo listing u prodavnici); ovo nije dokaz neindeksiranosti. Plan sada
  zahteva Search Console sitemap/coverage i URL Inspection provere nakon
  objave, umesto da HTTP 200 tretira kao dokaz SEO vidljivosti.
- Read-only pregled trenutno otvorenog Instagram profila pokazao je da je to
  AMIA Technologies nalog sa biografijom za BriefAI, ne Slovolov. Profil nije
  menjan niti korišćen za Slovolov objave; vlasnik treba da odluči da li se
  pravi zaseban zvanični kanal ili se postojeći profesionalno preuređuje.
- Dodat je funnel scenario model u `GROWTH_FUNNEL_SCENARIOS.md`: pokazuje
  koliko trial/paid startova treba za 500 aktivnih pretplata pri različitom
  zadržavanju. Stope su jasno označene kao matematičke pretpostavke, jer
  stvarni exporti iz prodavnica još nisu dostupni.
- Dodata je francuska roditeljska landing stranica `/fr/` za dijasporu u
  Francuskoj, sa verifikovanim App Store France linkom, UTM Play CTA, jasnom
  napomenom da je sama aplikacija na srpskom, i lokalizovanom Premium
  disclosure porukom. Hreflang, sitemap i regresioni testovi su ažurirani.
  `python -m unittest discover -s tests -p test_*.py` — 12/12; ciljani Vitest
  — 6 fajlova, 27/27; `npm run build` — exit 0, PWA precache 165 stavki;
  lokalni Vite preview `/fr/` — HTTP 200 sa očekivanim sadržajem.
  GitHub push i Render deploy nisu izvršeni.
- Posle izolovanog commita ponovo je pokrenuta cela Vitest zbirka:
  `npm test -- --run --reporter=dot --maxWorkers=2` — 62 fajla, 294/294
  testa. Nisu prijavljeni regresioni padovi.

## Naknadna provera javnih stranica za organski rast (12. decembar 2026)

- Javni Play listing i dalje prikazuje samo prag „10+ Downloads“, ne tačan
  broj instalacija. Opis sadrži tipfeler, tvrdi da nema pretplate, navodi
  jednokratnu kupovinu i pogrešan email podrške, iako listing pokazuje
  kupovine unutar aplikacije i beleške o Premium probi. Tačni installs i
  aktivne plaćene pretplate nisu javno dostupni.
- Read-only pregled potvrdio je sadržaj francuske stranice `/fr/` i roditeljskog
  centra `/materijali-za-roditelje/`. To ne potvrđuje indeksiranje.
- Ispravljene su zastarele napomene u `ORGANIC_GROWTH.md` i
  `ORGANIC_POSTS_DEC2026.md`, koje su roditeljski centar pogrešno označavale
  kao nedostupan.
- Kontrolni panel sada eksplicitno označava prve sesije i završetak lekcije
  kao nemerene, bez uvođenja praćenja dece. Dodata su prazna zaglavlja za
  nedeljne agregatne metrike prodavnica i poseban kampanjski log. Pripisana
  preuzimanja se ne sabiraju ponovo sa ukupnim preuzimanjima.
- Nijedna objava ili promotivni email nije poslat; Metricool nema povezan
  Slovolov kanal. Nisu kreirani nalozi.
- `git diff --check` — bez grešaka; `npm test` — 62 fajla, 294/294 testa
  (ponovljeno nakon dokumentacionih izmena).

## Operativna priprema organske kampanje (12. decembar 2026)

- Postiz `auth:status` — nije prijavljen; nije pokrenut login i nije pokušana
  nijedna objava.
- Metricool `getBrandSettings` — nema povezanih društvenih mreža. Dobijen je
  zvanični URL povezivanja za postojeći brend; korisnik mora povezati
  zvanični Slovolov nalog u pregledaču pre zakazivanja.
- Pripremljen dvonedeljni redosled objava u
  `ORGANIC_CAMPAIGN_NEXT_STEPS_DEC2026.md`; objave ostaju lokalni nacrti.
- Početna inspekcija je pronašla raskorak između lokalnog kandidata i Play
  Console plana. Istorija repozitorijuma sadržala je zasebnu granu sa ispravkom;
  njena pretplatnička izmena je integrisana u ovaj trenutni lokalni kandidat,
  uz zadržavanje starog jednokratnog prava za postojeće kupce.
- Android kandidat je podignut na 3.4.3 / versionCode 33 i koristi
  `rs.slovolov.app.premium.monthly`, osnovu `mesecno` i probnu ponudu
  `trial-7-days`. Aktuelna `origin/main` i dalje je 3.4.2 / versionCode 32.
- Provere na integrisanom aktuelnom stablu: `npm test -- --run --reporter=dot
  --maxWorkers=2` — 62 fajla, 297/297; `npm run typecheck` — uspešno;
  `npm run build` — exit 0, PWA precache 165 stavki. Ostaje upozorenje za
  glavni JS paket od oko 557 kB; `git diff --check` — čisto pre ovog
  dokumentacionog ažuriranja.
- Lokalni kandidat nije push-ovan; nije generisan potpisani AAB, nije pokrenut
  Play test kanal i nije proverena stvarna kupovina/obnova/otkazivanje.
  Play Console potvrda plana ne dokazuje da naplata u aplikaciji radi.
- GitHub/Render, Google Play Console, App Store Connect i društvene mreže
  nisu menjani.

## Ponovna javna provera prodavnica (12. decembar 2026)

- Read-only [Google Play listing](https://play.google.com/store/apps/details?id=rs.slovolov.app)
  i dalje prikazuje samo „10+ Downloads”, tipfeler „Slolovov”, tekst „without
  advertisements and subscriptions”, „Slovolov Family” kao jednokratnu
  kupovinu i podršku `kontakt@sacuvaj-hranu.rs`. Istovremeno je „What's new”
  tekst o Premium pretplati sa probom od 7 dana. Ovo nije dovoljno za utvrditi
  tačan broj instalacija i predstavlja aktivan problem poverenja/konverzije.
- Read-only [Apple App Store listing](https://apps.apple.com/de/app/slovolov/id6795110827)
  navodi mesečni Premium, 7 dana besplatno pa 3,99 EUR, i verziju 3.4.2 sa
  bojankom. Listing navodi samo srpski jezik, što ograničava jasnoću za DACH
  porodice iako je opis na nemačkoj prodavnici.
- Zaključak za kampanju: ne usmeravati promociju na tvrdnju o istim planovima
  pre nego što se Android aplikacija i javni opis usklade sa stvarnim Play
  subscription SKU-om; javni broj „10+” nije mera cilja od 10.000.

## Nacrti organskog sadržaja za roditelje (12. decembar 2026)

- Kampanjski dokument je dopunjen sa šest gotovih nacrta za Facebook,
  Instagram/Shorts i LinkedIn: igre sa slovima, ćirilica/latinica, brojanje,
  čitanje priča, poziv dopunskim školama i transparentno objašnjenje Premium-a.
- Svaki nacrt vodi na roditeljski centar; kopije ne obećavaju školske ishode,
  ne traže sadržaj dece i ne predstavljaju probu ili cenu kao univerzalnu.
- Dodato je merenje po objavi i bezbednosne napomene: stvarni UI snimci,
  bez podataka/identiteta dece, bez masovnog slanja; objava čeka zvanične
  povezane kanale i ispravku javnog Play listinga.
- `npm test -- --run src/growth-landing.test.ts --reporter=dot` — 1 fajl,
  5/5 prolazno; `git diff --check` — bez grešaka.

## Izolovan web kandidat za sedmodnevni organski vodič (12. decembar 2026)

- Napravljena je grana `codex/autonomous-stabilization/seo-challenge-only` od
  `origin/main`, pa su preneta samo dva web/SEO commita za sedmodnevni izazov.
  Android/iOS aplikacioni izvorni kod nije prenet; izuzetak je native-build
  test koji je poravnat sa javnim Android 3.4.2 / versionCode 32.
- `git diff --name-only origin/main` potvrđuje da grana sadrži roditeljske
  stranice, sitemap, PWA rute, test i dokumentaciju, bez Android kupovnog koda
  ili verzionisanja.
- `npm test -- --run --reporter=dot --maxWorkers=4` — 63 fajla, 298/298;
  `npm run typecheck` — uspešno; `npm run build` — exit 0, generisano 166 PWA
  precache stavki. Postoji postojeće upozorenje za JavaScript chunk od oko
  557 kB.
- Dodata je regresiona provera koja za svih 12 internih href-ova na izazovu
  potvrđuje da odgovarajuća ruta ili statički resurs postoji u `public/`.
  Izgrađeni `dist/izazov-7-dana-srpski/index.html` je nezavisno proverен:
  sadrži 7 aktivnosti i Google Play UTM link, a svih 12 putanja postoji u
  buildu.
- Na izazov je dodat `Podeli izazov`: koristi sistemski share meni, a bez njega
  kopira canonical URL u clipboard ili prikaže adresu za ručno kopiranje.
  Deljenje ne dodaje identifikatore/UTM parametre primaoca i ne šalje podatke
  serveru; regresioni test pokriva dostupnost dugmeta, fallback i pristupačni
  status.
- Ponovljeni `npm test -- --run --reporter=dot --maxWorkers=4` — 63 fajla,
  298/298; `npm run typecheck` — uspešno; `npm run build` — exit 0, 166 PWA
  precache stavki; `git diff --check` — bez grešaka.
- Pokušan je lokalni Vite preview na `127.0.0.1:4173`; proces se pokrenuo, ali
  okruženje je odbilo HTTP loopback zahtev. Zato nije potvrđen HTTP prikaz u
  browseru; sadržaj i CTA su provereni regresionim testom i build artefaktom.
- Grana je lokalna: nije push-ovana ni deploy-ovana. Javni Play opis i dalje
  protivreči Premium pretplati; pre usmeravanja kampanjskog saobraćaja treba
  rešiti taj javni store mismatch kroz dozvoljen vlasnički tok.

## Besplatni sedmodnevni organski vodič (12. decembar 2026)

- Dodat je samostalan SEO/štampivi roditeljski resurs
  `/izazov-7-dana-srpski/` sa sedam kratkih aktivnosti, checkbox podsetnikom,
  internim linkovima ka postojećim vodičima i izdvojenim Android UTM linkom.
  Materijal ne traži nalog ili podatke o detetu i jasno kaže da je dodatak, ne
  zamena za nastavu; nijedna cena/proba nije obećana kao univerzalna.
- Stranica je dodata u sitemap, povezana iz roditeljskog centra i ubačena u
  PWA fallback denylist da je service worker ne bi zamenio app shell-om.
- Regresioni testovi `organic7DayChallenge`, `organicResourcesHub` i
  `pwa-config`: 3 fajla, 10/10; `nativeBuild` regresioni test proverava
  Android 3.4.3/versionCode 33 i nepromenjen iOS 3.4.2/build 17: 2 fajla,
  4/4.
- Prvi puni prolaz otkrio je test koji je zastareo i očekivao Android 3.4.2/32;
  asercije su precizirane za stvarnog kandidata, bez uklanjanja provere.
  Ponovljeni `npm test -- --run --reporter=dot --maxWorkers=4` — 63 fajla,
  299/299 prolazno. `npm run typecheck` — uspešno; `npm run build` — exit 0,
  PWA precache 166 stavki. Ostaje postojeće upozorenje za JS paket od ~557 kB.
- `git diff --check` — bez grešaka. Promena ostaje lokalna; Search Console
  indeksiranje nije provereno i Render nije deploy-ovan.
- Sedmodnevni vodič je dodat i u CTA glavne stranice za dijasporu
  `/srpski-za-decu/`, ne samo u roditeljski centar; test sada proverava oba
  ulazna linka. `npm test -- --run src/organic7DayChallenge.test.ts
  --reporter=dot` — 1 fajl, 2/2; `git diff --check` — bez grešaka.
- Pokušana je read-only provera Play Console metrika; vidljiv je bio izbor
  developerskog naloga, ali CUA klik nije uspeo i privatne brojke nisu očitane.
  Nema novih potvrđenih vrednosti za instalacije, probe ili aktivne pretplate.
- Sadržaj ostaje lokalni nacrt; nije objavljen niti zakazan.

## Organski izazov — push odobrenog web/PWA kandidata (12. decembar 2026)

- Ponovljena provera na `codex/autonomous-stabilization/seo-challenge-only`:
  `npm test -- --run --reporter=dot --maxWorkers=4` — 63 fajla, 298/298;
  `npm run typecheck` — uspeh; `npm run build` — uspeh (PWA precache 166
  stavki); `git diff --check origin/main...HEAD` — uspeh.
- Push potvrđen od GitHub-a: `53ef7a9..a9454bf HEAD -> main` u
  `angro-scraper/slovolov`. Kandidat dodaje statički sedmodnevni vodič,
  linkove/SEO i bezbedno deljenje; ne menja Android/iOS kupovine.
- Javni Render URL `/izazov-7-dana-srpski/` nije mogao biti potvrđen iz ovog
  okruženja: web preglednik prijavio je URL kao nedostupan, a PowerShell GET
  završio je sa „No such host is known”. Zato se ne tvrdi da je deploy već
  aktivan; potrebna je kasnija read-only HTTP provera.
- Nije kreiran društveni nalog niti objavljen/sentovan marketinški sadržaj.

## Nemačka verzija porodičnog izazova (12. decembar 2026)

- Dodat je statički `/de/7-tage-serbisch-spielerisch/` sedmodnevni vodič na
  nemačkom za porodice u DACH-u. Nemačka landing stranica sada vodi direktno
  do izazova; stranica sadrži povratnu vezu na srpsku verziju, canonical i
  hreflang, štampanje, lokalizovane Play/App Store CTA linkove i stavku u
  sitemap-u. Ne prikuplja podatke dece.
- Regresioni test proverava canonical, lokalizovane linkove, svih 7 aktivnosti,
  sitemap i postojanje internih putanja. `npm test -- --run
  src/organic7DayChallenge.test.ts --reporter=dot` — 5/5; puna zbirka
  `npm test -- --run --reporter=dot --maxWorkers=4` — 63 fajla, 299/299;
  `npm run typecheck` — uspeh; `npm run build` — uspeh (PWA precache 167
  stavki); `git diff --check` — uspeh.
- Push potvrđen od GitHub-a: `a9454bf..f66d7c2 HEAD -> main` u
  `angro-scraper/slovolov`. Javni Render deploy nije potvrđen: web preglednik
  prijavljuje obe rute (`/de/7-tage-serbisch-spielerisch/` i `/sitemap.xml`)
  kao nedostupne; ne tvrdi se da su promene već vidljive korisnicima.

## Potvrda javnog nemačkog vodiča u Edge-u (12. decembar 2026)

- Ponovljena provera u Edge-u direktno na
  `https://slovolov-download.onrender.com/de/7-tage-serbisch-spielerisch/`
  prikazala je HTTP stranicu sa naslovom „7 Tage Serbisch spielerisch üben —
  kostenloser Familienplan | Slovolov” i svih sedam aktivnosti, što potvrđuje
  da nemačka ruta sada služi javni sadržaj na Render domenu.
- Javni sitemap nije posebno potvrđen. Web crawler i PowerShell mrežni poziv
  i dalje su nedostupni iz sandbox-a; to nije dokaz da su rute nedostupne
  korisnicima, jer Edge ih je upravo učitao.
- Google Play javni listing i dalje prikazuje „10+ Downloads”, tvrdnju „without
  advertisements and subscriptions”, „Slovolov Family” kao jednokratnu kupovinu
  i nepovezanu podršku `kontakt@sacuvaj-hranu.rs`. Javni listing ne daje tačan
  broj instalacija ni pretplatnika; konzolni izveštaji ostaju potrebni.
- Apple javni nemački listing prikazuje 3,99 € mesečno i „In-App Purchases”,
  ali ne broj aktivnih pretplatnika. Javni prikaz je ponovo proverljiv na
  `https://apps.apple.com/de/app/slovolov/id6795110827`.

## Deljenje nemačkog porodičnog izazova (12. decembar 2026)

- Nemačka stranica sada uključuje „Plan teilen” kroz Web Share API, sa
  clipboard fallback-om i canonical URL-om; ne šalje podatke analitici i ne
  zahteva nalog. Regresioni test proverava deljenje, nemački CTA i interne
  putanje.
- `npm test -- --run --reporter=dot --maxWorkers=4` — 63 fajla, 299/299;
  `npm run typecheck` — uspeh; `npm run build` — uspeh, PWA precache 167
  stavki; `git diff --check` — uspeh. Ostaje Vite upozorenje za veliki
  JavaScript bundle od oko 557 kB.
- GitHub push potvrđen: `e3103c1..d62f6f1 HEAD -> main` u
  `angro-scraper/slovolov`. Posle push-a web crawler i dalje ne učitava Render
  domen, pa javni deploy nove kontrole za deljenje nije nezavisno potvrđen.
  Edge je trenutno bio na otvorenoj Facebook stranici; tu karticu nisam menjao
  niti otvarao/nadzirao društveni nalog.

## Istraživanje partnerskog pilota u dijaspori (12. decembar 2026)

- Provereni su javni zvanični izvori za tri institucionalna kanala:
  Prosvjeta Austrija (`office@prosvjeta.at`), dopunska škola/ambasada u Berlinu
  (`info@botschaft-serbien.de`) i koordinacija dopunske nastave u Švajcarskoj
  preko ambasade (`srb.emb.switzerland@mfa.rs`).
- Zvanična ambasadska stranica Švajcarske navodi približno 1.600 učenika u 90
  nastavnih grupa; Berlin navodi dopunsku i udaljenu nastavu; Prosvjeta ima
  javni kontakt i škole u više gradova. Objave za školske upise mogu biti
  zastarele, pa spisak grupa treba potvrditi pre kontakta.
- Izvori: `https://prosvjeta.at/`,
  `https://berlin.mfa.gov.rs/lat/gradjani`,
  `https://berlin.mfa.gov.rs/ambasada/kontakt`,
  `https://berne.mfa.gov.rs/lat/gradjani`,
  `https://berne.mfa.gov.rs/lat/ambasada/kontakt`.
- U kampanjskom dokumentu dodat je predlog malog pilot-projekta i pojedinačnog
  mejla koji traži dozvoljen način za prosleđivanje roditeljima/nastavnicima;
  nijedan kontakt nije poslat i nema kreiranih naloga.
- `npm test -- --run src/growth-landing.test.ts --reporter=dot` — 1 fajl,
  5/5 prolazno; `git diff --check` — bez grešaka.
## Bezbednosna provera npm zavisnosti (26. decembar 2026)

- Početni `npm audit` prijavio je 21 ranjivost u build/test zavisnostima,
  uključujući kritične nalaze za Capacitor Android/iOS, Vite i `cross-spawn`.
  Kompatibilni paketi su ažurirani kroz lock fajl: Capacitor Android/iOS
  7.6.11, Vite 7.3.8, `cross-spawn` 7.1.2 i povezani paketi.
- Dodati su ciljano ograničeni npm overrides za `glob` 14.0.6,
  `minimatch` 11.0.27 i `tar` 8.0.2. Instalacija ovih prelaznih verzija je
  proverena testovima i buildom; major downgrade `vite-plugin-pwa` nije urađen.
- Provere: `npm ci --ignore-scripts` — uspešno, 0 audit nalaza;
  `npm audit fix` — kompatibilne nadogradnje primenjene, zatim overrides;
  `npm test -- --run` — 61 fajl / 298 testova; `npm run build` — exit 0;
  `npx cap sync android` — uspešno; PWA generisao service worker i precache
  165 fajlova; `npm audit` posle izmena — 0 ranjivosti.
- `ANDROID_HOME` je postavljen samo za lokalni proces na postojeći SDK;
  `android/gradlew.bat assembleDebug --offline --console=plain` — BUILD SUCCESSFUL
  (116 zadataka). iOS build i store/Render objava nisu rađeni. Čist kandidat
  je pripremljen na grani `codex/autonomous-stabilization/slovolov-security-fix`.
