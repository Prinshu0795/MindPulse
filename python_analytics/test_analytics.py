import json
import unittest

from analyzer import analyze_user_data, sanitize_numpy
from report_generator import generate_pdf_report


class AnalyticsTests(unittest.TestCase):
    def test_empty(self):
        data = analyze_user_data([], [], [])
        self.assertEqual(data["current_scores"], {})
        self.assertEqual(data["sleep_energy"], {})
        self.assertTrue(generate_pdf_report("test", data).read().startswith(b"%PDF-"))

    def test_legacy_only_and_report_markup(self):
        rows = [{"trigger": "A & <b>"}] * 3 + [{"trigger": "Unknown"}]
        data = analyze_user_data(rows, [], [])
        self.assertEqual(data["stress_triggers"], [{"name": "A & <b>", "count": 3}])
        self.assertTrue(generate_pdf_report("test", data).read().rstrip().endswith(b"%%EOF"))

    def test_chronology_and_direction(self):
        for kind in ("WHO-5", "PHQ-9", "GAD-7", "PSS-10"):
            rows = [
                dict(type=kind, score=8, completedAt="2026-01-02T00:00:00.123Z"),
                dict(type=kind, score=5, completedAt="2026-01-02T01:00:00+05:30"),
                dict(type=kind, score=1, completedAt="invalid"),
                dict(type=kind, completedAt="2026-01-03"),
            ]
            data = analyze_user_data([], rows, [])
            self.assertEqual(data["current_scores"][kind]["score"], 8)
            self.assertEqual(data["trends"][kind]["change"], 3)
            self.assertEqual(data["trends"][kind]["trend"],
                             "Improving" if kind == "WHO-5" else "Declining")

    def test_comparison(self):
        rows = [dict(createdAt=f"2026-01-{i:02}", stressLevel=8 if i <= 7 else 3,
                     anxietyLevel=4, sleepQuality=6, energyLevel=7) for i in range(1, 15)]
        short = analyze_user_data([], [], rows[:-1] + [{"sleepQuality": 0}])
        self.assertEqual(short["comparison"], {"needed": 1, "metrics": {}})
        result = analyze_user_data([], [], rows[::-1])
        self.assertEqual(result["comparison"]["metrics"]["stressLevel"],
                         {"recent": 3, "previous": 8, "change": -5})
        self.assertEqual(result["comparison"]["metrics"]["energyLevel"]["change"], 0)
        self.assertTrue(generate_pdf_report("test", result).read().startswith(b"%PDF-"))

    def test_dass(self):
        rows = [dict(type="DASS-21", subScores=dict(depression=n, anxiety=2, stress=4))
                for n in [6, 2]]
        rows.append(dict(type="DASS-21", subScores={}))
        data = analyze_user_data([], rows, [])
        self.assertEqual(data["current_scores"]["DASS-21"]["score"], 8)
        self.assertEqual(data["trends"]["DASS-21"]["change"], -4)

    def test_latest_seven_and_correlation(self):
        rows = [dict(sleepQuality=str(i), energyLevel=10-i, createdAt=f"2026-01-0{i}")
                for i in range(8, 0, -1)]
        data = analyze_user_data([], [], rows)
        self.assertEqual(data["sleep_energy"], dict(average_sleep=5, average_energy=5,
                                                   latest_sleep=8, latest_energy=2))
        self.assertEqual(data["correlations"]["sleep_energy"], -1)

    def test_incomplete_and_constant(self):
        rows = [dict(sleepQuality=4, energyLevel=6)] * 5
        rows.extend([dict(sleepQuality=None), dict(energyLevel="bad"), dict(stressTriggers=["Work"])])
        data = analyze_user_data([], [{}], rows)
        self.assertEqual(data["sleep_energy"]["latest_energy"], 6)
        self.assertEqual(data["correlations"], {})
        self.assertEqual(data["stress_triggers"][0]["name"], "Work")
        self.assertEqual(sanitize_numpy([float("nan"), float("inf")]), [None, None])
        json.dumps(data, allow_nan=False)
