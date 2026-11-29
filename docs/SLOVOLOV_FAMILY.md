# Slovolov Family — pošten i pristupačan model

## Ponuda

Slovolov nema reklame. Osnovni sadržaj ostaje besplatan:

- prvih 10 slova azbuke, uključujući učenje, pisanje i bojanku;
- brojevi od 0 do 5;
- prvih 5 celih bajki;
- osnovne igre, kviz, napredak i jedan lokalni profil deteta.

Mesečna **Slovolov Premium** pretplata (7 dana besplatno kada prodavnica vrati
aktivnu probnu ponudu) otključava:

- svih 30 slova i brojeve 0–10;
- svih 37 celih bajki i buduća proširenja sadržaja;
- više profila dece na istom uređaju.

Cena se ne upisuje kao transakcioni iznos u kod: Google Play i Apple vraćaju
stvarnu lokalizovanu cenu i dostupnost probnog perioda za roditelja.

## Bezbednosna pravila

- Kupovina je isključivo iza roditeljske provere.
- Mesečni SKU je `rs.slovolov.app.premium.monthly` na obe platforme.
- Android i iOS proizvod mora biti podešen kao automatski obnovljiva pretplata.
- Stari Android `slovolov_family_unlock` ostaje registrovan kao non-consumable
  samo radi očuvanja ranijih kupaca; ne nudi se novim kupcima.
- `pending`, otkazana ili neuspešna kupovina ne otključava sadržaj.
- Pravo se dodeljuje tek kada prodavnica prijavi stvarno vlasništvo.
- „Vrati kupovinu” proverava isti Google/Apple nalog i ne izmišlja uspeh.
- Pravo je zajedničko svim lokalnim profilima i ne briše se resetovanjem
  dečjeg napretka.
- Javna Web/PWA i razvojna izdanja ne naplaćuju i trenutno ostaju potpuno
  otključana. Ograničenja se uključuju samo u namenskom store buildu sa
  `VITE_COMMERCE_ENABLED=true`, kada je proizvod stvarno aktivan.

Kupovina i vraćanje zahtevaju vezu sa prodavnicom. Već preuzet obrazovni
sadržaj i napredak nastavljaju da rade offline.

## Google Play podešavanje

1. U Play Console za paket `rs.slovolov.app` podesiti `rs.slovolov.app.premium.monthly`
   kao mesečnu pretplatu sa osnovnim planom i opcionom 7-dnevnom probnom ponudom.
2. Proveriti da je osnovni plan aktivan i dostupan u ciljanim zemljama.
3. Zadržati `slovolov_family_unlock` aktivnim radi vraćanja ranijih jednokratnih
   kupovina; aplikacija ga više ne nudi kao novu kupovinu.
4. Postaviti AAB na Internal testing i dodati license tester naloge.
5. Instalirati aplikaciju isključivo preko Play test linka; side-load debug
   APK ne može dokazati stvarnu Play kupovinu.
6. Dokazati: kupovina, otkazivanje, pending tok, ponovno pokretanje,
   reinstalacija i „Vrati kupovinu”.

Android omot koristi `cordova-plugin-purchase` 13.18.0 i Google Billing
9.0.0. Workflow `store-aab.yml` pravi commerce-enabled potpisani AAB tek kada
vlasnik bezbedno doda upload ključ kroz GitHub tajne.

## Apple podešavanje

1. U App Store Connect za bundle `rs.slovolov.app` podesiti auto-renewable
   subscription `rs.slovolov.app.premium.monthly`.
2. Proveriti mesečni period, cenu i dostupnost probne ponude.
3. Dodati lokalizovan naziv, opis i podatke za pregled.
4. Na macOS računaru pokrenuti `npm run cap:sync`, instalirati CocoaPods,
   otvoriti iOS projekat u Xcode-u i podesiti signing.
5. Testirati kupovinu i restore preko StoreKit sandbox/TestFlight naloga.

Potpisani iOS build nije moguć na Windowsu.

## Pre produkcije

Trenutna verzija proverava lokalna store prava bez naloga i sopstvenog servera;
pretplata se proverava preko Google Play/App Store receipt-a, a stari Android
non-consumable se čuva radi kompatibilnosti. Pre komercijalnog širenja
preporučuje se serverska verifikacija računa radi zaštite od prevare i
pouzdanije podrške. To zahteva zaseban privacy/security pregled i ne sme se
uključiti sa tajnim ključem u mobilnom kodu.
