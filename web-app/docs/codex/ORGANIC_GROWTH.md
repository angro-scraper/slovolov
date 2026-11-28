# Slovolov — organski rast i merenje

## Cilj

- 10.000 instalacija/preuzimanja Slovolova.
- 500 aktivnih plaćenih pretplata.
- Ciljni odnos na ciljnoj tački je 5% aktivnih pretplata prema zbiru prijavljenih instalacija/preuzimanja. To je cilj, ne trenutno izmerena konverzija.

## Početno stanje i ograničenja podataka

- Javni Google Play listing trenutno prikazuje samo prag **10+ Downloads** i oznaku **In-App Purchases**. Prag nije tačan broj instalacija i ne govori koliko pretplatnika plaća. Listing navodi poslednje ažuriranje 26. oktobra 2026: <https://play.google.com/store/apps/details?id=rs.slovolov.app>.
- Nemački i austrijski App Store listingi su javni i prikazuju Premium 3,99 € mesečno uz 7 dana probe, ali trenutno navode samo srpski kao jezik aplikacije i nemaju dovoljno ocena za pregled. To je jasan DACH konverzioni eksperiment: nemačka lokalizacija stranice i screenshotova, bez menjanja jezika same aplikacije dok se posebno ne pripremi.
- Tačan Play Console izveštaj nije ponovo potvrđen: otvorena sesija je preusmerila na drugi developerski profil. Apple App Store Connect je tražio ponovnu prijavu. Privatne metrike zato ostaju nepoznate dok se ne otvore ispravni nalozi.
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

## Organski eksperimenti

1. **Popraviti javnu otkrivljivost.** Pustiti SEO kandidat sa nemačkom stranicom, canonical/hreflang oznakama, `robots.txt` i sitemapom. Lokalni paket prolazi testove, ali trenutno javne rute vraćaju 404. U linkovima za škole/udruženja koristiti različite UTM oznake po zemlji i partneru.
2. **Testirati listing umesto nagađanja.** Menjati samo jedan element po eksperimentu: ikonu, prvu sliku ili poruku o učenju ćirilice kroz igru. Meriti jedinstvene install/open klikove i sačekati rezultat/statističku pouzdanost pre primene pobednika. Google Play podržava eksperimente sa grafikama i lokalizovanim listingom; Apple Product Page Optimization testira ikone, slike i preglede.
3. **Pilot sa dijasporom.** Početi sa pet srpskih škola ili udruženja u Nemačkoj, Austriji i Švajcarskoj. Ponuditi nastavniku kratku demonstraciju i kod/link za roditelje; meriti svaki partner odvojeno. Ne slati masovne poruke bez aktuelne potvrde vlasnika i proverenih javnih kontakata.
4. **Sadržaj za roditelje i nastavnike.** Objaviti dva kratka, demonstraciona klipa nedeljno: jedan konkretan zadatak iz aplikacije, šta dete vežba i kako roditelj može zajedno da učestvuje. Bez prikazivanja identiteta dece. Svaki klip vodi na odgovarajući tagged listing.
5. **Učiti iz kohorti.** Posle svake nedelje uporediti izvor instalacije sa prvim otvaranjem, D7/D30 povratkom, probom i plaćenom obnovom. Pojačati kanale koji daju aktivne porodice, ne samo klikove.

## Sledeće kapije

- Potvrditi ispravan developerski nalog za Play Console i App Store Connect i sačuvati tačan početni izveštaj po državi i izvoru.
- Dobiti zasebno odobrenje za push SEO kandidata u `angro-scraper/slovolov`; postojeće odobrenje za Render deploy nije odobrenje za GitHub push.
- Nakon objave proveriti rute, indeksabilnost i označene linkove, pa pokrenuti prvi listing eksperiment tek kada konzola pokaže da je izdanje podobno.

## Zvanična uputstva za merenje

- Google Play eksperimenti listinga: <https://support.google.com/googleplay/android-developer/answer/12053285>.
- Apple izvori akvizicije i funnel: <https://developer.apple.com/help/app-store-connect-analytics/acquisition/acquisition/>.
- Apple optimizacija stranice proizvoda: <https://developer.apple.com/app-store/product-page-optimization/>.
- Javni nemački i austrijski listingi: <https://apps.apple.com/de/app/slovolov/id6795110827> · <https://apps.apple.com/at/app/slovolov/id6795110827>.
