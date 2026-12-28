"""Verify trajectory refresh failure handling keeps the last usable samples."""
from __future__ import annotations

import importlib.util
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "refresh-trajectories.py"


def load_refresh():
    spec = importlib.util.spec_from_file_location("refresh_trajectories", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    return module


def sample_row(time_ms: int, radius_km: float) -> list[float]:
    return [time_ms, radius_km, 0.0, 0.0, 0.0, 7.5, 0.0]


class TrajectoryRefreshTests(unittest.TestCase):
    def setUp(self):
        self.refresh = load_refresh()

    def test_failed_telescope_keeps_previous_file(self):
        previous = [sample_row(1_700_000_000_000 + i * 120_000, 7000.0) for i in range(30)]
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "telescope-ephemerides.json"
            payload = {name: list(previous) for name in ("hubble", "webb", "chandra", "euclid", "tess", "spitzer", "gaia", "kepler")}
            path.write_text(json.dumps(payload), encoding="utf-8")
            with mock.patch.object(self.refresh, "DATA", Path(folder)), mock.patch.object(
                self.refresh, "fetch_horizons", side_effect=ValueError("source unavailable")
            ):
                with self.assertRaises(ValueError):
                    self.refresh.refresh_telescope("hubble", datetime.now(timezone.utc), check=False)
            saved = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(saved["hubble"], previous)

    def test_partial_failure_keeps_failed_craft_and_updates_success(self):
        now_ms = int(datetime.now(timezone.utc).timestamp() * 1000)
        previous = [sample_row(now_ms - 86_400_000 + i * 120_000, 7000.0) for i in range(30)]
        previous[-1][0] = now_ms + 86_400_000
        # Exact 120 s spacing through beyond previous_end so coverage checks pass.
        fresh_start = now_ms - 3_600_000
        fresh_end = now_ms + 2 * 86_400_000
        fresh_ms = list(range(fresh_start, fresh_end + 1, 120_000))

        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "telescope-ephemerides.json"
            payload = {name: list(previous) for name in ("hubble", "webb", "chandra", "euclid", "tess", "spitzer", "gaia", "kepler")}
            path.write_text(json.dumps(payload), encoding="utf-8")

            def fake_fetch(target, step, start, stop):
                if target == -170:
                    raise ValueError("webb feed down")
                header = (
                    f"Target body name: Craft ({target})\n"
                    "Center body name: Earth (399)\n"
                    "Center-site name: BODY CENTER\n"
                    "Reference frame : ICRF\n"
                    "Output units : KM-S\n"
                    "JDUT ,\n"
                )
                rows = []
                for ms in fresh_ms:
                    jd = ms / 86400000 + 2440587.5
                    rows.append(f"{jd:.16f}, A, 7050.0, 0.0, 0.0, 0.0, 7.5, 0.0")
                return header + "$$SOE\n" + "\n".join(rows) + "\n$$EOE\n"

            status = []
            failed = 0
            now = datetime.now(timezone.utc)
            with mock.patch.object(self.refresh, "DATA", Path(folder)), mock.patch.object(
                self.refresh,
                "TARGETS",
                {
                    "hubble": (-48, "2 min", 120, 8, 6300, 7400),
                    "webb": (-170, "6 h", 21600, 157, 900000, 2300000),
                },
            ), mock.patch.object(self.refresh, "fetch_horizons", side_effect=fake_fetch):
                for name in ("hubble", "webb"):
                    try:
                        detail = self.refresh.refresh_telescope(name, now, False)
                        status.append(f"- {name.upper()}: {detail}")
                    except ValueError as error:
                        failed += 1
                        status.append(f"- {name.upper()}: kept previous data ({error})")

            self.assertEqual(status[0].count("kept previous data"), 0, status)
            self.assertEqual(failed, 1)
            self.assertTrue(any("HUBBLE:" in line and "samples through" in line for line in status))
            self.assertTrue(any("WEBB: kept previous data" in line for line in status))
            saved = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(saved["webb"], previous)
            self.assertEqual(saved["hubble"][0][1], 7050.0)
            self.assertNotEqual(saved["hubble"], previous)


if __name__ == "__main__":
    unittest.main()
