"""Compile the prepared course examples and compare their real output."""
import concurrent.futures
import json
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
LESSONS = json.loads((ROOT / "course.json").read_text(encoding="utf-8"))["lessons"]


def verify(lesson):
    source = ROOT / "examples" / (lesson["id"] + ".cpp")
    if source.read_text(encoding="utf-8") != lesson["code"]:
        return {"id": lesson["id"], "ok": False, "error": "Source differs from course data"}
    if lesson["template"].replace("/* TODO */", lesson["solution"]) != lesson["code"]:
        return {"id": lesson["id"], "ok": False, "error": "Solution does not restore the example"}
    with tempfile.TemporaryDirectory() as folder:
        binary = str(Path(folder) / "main")
        build = subprocess.run(
            ["g++", "-std=c++17", "-Wall", "-Wextra", "-Wpedantic", str(source), "-o", binary],
            text=True, capture_output=True, timeout=30,
        )
        if build.returncode:
            return {"id": lesson["id"], "ok": False, "error": build.stderr}
        run = subprocess.run([binary], input=lesson["stdin"], text=True, capture_output=True, timeout=5)
        return {
            "id": lesson["id"],
            "ok": run.returncode == 0 and run.stdout == lesson["output"] and not build.stderr,
            "warnings": build.stderr,
            "expected": lesson["output"],
            "actual": run.stdout,
        }


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(verify, LESSONS))
    (ROOT / "validation.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    for result in results:
        if not result["ok"]:
            print(json.dumps(result, ensure_ascii=False, indent=2))
    passed = sum(result["ok"] for result in results)
    print(f"Passed {passed}/{len(results)}")
    raise SystemExit(0 if passed == len(results) else 1)
