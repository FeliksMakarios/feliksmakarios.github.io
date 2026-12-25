import os
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path("_tools").resolve()))
import academic as app


class AcademicTests(unittest.TestCase):
    def test_identity(self):
        self.assertEqual(app.doi("https://doi.org/10.1234/Ex%2F1"), "10.1234/ex/1")
        self.assertEqual(app.key("ABC: Test"), app.key("abc-test"))

    def test_combine(self):
        with patch.object(app, "orcid_works", return_value=[("10.1234/A", "Title")]), \
             patch.object(app, "crossref_works", return_value=[("10.1234/a", "Title"), ("10.1234/b", "Known")]):
            result = app.discover({"title"}, {"10.1234/b"})
        self.assertEqual(list(result["review"]), ["10.1234/a"])
        row = result["review"]["10.1234/a"]
        self.assertTrue(row["possible_title_duplicate"])
        self.assertEqual(len(row["sources"]), 2)

    def test_outage(self):
        with patch.object(app, "orcid_works", side_effect=OSError("offline")), \
             patch.object(app, "crossref_works", return_value=[]):
            self.assertIn("orcid_works", app.discover(set(), set())["errors"])

    def test_draft(self):
        with tempfile.TemporaryDirectory() as temp:
            for folder in ("_publications", "_news", "_data", "_students"):
                shutil.copytree(folder, Path(temp, folder))
            root = Path.cwd()
            try:
                os.chdir(temp)
                code = "10.1234/example"
                item = {"DOI": code, "type": "journal-article", "title": ["Test only"],
                        "author": [{"family": "Example"}], "published": {"date-parts": [[2026]]},
                        "container-title": ["Sample journal"]}
                report = {"review": {code: {"possible_title_duplicate": False}}}
                argv = ["academic.py", "draft", "--doi", code, "--area", "applied-ml", "--sub", "health"]
                with patch.object(app, "discover", return_value=report), patch.object(app, "fetch", return_value={"message": item}), patch.object(sys, "argv", argv):
                    app.main()
                    self.assertIn(code, app.validate()[2])
                    self.assertTrue(any(n["title"]["id"].endswith("Sample journal") for _, n in app.records("news")))
                    with self.assertRaises(ValueError):
                        app.main()
                    item["title"] = ["{{ site.title }}"]
                    with self.assertRaises(ValueError):
                        app.main()
            finally:
                os.chdir(root)


if __name__ == "__main__":
    unittest.main()
