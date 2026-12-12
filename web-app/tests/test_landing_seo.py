from __future__ import annotations

from html.parser import HTMLParser
import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
EXPECTED_URLS = {
    "sr-Latn": "https://slovolov-download.onrender.com/",
    "de": "https://slovolov-download.onrender.com/de/",
    "fr-FR": "https://slovolov-download.onrender.com/fr/",
    "x-default": "https://slovolov-download.onrender.com/",
}


class LandingMetadataParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.alternates: dict[str, str] = {}
        self.json_ld: list[str] = []
        self.links: list[tuple[str, str]] = []
        self._anchor_href: str | None = None
        self._anchor_text: list[str] = []
        self._read_json_ld = False
        self._script_content: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == "link" and values.get("rel") == "alternate":
            lang = values.get("hreflang")
            href = values.get("href")
            if lang and href:
                self.alternates[lang] = href
        if tag == "script" and values.get("type") == "application/ld+json":
            self._read_json_ld = True
            self._script_content = []
        if tag == "a":
            self._anchor_href = values.get("href")
            self._anchor_text = []

    def handle_data(self, data: str) -> None:
        if self._read_json_ld:
            self._script_content.append(data)
        if self._anchor_href is not None:
            self._anchor_text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script" and self._read_json_ld:
            self.json_ld.append("".join(self._script_content))
            self._read_json_ld = False
        if tag == "a" and self._anchor_href is not None:
            self.links.append((self._anchor_href, " ".join("".join(self._anchor_text).split())))
            self._anchor_href = None
            self._anchor_text = []


class LandingSeoTests(unittest.TestCase):
    def test_serbian_and_german_pages_have_reciprocal_language_alternates(self) -> None:
        for page in (ROOT / "index.html", ROOT / "public" / "de" / "index.html", ROOT / "public" / "fr" / "index.html"):
            with self.subTest(page=page.relative_to(ROOT)):
                parser = LandingMetadataParser()
                parser.feed(page.read_text(encoding="utf-8"))
                self.assertEqual(parser.alternates, EXPECTED_URLS)

    def test_both_pages_describe_the_same_app_without_structured_store_price(self) -> None:
        play_url = "https://play.google.com/store/apps/details?id=rs.slovolov.app"
        serbian_apple_url = "https://apps.apple.com/rs/app/slovolov/id6795110827"
        german_apple_urls = {
            "https://apps.apple.com/de/app/slovolov/id6795110827",
            "https://apps.apple.com/at/app/slovolov/id6795110827",
            "https://apps.apple.com/ch/app/slovolov/id6795110827",
        }
        for page in (ROOT / "index.html", ROOT / "public" / "de" / "index.html"):
            with self.subTest(page=page.relative_to(ROOT)):
                parser = LandingMetadataParser()
                parser.feed(page.read_text(encoding="utf-8"))
                self.assertEqual(len(parser.json_ld), 1)
                structured_data = json.loads(parser.json_ld[0])
                self.assertEqual(structured_data["@type"], "SoftwareApplication")
                self.assertEqual(structured_data["name"], "Slovolov")
                self.assertEqual(structured_data["applicationCategory"], "EducationalApplication")
                expected_store_urls = {play_url, serbian_apple_url}
                if page == ROOT / "public" / "de" / "index.html":
                    expected_store_urls = {play_url, *german_apple_urls}
                if page == ROOT / "public" / "fr" / "index.html":
                    expected_store_urls = {play_url, "https://apps.apple.com/fr/app/slovolov/id6795110827"}
                self.assertEqual(set(structured_data["sameAs"]), expected_store_urls)
                self.assertNotIn("offers", structured_data)

    def test_german_page_answers_parent_purchase_questions_transparently(self) -> None:
        german_page = (ROOT / "public" / "de" / "index.html").read_text(encoding="utf-8")

        self.assertIn("Häufige Fragen von Eltern", german_page)
        self.assertIn("für berechtigte Neukunden eine 7-tägige Probe", german_page)
        self.assertIn("Im App Store Deutschland und Österreich", german_page)
        self.assertIn("3,99&nbsp;€ pro Monat", german_page)
        self.assertIn("CHF&nbsp;3,00", german_page)
        self.assertIn("Bei Google Play hängt das konkrete Kaufmodell von der verfügbaren App-Version", german_page)
        self.assertIn("Preis und Bedingungen vor der Bestätigung", german_page)
        self.assertIn("verlängert sich monatlich automatisch", german_page)
        self.assertIn("bis es im jeweiligen Store gekündigt wird", german_page)
        self.assertIn("Der Store zeigt vor dem Kauf den für Konto und Land geltenden Preis und die Bedingungen an", german_page)
        self.assertNotIn("CHF&nbsp;3,60 bei Google Play", german_page)
        self.assertNotIn("CHF&nbsp;3,60", german_page)
        self.assertIn("ersetzt weder Lehrkräfte noch Unterricht", german_page)

    def test_german_page_links_to_local_app_storefronts_for_dach_families(self) -> None:
        parser = LandingMetadataParser()
        parser.feed((ROOT / "public" / "de" / "index.html").read_text(encoding="utf-8"))
        links = dict(parser.links)
        self.assertEqual(
            links.get("https://apps.apple.com/de/app/slovolov/id6795110827"),
            "App Store Deutschland",
        )
        self.assertEqual(
            links.get("https://apps.apple.com/at/app/slovolov/id6795110827"),
            "App Store Österreich",
        )
        self.assertEqual(
            links.get("https://apps.apple.com/ch/app/slovolov/id6795110827"),
            "App Store Schweiz",
        )
        self.assertTrue(any("utm_campaign=de_diaspora_2026" in href for href, _ in parser.links))

    def test_french_page_is_explicit_about_serbian_content_and_tracks_store_visits(self) -> None:
        page = ROOT / "public" / "fr" / "index.html"
        content = page.read_text(encoding="utf-8")
        parser = LandingMetadataParser()
        parser.feed(content)
        links = dict(parser.links)
        app_store_url = "https://apps.apple.com/fr/app/slovolov/id6795110827"

        self.assertIn('<html lang="fr">', content)
        self.assertIn('rel="canonical" href="https://slovolov-download.onrender.com/fr/"', content)
        self.assertIn("l’interface et les activités sont en serbe", content)
        self.assertIn("pas en français", content)
        self.assertIn("3,99&nbsp;€ par mois", content)
        self.assertEqual(links.get(app_store_url), "Voir sur l’App Store français")
        self.assertTrue(any("utm_campaign=fr_diaspora_2026" in href for href, _ in parser.links))
        self.assertIn("https://slovolov-download.onrender.com/fr/", (ROOT / "public" / "sitemap.xml").read_text(encoding="utf-8"))

    def test_german_landing_exposes_numbers_and_stories_guides(self) -> None:
        parser = LandingMetadataParser()
        parser.feed((ROOT / "public" / "de" / "index.html").read_text(encoding="utf-8"))
        links = dict(parser.links)
        expected = {
            "/de/serbische-zahlen-fuer-kinder/": "Zahlen zu Hause entdecken",
            "/de/serbische-geschichten-fuer-kinder/": "Geschichten gemeinsam lesen",
        }
        sitemap = (ROOT / "public" / "sitemap.xml").read_text(encoding="utf-8")

        for href, label in expected.items():
            with self.subTest(href=href):
                self.assertEqual(links.get(href), label)
                self.assertTrue((ROOT / "public" / href.strip("/") / "index.html").is_file())
                self.assertIn(f"https://slovolov-download.onrender.com{href}", sitemap)

    def test_both_landing_pages_promote_current_coloring_feature_and_measure_play_cta(self) -> None:
        german_page = (ROOT / "public" / "de" / "index.html").read_text(encoding="utf-8")
        serbian_page = (ROOT / "public" / "srpski-za-decu" / "index.html").read_text(encoding="utf-8")

        self.assertIn("30 Ausmalmotive", german_page)
        self.assertIn("30 verschiedene Motive", german_page)
        self.assertIn("utm_medium=landing_page", german_page)
        self.assertIn("utm_campaign=de_diaspora_2026", german_page)
        self.assertIn("utm_content=hero_play", german_page)
        self.assertIn("bojanka sa 30 predmeta", serbian_page)
        self.assertIn("30 različitih predmeta", serbian_page)
        self.assertIn("utm_medium=landing_page", serbian_page)
        self.assertIn("utm_campaign=sr_diaspora_2026", serbian_page)
        self.assertIn("utm_content=hero_play", serbian_page)

    def test_diaspora_pages_offer_teacher_opt_in_without_collecting_student_data(self) -> None:
        expected = {
            ROOT / "public" / "de" / "index.html": (
                "Für Lehrkräfte und serbische Kulturvereine",
                "15-Minuten-Demo anfragen",
                "mailto:info@amia.rs?subject=Unverbindliche%20Slovolov-Demo%20f%C3%BCr%20Lehrkr%C3%A4fte",
                "keine Namen oder Daten von Schülerinnen und Schülern",
            ),
            ROOT / "public" / "srpski-za-decu" / "index.html": (
                "Za nastavnike i srpska kulturna udruženja",
                "Zatražite demonstraciju od 15 minuta",
                "mailto:info@amia.rs?subject=Neobavezna%20Slovolov%20demonstracija%20za%20nastavnike",
                "nisu potrebna imena ni podaci učenika",
            ),
        }

        for page, phrases in expected.items():
            content = page.read_text(encoding="utf-8")
            with self.subTest(page=page.relative_to(ROOT)):
                for phrase in phrases:
                    self.assertIn(phrase, content)
                self.assertNotIn("<form", content.lower())

    def test_serbian_diaspora_landing_is_static_indexable_and_links_to_both_stores(self) -> None:
        page = ROOT / "public" / "srpski-za-decu" / "index.html"
        content = page.read_text(encoding="utf-8")
        parser = LandingMetadataParser()
        parser.feed(content)

        self.assertIn('<html lang="sr-Latn">', content)
        self.assertIn('<link rel="canonical" href="https://slovolov-download.onrender.com/srpski-za-decu/" />', content)
        self.assertIn("Srpski za decu u dijaspori", content)
        self.assertIn("ne zamenjuje nastavnike ili dopunsku nastavu", content)
        self.assertEqual(
            {href for href, _ in parser.links if "play.google.com/store/apps/details" in href or "apps.apple.com/" in href},
            {
                "https://play.google.com/store/apps/details?id=rs.slovolov.app&utm_source=organic_web&utm_medium=landing_page&utm_campaign=sr_diaspora_2026&utm_content=hero_play",
                "https://apps.apple.com/de/app/slovolov/id6795110827",
                "https://apps.apple.com/at/app/slovolov/id6795110827",
                "https://apps.apple.com/ch/app/slovolov/id6795110827",
            },
        )
        self.assertIn("https://slovolov-download.onrender.com/srpski-za-decu/", (ROOT / "public" / "sitemap.xml").read_text(encoding="utf-8"))

    def test_parent_guides_are_reciprocal_indexable_and_use_distinct_play_campaigns(self) -> None:
        guide_pairs = (
            (
                ROOT / "public" / "vodic-srpski-u-dijaspori" / "index.html",
                ROOT / "public" / "de" / "serbisch-zu-hause" / "index.html",
                "sr-Latn",
                "de",
                "sr_diaspora_guide_2026",
                "de_diaspora_guide_2026",
            ),
        )
        sitemap = (ROOT / "public" / "sitemap.xml").read_text(encoding="utf-8")
        for primary, localized, primary_lang, localized_lang, primary_campaign, localized_campaign in guide_pairs:
            primary_parser = LandingMetadataParser()
            localized_parser = LandingMetadataParser()
            primary_parser.feed(primary.read_text(encoding="utf-8"))
            localized_parser.feed(localized.read_text(encoding="utf-8"))

            with self.subTest(page=primary.relative_to(ROOT)):
                self.assertEqual(primary_parser.alternates[primary_lang], f"https://slovolov-download.onrender.com/{primary.parent.name}/")
                self.assertEqual(primary_parser.alternates[localized_lang], f"https://slovolov-download.onrender.com/de/{localized.parent.name}/")
                self.assertTrue(any(primary_campaign in href for href, _ in primary_parser.links))
                self.assertIn("Sedam kratkih", primary.read_text(encoding="utf-8"))
                self.assertIn(f"/de/{localized.parent.name}/", sitemap)

            with self.subTest(page=localized.relative_to(ROOT)):
                self.assertEqual(localized_parser.alternates[primary_lang], f"https://slovolov-download.onrender.com/{primary.parent.name}/")
                self.assertEqual(localized_parser.alternates[localized_lang], f"https://slovolov-download.onrender.com/de/{localized.parent.name}/")
                self.assertTrue(any(localized_campaign in href for href, _ in localized_parser.links))
                self.assertIn("Sieben kurze", localized.read_text(encoding="utf-8"))
                self.assertIn(f"/{primary.parent.name}/", sitemap)

    def test_alphabet_guides_are_reciprocal_indexable_and_have_distinct_store_attribution(self) -> None:
        serbian = ROOT / "public" / "vodic-azbuka-srpski-deca" / "index.html"
        german = ROOT / "public" / "de" / "serbisches-alphabet-kinder" / "index.html"
        pages = (
            (serbian, "sr-Latn", "de", "sr_alphabet_guide_2026", "Srpska azbuka za decu"),
            (german, "de", "sr-Latn", "de_alphabet_guide_2026", "Serbisches Alphabet für Kinder"),
        )
        sitemap = (ROOT / "public" / "sitemap.xml").read_text(encoding="utf-8")

        for page, language, other_language, campaign, title in pages:
            content = page.read_text(encoding="utf-8")
            parser = LandingMetadataParser()
            parser.feed(content)
            canonical = f"https://slovolov-download.onrender.com/{page.parent.relative_to(ROOT / 'public').as_posix()}/"

            with self.subTest(page=page.relative_to(ROOT)):
                self.assertIn(title, content)
                self.assertEqual(parser.alternates[language], canonical)
                self.assertEqual(
                    parser.alternates[other_language],
                    "https://slovolov-download.onrender.com/" + (
                        "de/serbisches-alphabet-kinder/" if language == "sr-Latn" else "vodic-azbuka-srpski-deca/"
                    ),
                )
                self.assertTrue(any(campaign in href for href, _ in parser.links))
                self.assertTrue(any("play.google.com/store/apps/details" in href for href, _ in parser.links))
                self.assertTrue(any("apps.apple.com/" in href for href, _ in parser.links))
                self.assertIn(canonical, sitemap)
                self.assertIn("bez pritiska" if language == "sr-Latn" else "ohne Druck", content)

        for source in (
            ROOT / "public" / "srpski-za-decu" / "index.html",
            ROOT / "public" / "de" / "index.html",
            ROOT / "public" / "vodic-srpski-u-dijaspori" / "index.html",
            ROOT / "public" / "de" / "serbisch-zu-hause" / "index.html",
        ):
            with self.subTest(source=source.relative_to(ROOT)):
                expected_guide = "serbisches-alphabet-kinder" if "de" in source.parts else "vodic-azbuka-srpski-deca"
                parser = LandingMetadataParser()
                parser.feed(source.read_text(encoding="utf-8"))
                target = ROOT / "public" / expected_guide / "index.html" if expected_guide == "vodic-azbuka-srpski-deca" else ROOT / "public" / "de" / expected_guide / "index.html"
                self.assertTrue(target.is_file())
                self.assertIn((f"/{expected_guide}/", "Vodič: srpska azbuka za decu") if expected_guide == "vodic-azbuka-srpski-deca" else (f"/de/{expected_guide}/", "Ratgeber: Serbisches Alphabet für Kinder"), parser.links)

    def test_numbers_and_stories_guides_are_reciprocal_and_attributed(self) -> None:
        guide_pairs = (
            (
                ROOT / "public" / "vodic-brojevi-na-srpskom-deca" / "index.html",
                ROOT / "public" / "de" / "serbische-zahlen-fuer-kinder" / "index.html",
                "Brojevi na srpskom za decu",
                "Serbische Zahlen für Kinder",
                "sr_numbers_guide_2026",
                "de_numbers_guide_2026",
            ),
            (
                ROOT / "public" / "vodic-price-na-srpskom-deca" / "index.html",
                ROOT / "public" / "de" / "serbische-geschichten-fuer-kinder" / "index.html",
                "Priče na srpskom za decu",
                "Serbische Geschichten für Kinder",
                "sr_stories_guide_2026",
                "de_stories_guide_2026",
            ),
        )
        sitemap = (ROOT / "public" / "sitemap.xml").read_text(encoding="utf-8")

        for serbian, german, serbian_title, german_title, sr_campaign, de_campaign in guide_pairs:
            sr_parser = LandingMetadataParser()
            de_parser = LandingMetadataParser()
            sr_text = serbian.read_text(encoding="utf-8")
            de_text = german.read_text(encoding="utf-8")
            sr_parser.feed(sr_text)
            de_parser.feed(de_text)
            sr_url = f"https://slovolov-download.onrender.com/{serbian.parent.name}/"
            de_url = f"https://slovolov-download.onrender.com/de/{german.parent.name}/"

            with self.subTest(page=serbian.relative_to(ROOT)):
                self.assertIn(serbian_title, sr_text)
                self.assertEqual(sr_parser.alternates["sr-Latn"], sr_url)
                self.assertEqual(sr_parser.alternates["de"], de_url)
                self.assertTrue(any(sr_campaign in href for href, _ in sr_parser.links))
                self.assertTrue(any("play.google.com/store/apps/details" in href for href, _ in sr_parser.links))
                self.assertTrue(any("apps.apple.com/" in href for href, _ in sr_parser.links))
                self.assertIn(sr_url, sitemap)

            with self.subTest(page=german.relative_to(ROOT)):
                self.assertIn(german_title, de_text)
                self.assertEqual(de_parser.alternates["sr-Latn"], sr_url)
                self.assertEqual(de_parser.alternates["de"], de_url)
                self.assertTrue(any(de_campaign in href for href, _ in de_parser.links))
                self.assertTrue(any("play.google.com/store/apps/details" in href for href, _ in de_parser.links))
                self.assertTrue(any("apps.apple.com/" in href for href, _ in de_parser.links))
                self.assertIn(de_url, sitemap)


if __name__ == "__main__":
    unittest.main()
