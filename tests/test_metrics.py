import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / "data/metrics.json").read_text(encoding="utf8"))


class MerchantTests(unittest.TestCase):
    def test_cohorts(self):
        for period in data["periods"].values():
            shops = period["shops"]
            self.assertEqual(len(shops), len({s["id"] for s in shops}))
            self.assertEqual(sum(s["n"] for s in shops), period["total"]["leads"])
            self.assertEqual(sum(s["buy"] for s in shops), period["total"]["buyers"])
            self.assertEqual(
                [sum(c) for c in zip(*period["groups"])],
                [period["total"]["leads"], period["total"]["buyers"]],
            )
            self.assertTrue(all(0 <= s["skuBuy"] <= s["buy"] <= s["n"] for s in shops))

    def test_shortlist(self):
        shops = [s for s in data["periods"]["1111"]["shops"] if s["n"] >= 100]
        for key, expected in [
            ("n", [22362, 34058, 41654, 57275, 87308]),
            ("intent", [21953, 33211, 44355, 61136, 91515]),
            ("repeat", [23318, 34058, 44797, 61278, 91273]),
        ]:
            ranking = sorted(shops, key=lambda s: (-s[key], -s["n"], s["id"]))
            self.assertEqual(
                [
                    sum(s["buy"] for s in ranking[:limit])
                    for limit in (10, 20, 30, 50, 100)
                ],
                expected,
            )

    def test_page(self):
        page = (ROOT / "docs/index.html").read_text(encoding="utf8")
        self.assertNotIn("__LICENSE__", page)
        self.assertEqual(
            json.loads(page.split('id="metrics">', 1)[1].split("</script>", 1)[0]), data
        )


if __name__ == "__main__":
    unittest.main()
