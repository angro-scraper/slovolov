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
## SEO landing publish kandidat — 4. decembar 2026.

- Izolovan je kod-only kandidat za dve statičke stranice dijaspore, sitemap i
  SEO regresioni test; interni plan, analitika i lista kontakata nisu deo ove
  publish grane.
- Provere: `python tests/test_landing_seo.py -v` — 5/5 PASS;
  `npm test -- --run --reporter=dot` — 55 fajlova, 268/268 PASS;
  `npm run build` — PASS; obe statičke HTML stranice postoje u `dist/`;
  `git diff --check` — PASS.
- Vite i dalje javlja glavni JavaScript bundle od 556,66 kB (>500 kB).
  Read-only provera produkcije pokazala je da srpska i nemačka landing putanja
  još prikazuju početni ekran aplikacije, pa ovaj kandidat nije javno objavljen.

## Play Console početna metrika — 4. decembar 2026.

- U statistici Slovolova, period 5. septembar–3. decembar 2026, metrika
  „Akvizicija korisnika — novi korisnici” dala je zbir **10** kroz 90 dnevnih
  redova. To nije kumulativni broj preuzimanja; ponovne instalacije nisu u toj
  definiciji. „Publika koja je instalirala” bila je **12** na poslednji dan,
  3. decembra.
- Metrika „Broj mesečnih kupaca (PST8PDT)” prikazala je „Podaci nisu dostupni”.
  Ne zaključivati da je broj kupaca/aktivnih pretplata nula; broj aktivnih
  plaćenih pretplatnika ostaje nepotvrđen bez odgovarajućeg pretplatničkog
  izveštaja.
- Provera je bila samo za čitanje. Izvor: Google Play Console → Slovolov →
  Statistika; period 90 dana, 5. 9–3. 12. 2026; 100 redova po stranici, ukupno
  90 dnevnih zapisa. U konzoli nije sačuvan niti menjan izveštaj.

## SEO navigacija i pretplata — 4. decembar 2026.

- Dijagnoza: PWA service worker ima `navigateFallback: '/index.html'`, pa
  ranije instaliran PWA može da vrati aplikacioni početni ekran umesto javnih
  statičkih stranica za `/de/`, `/de/serbisch-fuer-kinder/` i
  `/srpski-za-decu/`. Ovo je u skladu sa simptomom; produkcija još nije
  ponovo proverena nakon izmene.
- Dodata je eksplicitna `navigateFallbackDenylist` za te landing rute i
  regresioni test koji potvrđuje da se one ne preusmeravaju u app shell, dok
  `/` i `/letters` ostaju izvan denylist-e.
- Provere posle izmene: `npm test -- --run --reporter=dot` — 55 fajlova,
  269/269 testova prolazi; `npm run build` — uspešno; Vite i dalje prijavljuje
  JS bundle od 556,66 kB (>500 kB); TypeScript provera je uključena u build.
- Pokušaj lokalnog runtime smoke testa: `npm run preview -- --host 127.0.0.1`
  je ispisao URL `http://127.0.0.1:4173/`, ali nije otvorio lokalni listening
  socket; PowerShell GET zahtevi su istekli. Zato je potvrđen build i generisani
  service worker, ali ne i vizuelni runtime prikaz iz preview servera.
- Read-only Play Console provera 4. decembra: pretplata
  `rs.slovolov.app.premium.monthly`, osnovni paket `mesecno` i ponuda
  `trial-7-days` su aktivni za 175/175 zemalja/regiona; ponuda daje 7 dana
  besplatno korisnicima koji ranije nisu imali ovu pretplatu. Cena je 3,99 EUR
  u Nemačkoj i Austriji, 549 RSD u Srbiji, a ostale lokalne cene variraju.
  Ovo ne dokazuje da je kupovni tok u aplikaciji prošao test niti koliko ima
  aktivnih kupaca.
- Nema javnog deploy-a: PWA izmena je samo lokalna na kandidatskoj grani.

## Android mesečna pretplata — 4. decembar 2026.

- U Play Console UI proverena je aplikacija Slovolov i postojeći proizvod
  `rs.slovolov.app.premium.monthly`: osnovni plan `mesecno` je aktivan sa
  mesečnim automatskim obnavljanjem; ponuda `trial-7-days` je aktivna sa
  7-dnevnim probnim periodom za nove kupce i dostupna u 175/175 zemalja.
  Prikazane lokalne cene uključuju Nemačku/Austriju 3,99 EUR i Srbiju 549 RSD.
  Nisu menjani plan, cene ni ponuda u konzoli.
- Ispravljen je Android kupovni tok: isti mesečni SKU koji koristi App Store
  sada se registruje kao Google Play pretplata; 7-dnevna proba i mesečna cena
  čitaju se iz ponude prodavnice. Stari SKU
  `slovolov_family_unlock` ostaje registrovan kao legacy jednokratna kupovina,
  pa njegova potvrđena aktivna kupovina i dalje otključava Premium.
- Android paywall više ne obećava jednokratnu kupovinu; prikazuje mesečno
  obnavljanje, cenu/probni period iz prodavnice i uputstvo za upravljanje preko
  Google Play-a. Poruke o dostupnosti pretplate su neutralne za obe prodavnice.
- Regresioni testovi pokrivaju Android registraciju mesečnog SKU-a, legacy
  pravo, ponudu sa cenom i probnim periodom, kao i tekst Android paywall-a.
- Provere: ciljani testovi (`npm test -- --run src/config/commerce.test.ts
  src/services/purchases.test.ts src/App.test.tsx -t "Android Premium|Slovolov
  store release|Slovolov Premium pretplata"`) — 3 fajla, 16 prolazi;
  `npm run typecheck` — uspešno; `npm test` — 55 fajlova, 271/271 prolazi;
  `npm run build` — uspešno. Build i dalje upozorava da je glavni JS bundle
  556,68 kB (>500 kB).
- Kupovina nije ručno testirana preko Play billing test track-a, niti je AAB
  poslat u Play. Izmena je lokalna na kandidat-grani; aplikacija u produkciji
  još nema dokazano aktivan Android checkout dok novi build ne prođe testiranje
  i izdavanje.

## Android probna ponuda i izdanje 3.4.3 — 5. decembar 2026.

- Android-only kandidat je odvojen od SEO implementacije na grani
  `codex/android-subscription-release`, zasnovanoj na `origin/main` plus
  Android Premium integracija. Android izdanje je podignuto na versionCode 33
  i versionName 3.4.3; iOS projekat i izdanje 3.4.2 nisu menjani.
- Kupovni tok sada bira Play ponudu sa sedmodnevnim `FreeTrial` i za prikaz i
  za `store.order`, čak i kada prodavnica vrati osnovni plan kao prvu ponudu.
  Dodati su regresioni testovi izbora probe i slanja baš te ponude u checkout.
- U ovoj izolovanoj kopiji `npm test` nije pokrenut: nema lokalnih
  `node_modules`, a `npm ci --offline --ignore-scripts` završio je sa
  `ENOTCACHED` za `zustand@5.0.14`; spoljašnja mreža nije dostupna. Isti
  offer-selection kod i regresioni testovi prolazili su u radnoj kopiji:
  ciljani test 12/12, puna zbirka 272/272, `npm run typecheck` i
  `npm run build` uspešni. Test statičke verzije 3.4.3 dodat je u izolovanu
  kopiju, ali ovde još nije izvršen.
- Lokalni Android build ostaje blokiran: Gradle wrapper ne može da preuzme
  Gradle 8.11.1 zbog nedostupnog `services.gradle.org`; AVD zahteva uključivanje
  Hyper-V/WHPX. Ta prepreka je prevaziđena za potpisani CI build; emulator i
  stvarni Play Billing tok i dalje nisu provereni, a ništa nije poslato u Play.
- Prvi izolovani GitHub Actions run 16 (`47446478336`) instalirao je zavisnosti
  i uspešno prošao proveru tajni, ali regresioni test checkout-a pao je zato što
  je testni fixture zadržao legacy kupovinu aktivnom, pa je očekivano bezbedno
  ponašanje vratilo `verified` pre nego što bi otvorilo novu kupovinu. Fixture je
  ispravljen da ukloni legacy pravo pre provere checkout-a. Build i AAB koraci
  su zbog pada testova bili preskočeni. Drugi CI run 17 (`47446828266`) prošao
  je 270/271 test; ispravljen je opseg promenljive fixture-a koja je bila
  deklarisana u iOS umesto Android testa.
- Treći CI run 18 (`47447087992`, commit `b7cdaa4`) uspešno je završio svih
  55 test fajlova / 271 test, `cap:sync`, potpisani `bundleRelease` i upload
  artefakta `Slovolov-Google-Play-AAB` (artifact ID `15900546615`). Artefakt je
  potpisani AAB za Android 3.4.3 / versionCode 33. Izrada je na izolovanoj
  grani; AAB nije poslat niti objavljen u Google Play Console.
