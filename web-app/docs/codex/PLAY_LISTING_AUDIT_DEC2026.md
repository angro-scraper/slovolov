# Slovolov — Google Play listing: critical correction draft

Checked 12 December 2026 against the public Play listing and public Apple
listing. This file is a ready-to-review correction draft only; nothing was
changed in Play Console.

## Confirmed public mismatch

The [public Google Play listing](https://play.google.com/store/apps/details?id=rs.slovolov.app)
currently says “Slolovov” (typo), tells parents the app has no subscriptions,
describes “Slovolov Family” as a one-time purchase, and lists the unrelated
support address `kontakt@sacuvaj-hranu.rs`. The same listing's latest notes say
a 7-day Premium subscription was introduced. This is internally contradictory
and can deter a parent from subscribing or sending a support request.

The [public Apple listing](https://apps.apple.com/de/app/slovolov/id6795110827)
instead describes Premium as an optional monthly subscription with a 7-day
trial and lists the product at 3.99 EUR. Do not copy iOS terms into Play:
Google Play must show the exact offer and renewal price for a user's account
and country. The Play page presently does not disclose the trial correctly in
its long description.

## Draft replacement for the misleading English paragraphs

> Slovolov is a Serbian-language learning app for children aged 4–10. Children
> can explore Serbian Cyrillic and Latin letters, listen to letter and word
> pronunciation, practise writing with a finger, learn numbers, solve short
> quizzes, colour pictures and listen to Serbian fairy tales. Stars and
> progress markers encourage short, low-pressure practice with a parent.
>
> Slovolov Premium is an optional monthly subscription offered through Google
> Play. Eligible new subscribers may be offered a 7-day free trial. After the
> trial, the subscription renews automatically at the price shown by Google
> Play for your account and country unless cancelled before renewal. You can
> review, manage or cancel the subscription in Google Play. The exact product,
> price, trial eligibility and terms are shown in the Google Play purchase
> dialog before you confirm.
>
> For parents: the app contains no third-party ads. Child profiles and learning
> progress are stored on the device. Voice-practice recordings are not sent to
> the internet. Some previously downloaded content may be available offline.

Before pasting, verify each feature and privacy statement against the exact
production binary and Play Data Safety declaration. Check Play's localized
subscription display in at least Serbia, Germany, Austria and Switzerland; do
not promise one common price or trial eligibility across regions.

## Console checklist for the owner

1. Replace every “Slolovov” typo with “Slovolov”.
2. Remove “without subscriptions”, “Slovolov Family”, and “one-time purchase”
   if those do not match the live Play product.
3. Replace support email with `info@amia.rs` after confirming it is monitored.
4. Align short/full descriptions and localized listings with the actual Play
   Premium subscription, not the iOS checkout copy.
5. Preview listing on Play and re-open the public listing after saving; record
   the Play Console change and public propagation separately.

This change may improve trust and conversion, but does not itself generate
installs or subscriptions. Track listing visitors, store acquisitions,
first-open rate, trial starts and paid renewals separately.
