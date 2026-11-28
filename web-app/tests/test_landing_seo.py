from __future__ import annotations

from html.parser import HTMLParser
import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
EXPECTED_URLS = {
    "sr-Latn": "https://slovolov-download.onrender.com/",
    "de": "https://slovolov-download.onrender.com/de/",
    "x-default": "https://slovolov-download.onrender.com/",
}


class LandingMetadataParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.alternates: dict[str, str] = {}
        self.json_ld: list[str] = []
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

    def handle_data(self, data: str) -> None:
        if self._read_json_ld:
            self._script_content.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script" and self._read_json_ld:
            self.json_ld.append("".join(self._script_content))
            self._read_json_ld = False


class LandingSeoTests(unittest.TestCase):
    def test_serbian_and_german_pages_have_reciprocal_language_alternates(self) -> None:
        for page in (ROOT / "index.html", ROOT / "public" / "de" / "index.html"):
            with self.subTest(page=page.relative_to(ROOT)):
                parser = LandingMetadataParser()
                parser.feed(page.read_text(encoding="utf-8"))
                self.assertEqual(parser.alternates, EXPECTED_URLS)

    def test_both_pages_describe_the_same_app_without_claiming_store_price(self) -> None:
        expected_store_urls = {
            "https://play.google.com/store/apps/details?id=rs.slovolov.app",
            "https://apps.apple.com/rs/app/slovolov/id6795110827",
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
                self.assertEqual(set(structured_data["sameAs"]), expected_store_urls)
                self.assertNotIn("offers", structured_data)


if __name__ == "__main__":
    unittest.main()
