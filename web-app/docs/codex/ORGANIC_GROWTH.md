# Slovolov — organski rast i merenje

## Cilj

- 10.000 instalacija/preuzimanja Slovolova.
- 500 aktivnih plaćenih pretplata.
- Ciljni odnos na ciljnoj tački je 5% aktivnih pretplata prema zbiru prijavljenih instalacija/preuzimanja. To je cilj, ne trenutno izmerena konverzija.

## Početno stanje i ograničenja podataka

- Javni Google Play listing ne otkriva tačan zbir instalacija ni broj aktivnih pretplatnika; javno vidljiv broj preuzimanja nije dovoljan da se izračuna napredak ka cilju. Za to su potrebni Play Console izveštaji.
- Nemački i austrijski App Store listingi su javni i prikazuju Premium 3,99 € mesečno uz 7 dana probe, ali trenutno navode samo srpski kao jezik aplikacije i nemaju dovoljno ocena za pregled. To je jasan DACH konverzioni eksperiment: nemačka lokalizacija stranice i screenshotova, bez menjanja jezika same aplikacije dok se posebno ne pripremi.
- Play Console potvrda monetizacije (29. novembar 2026): Android osnovni plan `mesecno` je **Aktivno**, mesečno se automatski obnavlja, a ponuda `trial-7-days` je **Aktivno** sa 7 dana besplatne probe i dostupnošću u 175/175 zemalja. Prikazana cena je 549 RSD u Srbiji, 3,99 EUR u Nemačkoj i Austriji i 3,60 CHF u Švajcarskoj. Ovo dokazuje konfiguraciju u Console-u, ne stvarnu kupovinu, prikaz checkout-a ili broj aktivnih pretplatnika.
- Privatne akvizicione i prihodovne metrike nisu ponovo očitane: trenutni Play Console pregled bio je na stranici plana, ne u izveštajima; App Store Connect je tražio ponovnu prijavu. Brojevi instalacija i plaćenih pretplatnika zato ostaju nepoznati dok se ne pročitaju iz odgovarajućih izveštaja.
- Read-only kontrola javnog Play listinga (12. decembar 2026) otkrila je ozbiljan tekstualni konflikt: opis sadrži tipfeler „Slolovov”, obećava da nema pretplate, navodi „Slovolov Family” kao jednokratnu kupovinu, a podrška pokazuje `kontakt@sacuvaj-hranu.rs`. Istovremeno „Šta je novo” navodi Premium pretplatu sa sedmodnevnim probnim periodom. Ovaj konflikt može narušiti poverenje i kupovnu konverziju; postoji lokalni predlog ispravke u `PLAY_LISTING_AUDIT_DEC2026.md`, ali Console nije menjan.
- Metricool trenutno nema povezanu društvenu mrežu za Slovolov brend (provera 12. decembra 2026). Zato se objave ne mogu zakazati ni meriti kroz taj kanal dok vlasnik ne poveže nalog. Ne praviti lažne naloge niti pokušavati objave bez povezivanja i ovlašćenja.
- Otvoreni Instagram profil je AMIA Technologies, a bio trenutno opisuje BriefAI. To nije Slovolov kanal i ne treba ga koristiti za promociju Slovolova bez odluke vlasnika o brendiranju i izričitog odobrenja za uređivanje/objavljivanje.
- Javni web-pretraživački upiti za Slovolov i srpsko učenje slova izlistali su prodavnice aplikacija, ali nisu vratili Slovolov vodiče kao rezultate. To nije dokaz da vodiči nisu indeksirani; tačan status se mora proveriti u Search Console-u i URL Inspection-u, kojem trenutno nemamo potvrđen pristup.
- Ne sabirati javne prikaze/preuzimanja sa App Store Analytics brojem, niti kupovine/probe sa aktivnim plaćenim pretplatama. Metrike evidentirati zasebno po prodavnici, državi i izvoru.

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

1. **Ukloniti kontradiktorne store informacije.** Popraviti Play opis i podršku prema `PLAY_LISTING_AUDIT_DEC2026.md` uz pregled stvarnog live checkout-a i Data Safety deklaracije. Ne tretirati lokalni nacrt kao javnu ispravku.
2. **Popraviti javnu otkrivljivost.** SEO landing stranice sa canonical/hreflang oznakama, `robots.txt` i sitemapom postoje u lokalnom kandidatu; neke rute su javne, ali roditeljski hub i radni listovi su na javnom sajtu vraćali sadržaj aplikacije. U lokalnom kandidatu je dodat i sedmodnevni štampivi izazov sa sedam aktivnosti, vodičima i Android UTM linkom. Potreban je vlasnički odobren web release, pa tek onda provera indeksiranja kroz Search Console i UTM oznake po zemlji/partneru.
   Posle deploy-a proveriti Google Search Console coverage, sitemap fetch, canonical izabranu od Google-a i URL Inspection za 5 najvažnijih vodiča. Ne zaključivati indeksiranje na osnovu HTTP 200 ili obične web pretrage.
3. **Testirati listing umesto nagađanja.** Tek nakon ispravke i stabilnog release-a menjati jedan element: ikonu, prvu sliku ili poruku o ćirilici. Meriti po zemlji i čekati dovoljno podataka pre izbora pobednika.
4. **Pilot sa dijasporom.** Istraženo je pet relevantnih škola/udruženja ili javnih portala u Austriji, Nemačkoj, Švajcarskoj i Francuskoj, uz još jednu onlajn školu koja okuplja pet zemalja. Niko nije kontaktiran; prvi korak treba biti dobrovoljna demo prijava, ne masovno slanje mejlova.
5. **Distribucija sadržaja.** Četiri objave za roditelje su nacrtane, ali nisu objavljene. Povezati zvaničan društveni kanal preko Metricool/Postiz, objaviti jedan testni obrazovni post, meriti reach → vodič → store listing → install i zatim uskladiti tempo.
6. **Učiti iz kohorti.** Posle svake nedelje uporediti izvor instalacije sa prvim otvaranjem, D7/D30 povratkom, probom i aktivnom plaćenom obnovom. Pojačati kanale koji daju aktivne porodice, ne samo klikove.

## Sledeće kapije

- Potvrditi ispravan developerski nalog za Play Console i App Store Connect i sačuvati tačan početni izveštaj po državi i izvoru.
- Odvojeni nastavnički opt-in poziv je trenutno samo lokalni kandidat; tražiti zasebno odobrenje pre push-a i Render deploy-a.
- Nakon objave proveriti rute, indeksabilnost i označene linkove, pa pokrenuti prvi listing eksperiment tek kada konzola pokaže da je izdanje podobno.

## Zvanična uputstva za merenje

- Google Play eksperimenti listinga: <https://support.google.com/googleplay/android-developer/answer/12053285>.
- Apple izvori akvizicije i funnel: <https://developer.apple.com/help/app-store-connect-analytics/acquisition/acquisition/>.
- Apple optimizacija stranice proizvoda: <https://developer.apple.com/app-store/product-page-optimization/>.
- Javni nemački i austrijski listingi: <https://apps.apple.com/de/app/slovolov/id6795110827> · <https://apps.apple.com/at/app/slovolov/id6795110827>.

## AMIA Growth relay — lokalni kandidat

- Roditeljski opt-in je podrazumevano isključen. Uz saglasnost PWA šalje samo `visitor` događaj i dozvoljene UTM oznake; ID deteta, profil, lekcije, napredak, crteži, audio i kupovine se ne šalju.
- Javni relay prosleđuje samo `visitor` događaj. CORS/origin i rate limit ne dokazuju identitet pošiljaoca; ove posete su približne i nisu dokaz naplate.
- Kupovine i pretplate mogu ući u AMIA funnel tek posle server-to-server potvrde iz Google Play/Apple sistema. Takvi webhook-i i developerske veze još nisu podešeni.
- Relay radi lokalno na laptopu (`127.0.0.1:8766`) i šalje anonimne posete lokalnom AMIA Growth API-ju; projektni ključ je u Windows Credential Manager-u. Javni Funnel na 8443 i PWA build-time `VITE_SLOVOLOV_GROWTH_RELAY_URL` još nisu uključeni. Produkciona PWA zato još ne šalje događaje u AMIA. Za javni korak prvo treba odobriti izlaganje samo relay servisa i potvrditi Render environment postojeće statičke aplikacije.
