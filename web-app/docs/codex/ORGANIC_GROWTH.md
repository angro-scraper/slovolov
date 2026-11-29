# Slovolov — organski rast i merenje

## Cilj

- 10.000 instalacija/preuzimanja Slovolova.
- 500 aktivnih plaćenih pretplata.
- Ciljni odnos na ciljnoj tački je 5% aktivnih pretplata prema zbiru prijavljenih instalacija/preuzimanja. To je cilj, ne trenutno izmerena konverzija.

## Početno stanje i ograničenja podataka

- Javni Google Play listing trenutno prikazuje samo prag **10+ Downloads** i oznaku **In-App Purchases**. Prag nije tačan broj instalacija i ne govori koliko pretplatnika plaća. Listing navodi poslednje ažuriranje 26. oktobra 2026: <https://play.google.com/store/apps/details?id=rs.slovolov.app>.
- Nemački i austrijski App Store listingi su javni i prikazuju Premium 3,99 € mesečno uz 7 dana probe, ali trenutno navode samo srpski kao jezik aplikacije i nemaju dovoljno ocena za pregled. To je jasan DACH konverzioni eksperiment: nemačka lokalizacija stranice i screenshotova, bez menjanja jezika same aplikacije dok se posebno ne pripremi.
- Play Console potvrda monetizacije (29. novembar 2026): Android osnovni plan `mesecno` je **Aktivno**, mesečno se automatski obnavlja, a ponuda `trial-7-days` je **Aktivno** sa 7 dana besplatne probe i dostupnošću u 175/175 zemalja. Prikazana cena je 549 RSD u Srbiji, 3,99 EUR u Nemačkoj i Austriji i 3,60 CHF u Švajcarskoj. Ovo dokazuje konfiguraciju u Console-u, ne stvarnu kupovinu, prikaz checkout-a ili broj aktivnih pretplatnika.
- Play Console pregled monetizacije (29. novembar 2026) prikazuje 0,00 EUR ukupnog prihoda za poslednjih 28 dana; kartica aktivnih mesečnih kupaca prikazuje „— / Podaci su nedostupni“, pa se broj kupaca ne može zaključiti iz nje. Detalji pretplate potvrđuju aktivan proizvod i aktivan plan/ponudu, ali ne i kupovinu.
- Android aplikacioni tok je sada lokalno usklađen sa tim planom: isti mesečni product ID kao na iOS-u, Play osnovni plan `mesecno`, izbor aktivne sedmodnevne ponude kada je dostupna i rezervni izbor osnovnog plana. Staro jednokratno Android pravo ostaje prepoznato za postojeće kupce. Ovo je izmena izvornog koda, ne objavljen build; Play checkout, obnova/istek i broj kupaca još zahtevaju test kroz Google Play.
- Tačan broj ukupnih preuzimanja/akvizicija, kampanjski rezultati i aktivni plaćeni pretplatnici još nisu potvrđeni iz odgovarajućih izveštaja. App Store Connect je tražio ponovnu prijavu. Metrika instalirane publike ispod nije zamena za te brojeve.
- Play Console statistika (29. novembar 2026), poslednji dostupni podaci do 26. novembra: metrika „Publika koja je instalirala“ prikazuje 10 korisnika 26. novembra, 11 dana ranije, a u vidljivih deset dnevnih redova raspon je 10–14. Google je definiše kao korisnike koji imaju aplikaciju na uređaju korišćenom u poslednjih 30 dana. Ovo je pokazatelj aktivne instalirane publike, **nije** zbir svih preuzimanja, broj novih instalacija tog dana niti broj pretplatnika. Potrebno je zasebno očitati akvizicije/ukupna preuzimanja i aktivne plaćene pretplate.
- Ne sabirati javni Play prag sa App Store Analytics brojem, niti kupovine/probe sa aktivnim plaćenim pretplatama. Metrike evidentirati zasebno po prodavnici, državi i izvoru.

## Nedeljni kontrolni panel

| Korak levka | Metrika | Izvor |
| --- | --- | --- |
| Otkrivanje | prikazi stranice/listinga i izvor | Play Console; App Store Connect Sources |
| Razmatranje | posete stranici i stopa prelaska na instalaciju | store listing analytics |
| Aktivacija | prve instalacije/first opens i završetak prve lekcije | prodavnice + aplikaciona analitika, ako je pravilno podešena |
| Proba | započete sedmodnevne probe | Google Play / App Store pretplatnički izveštaji |
| Plaćanje | konverzija probe u plaćeni plan | prodavnice, odvojeno Android/iOS |
| Zadržavanje | aktivni plaćeni pretplatnici, obnova, otkazivanje, povraćaj | prodavnice |
| Povratak | D7/D30 zadržavanje i aktivni uređaji | store analytics, uz napomenu o privatnosnim pragovima |

Svake nedelje beležiti datum, državu, kanal, prikaze, preuzimanja, prve otvaranja, početke probe, aktivne plaćene pretplate i otkazivanja. Računati:

- listing konverzija = preuzimanja / prikazi stranice;
- aktivacija = prva otvaranja / preuzimanja;
- proba → plaćeno = nove plaćene pretplate / završene probe;
- aktivna pretplata = trenutno važeća naplaćena pretplata; ne uključuje probu, istekle, refundirane ili otkazane planove koji više nisu aktivni.

## Atribucija preporuka i škola

- Google Play kampanjski linkovi nose `utm_source=parent_share` i
  `utm_campaign=organic_parent_2026_<jezik>`. Play Console dokumentuje UTM
  izvor i kampanju kao dimenzije za duboke linkove ka listingu; izvor se
  prikazuje uz tok „Ads and referrals”. Postojeće roditeljsko deljenje je
  podeljeno po jeziku, a pripremljeni školski materijal po zemlji; posebni
  `utm_campaign` kodovi po ustanovi tek treba da se naprave pre školskog pilota.
  U URL se ne stavlja ime učenika, roditelja ili bilo koji lični identifikator.
- Apple kampanjsko merenje ne sme da izmisli `pt` vrednost: provider token
  mora biti preuzet iz kampanjskog linka napravljenog u App Store Connect-u.
  Dok token nije unet kao konfiguracija, roditeljski Apple link ostaje običan
  App Store URL i instalacije iz njega se ne pripisuju posebnoj kampanji.
- Konzolna atribucija meri agregatne posete/preuzimanja, ne dokazuje da je
  konkretan QR klik izazvao konkretnu pretplatu. Male grupe mogu biti sakrivene
  ili objedinjene zbog pragova privatnosti; nikada ne pokušavati deduplikaciju
  dece ili porodica preko uređaja.
- Ovaj web kandidat ne integriše Android Play Install Referrer API. UTM
  izveštaj iz Play Console-a zato nije povezan sa prvom lekcijom ili kasnijom
  naplatom u aplikaciji; takve stope ne prijavljivati kao kampanjski kohortni
  rezultat bez dodatnog, privatnost-usaglašenog agregatnog merenja.

Zvanični izvori:
[Google Play — razumevanje i rast korisničke baze](https://support.google.com/googleplay/android-developer/answer/9859173),
[Android — Play Install Referrer](https://developer.android.com/google/play/installreferrer/library),
[Apple — Campaign Links](https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links).

## Organski eksperimenti

1. **Popraviti javnu otkrivljivost.** SEO kandidat je poslat na `main` i Render deploy je potvrđen: početna stranica, `/de/`, `robots.txt` i sitemap vraćaju HTTP 200. To dokazuje dostupnost ruta, ne indeksiranje u pretraživaču niti rast organskog saobraćaja. Sledeće treba proveriti Search Console impresije/klikove i koristiti različite UTM oznake po zemlji i partneru.
2. **Testirati listing umesto nagađanja.** Menjati samo jedan element po eksperimentu: ikonu, prvu sliku ili poruku o učenju ćirilice kroz igru. Meriti jedinstvene install/open klikove i sačekati rezultat/statističku pouzdanost pre primene pobednika. Google Play podržava eksperimente sa grafikama i lokalizovanim listingom; Apple Product Page Optimization testira ikone, slike i preglede.
3. **Pilot sa dijasporom.** Početi sa pet srpskih škola ili udruženja u Nemačkoj, Austriji i Švajcarskoj. Ponuditi nastavniku kratku demonstraciju i kod/link za roditelje; meriti svaki partner odvojeno. Ne slati masovne poruke bez aktuelne potvrde vlasnika i proverenih javnih kontakata.
4. **Sadržaj za roditelje i nastavnike.** Objaviti dva kratka, demonstraciona klipa nedeljno: jedan konkretan zadatak iz aplikacije, šta dete vežba i kako roditelj može zajedno da učestvuje. Bez prikazivanja identiteta dece. Svaki klip vodi na odgovarajući tagged listing.
5. **Učiti iz kohorti.** Posle svake nedelje uporediti izvor instalacije sa prvim otvaranjem, D7/D30 povratkom, probom i plaćenom obnovom. Pojačati kanale koji daju aktivne porodice, ne samo klikove.

## Sledeće kapije

- Potvrditi ispravan developerski nalog za Play Console i App Store Connect i sačuvati tačan početni izveštaj po državi i izvoru.
- SEO kandidat je već poslat na `angro-scraper/slovolov/main` i javne rute su proverene; ne ponavljati push/deploy bez nove promene i dozvole.
- Proveriti indeksabilnost i Search Console podatke posle perioda indeksiranja; zatim pokrenuti listing eksperiment tek kada konzola pokaže da je izdanje podobno.

## Zvanična uputstva za merenje

- Google Play eksperimenti listinga: <https://support.google.com/googleplay/android-developer/answer/12053285>.
- Apple izvori akvizicije i funnel: <https://developer.apple.com/help/app-store-connect-analytics/acquisition/acquisition/>.
- Apple optimizacija stranice proizvoda: <https://developer.apple.com/app-store/product-page-optimization/>.
- Javni nemački i austrijski listingi: <https://apps.apple.com/de/app/slovolov/id6795110827> · <https://apps.apple.com/at/app/slovolov/id6795110827>.
