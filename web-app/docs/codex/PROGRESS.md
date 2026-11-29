# Progres

## Android pretplata — lokalno povezivanje sa Play planom — 29. novembar 2026.

- U izvornom Android toku pronađen je raskorak: Play Console ima mesečni
  `rs.slovolov.app.premium.monthly` / `mesecno` plan i aktivnu ponudu
  `trial-7-days`, ali aplikacija je registrovala samo staro jednokratno
  `slovolov_family_unlock`.
- Aplikacija sada registruje mesečni proizvod kao `PAID_SUBSCRIPTION` i na
  Androidu, bira tačnu Play ponudu
  `rs.slovolov.app.premium.monthly@mesecno@trial-7-days` kada je kupiva, inače
  koristi osnovnu ponudu. Sačuvano je prepoznavanje starog jednokratnog prava
  da postojeći kupci ne izgube Premium. Android Premium ekran sada opisuje
  mesečnu obnovu i probni period umesto jednokratne kupovine.
- Dodati su regresioni testovi za zajednički ID, izbor/fallback ponude,
  registraciju Android pretplate i zadržavanje starog prava. Poruke o ceni i
  statusu više nisu pogrešno vezane samo za Apple/StoreKit.
- Ova izmena je lokalni kandidat; nije napravljena/potpisana/otpremljena nova
  Android verzija i nije obavljen stvarni test kupovine sa Play test nalogom.
  Trenutni Play Console izveštaj je pokazivao 0,00 EUR prihoda u poslednjih 28
  dana i nedostupan broj aktivnih kupaca, pa ne postoji dokaz da je ranije bilo
  naplata.
- Ograničenje pre javne objave: nema server-side pretplatničke validacije u
  ovom repozitorijumu. Ona je potrebna za pouzdano oslanjanje na stanje
  pretplate van uređaja i obradu životnog ciklusa; zahteva backend i bezbedno
  upravljanje Google Play Developer API pristupom. Ne pristupati niti
  ispisivati produkcione tajne.
- Provere: `npm test -- --reporter=dot` — 55 fajlova / 271 test PASS;
  `npm run typecheck` PASS; `npm run build` PASS; build sa
  `$env:VITE_COMMERCE_ENABLED='true'; npm run build` PASS (store kandidat);
  `git diff --check` PASS. Vite prijavljuje postojeće upozorenje da je glavni
  JS paket oko 557 kB.
- Nije napravljena/potpisana nova AAB datoteka, nije push-ovano na GitHub i
  nije pokrenut Play checkout. Integracija zato još nije potvrđena na uređaju
  instaliranom preko Play test kanala.
- Proverena je zvanična dokumentacija `cordova-plugin-purchase` v13: Android
  pretplate zahtevaju receipt validator povezan sa Google Play Developer API;
  lokalni račun sam ne daje pouzdano stanje obnove, isteka, grace period-a,
  refundacije ili otkazivanja. U kodu trenutno nema `store.validator`, a
  transakcija se završava u lokalnom `approved` događaju. Potrebno je odabrati
  i podesiti validator (sopstveni backend ili pouzdan pružalac), zatim tok
  promeniti na `approved → verify → verified → finish` i testirati kupovinu,
  obnovu i otkazivanje kroz Play licencni test nalog pre tvrdnje da je
  pretplata potpuno završena.

## Android pretplata — Play podešavanje i build kandidat — 29. novembar 2026.

- Play Console, Slovolov: `rs.slovolov.app.premium.monthly`, osnovni plan
  `mesecno` i ponuda `trial-7-days` prikazani su kao aktivni; plan i proba su
  dostupni u 175 zemalja/regiona, proba 7 dana. Primer cene: Nemačka 3,99 EUR,
  Srbija 549 RSD, Švajcarska 3,60 CHF. Ovo je konfiguracija prodavnice, ne
  dokaz uspešnog checkout-a ili plaćenih pretplatnika.
- Lokalno je napravljen commerce-enabled bundle (`VITE_COMMERCE_ENABLED=true`)
  i `npx cap sync android` je uspešno povezao `cordova-plugin-purchase@13.18.0`.
- `npm test -- --reporter=dot` — 55 fajlova / 271 test PASS;
  `npm run typecheck` — PASS; `npm run build` sa omogućenim Android kupovinama —
  PASS. `android/gradlew.bat -p android assembleDebug` — PASS nakon privremenog
  podešavanja Android SDK putanje u okruženju.
- Play produkcija već koristi `versionCode 32` / Slovolov 3.4.2; zato je
  sledeći Android kandidat podignut na `versionCode 33` / 3.4.3.
- Lokalni upload keystore i tajne nisu prisutni u okruženju; potpisani AAB i
  checkout preko licencnog Play test kanala još nisu provereni. Repo ima GitHub
  Actions `store-aab.yml` koji očekuje potpisne GitHub tajne; potrebno je
  pokrenuti ga na odgovarajućoj grani i proveriti da je AAB stvarno potpisan pre
  unosa u Play.
- Receipt validator nije konfigurisan; obrada obnove, isteka, refund-a i
  otkazivanja ostaje ograničena na lokalni Google Play receipt sve dok ne bude
  povezan proverivač na serveru. Ovo ne sme da se predstavlja kao serverski
  verifikovana pretplata.

## Ponovna potvrda Android pretplate — 29. novembar 2026.

- Google Play Console prikazuje jednu pretplatu: `rs.slovolov.app.premium.monthly`.
- Osnovni plan `mesecno` je aktivan, mesečno se automatski obnavlja i dostupan
  je u 175 zemalja/regiona. Ponuda `trial-7-days` je aktivna u 175 zemalja/
  regiona. Ovo potvrđuje podešavanje proizvoda u Play Console-u, ne stvarnu
  kupovinu niti uspešan checkout u aplikaciji.
- Monetizacijska kontrolna tabla za prethodnih 28 dana prikazuje 0,00 EUR
  prihoda, a broj aktivnih mesečnih kupaca je nedostupan („—“). Ne tvrditi da
  postoje plaćeni pretplatnici bez odgovarajućeg izveštaja.
- Ista read-only provera javnog Render servisa vraća HTTP 200 za `/`, `/de/`,
  `/robots.txt` i `/sitemap.xml`; ovo potvrđuje dostupnost, ne indeksiranje.
- Provere dokumentacione dopune: `npm test -- --run` — 55 fajlova, 268/268
  testova; `python tests/test_landing_seo.py -v` — 3/3; `npm run build` —
  uspešan, 150 PWA precache stavki. Ostaje upozorenje za glavni JS paket od
  556,66 kB. `git diff --check` — bez whitespace grešaka (samo LF/CRLF
  upozorenje na `ORGANIC_GROWTH.md`).

## Polazni Google Play growth podaci — 29. novembar 2026.

- U Google Play Console otvorena je statistika aplikacije Slovolov za poslednjih
  28 dana; poslednji prikazani podatak je 26. novembar. Metrika „Publika koja
  je instalirala“ ima vrednost 10 tog dana, 11 prethodnog dana, a u deset
  vidljivih dnevnih redova vrednosti su 10–14.
- Opis same Play metrike kaže da broji korisnike koji imaju aplikaciju na
  uređaju korišćenom u poslednjih 30 dana. Zato je ovo aktivna instalirana
  publika, a ne lifetime downloads, dnevne nove instalacije ni aktivne
  pretplate. Te tri metrike ostaju odvojene i treba ih očitati iz odgovarajućih
  izveštaja pre izračunavanja levka.
- Organski SEO deploy: commit `a1a8b0c` je na `main`. Read-only javna provera
  `https://slovolov-download.onrender.com/`, `/de/`, `/robots.txt` i
  `/sitemap.xml` vratila je HTTP 200 za sve četiri putanje; početna i nemačka
  strana imaju očekivani sadržaj. Ovo ne dokazuje da su stranice indeksirane.
- Provere nakon dokumentacione dopune: `npm test -- --run` — 55 fajlova,
  268/268 testova; `npm run build` — uspešan, 150 PWA precache stavki (poznato
  upozorenje da je glavni JS paket 556,66 kB); `git diff --check` — uspešno.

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
