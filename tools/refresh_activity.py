"""Refresh the staged gallery from this Mac's Codex and Claude Code usage logs."""
import argparse
from html import escape
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

SITE = Path(__file__).resolve().parents[1] / "site/new"
STUDY = Path.home() / "Library/CloudStorage/Dropbox/_Projects/Justin/JustinNikolaus.com/homepage-layouts"


def prepare_codex_logs(scratch):
    """Make compressed logs readable by the study's existing deduplicating scanner."""
    mirror = scratch / ".codex/sessions"
    mirror.mkdir(parents=True)
    source = Path.home() / ".codex"
    for directory in ("sessions", "archived_sessions"):
        for log in sorted((source / directory).rglob("*.jsonl*")):
            dest = mirror / log.relative_to(source)
            dest.parent.mkdir(parents=True, exist_ok=True)
            if log.suffix == ".jsonl":
                dest.symlink_to(log)
            elif log.name.endswith(".jsonl.zst"):
                # Only materialize the lines the scanner uses. A full rollout can include large media.
                with dest.with_suffix(".archived.jsonl").open("wb") as out:
                    with subprocess.Popen(["zstd", "-dcq", "--", log], stdout=subprocess.PIPE) as archive:
                        for line in archive.stdout:
                            prefix = line[:160]
                            if (b'"token_usage_record"' in prefix or b'"turn_context"' in prefix
                                    or (b'"event_msg"' in prefix and b'"token_count"' in line[:330])):
                                out.write(line)
                        if archive.wait():
                            raise RuntimeError(f"Could not decompress {log.name}")


def collect(study, scratch):
    # Use the same scanner and price semantics as the original snapshot.
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(study / "scripts"))
    import aggregate_activity
    import scan_claude_usage
    import scan_codex_usage

    cache = scratch / ".activity-cache"
    cache.mkdir()
    subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location", "--max-time", "60",
                    "--output", cache / "models.json", "https://models.dev/api.json"], check=True)
    prices = json.loads((cache / "models.json").read_text())
    if not {"openai", "anthropic"} <= prices.keys():
        raise ValueError("Incomplete provider price catalog")
    prepare_codex_logs(scratch)
    codex = scan_codex_usage.scan(scratch)
    (cache / "codex.json").write_text(json.dumps(codex, separators=(",", ":")))
    scan_claude_usage.scan(Path.home(), cache / "claude.json", cache / "claude-rows.json")
    (cache / "other.json").write_text('{"inventory":[]}')
    aggregate_activity.ROOT = scratch
    aggregate_activity.CACHE = cache
    data = aggregate_activity.aggregate()
    if set(data["apps"]) != {"codex", "claude"}:
        raise ValueError("Usage records are missing for a requested app")
    return data


def replace_regions(page, values):
    for name, value in values.items():
        start = f"<!-- activity:{name} -->"
        end = f"<!-- /activity:{name} -->"
        if page.count(start) != 1 or page.count(end) != 1:
            raise ValueError(f"Missing or repeated activity region: {name}")
        page, count = re.subn(re.escape(start) + ".*?" + re.escape(end),
                              lambda _: start + value + end, page, flags=re.S)
        if count != 1:
            raise ValueError(f"Unmatched activity region: {name}")
    return page


def update_site(study, data, site):
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(study))
    import activity_view as view

    chart, active, start, end = view.heatmap(data)
    table = view.table(data)
    coverage = data["coverage"]
    priced = 100 * data["pricing"]["priced_token_fraction"]
    models = ", ".join(sorted(data["pricing"]["unpriced_models"]))
    pricing = f"{priced:.2f}% of recorded tokens have a matching rate."
    if models:
        pricing += f" Models without a usable price are excluded from the estimate ({escape(models)})."
    payload = json.dumps(data, separators=(",", ":")).replace("<", r"\u003c")
    regions = {
        "index.html": {"table": table, "chart": chart, "days": str(active),
                       "period": f"{start:%b %Y} – {end:%b %Y}",
                       "price": view.money(data["totals"]["cost"]), "percent": f"{priced:.1f}%"},
        "token-activity.html": {"table": table, "pricing": pricing, "date": view.human(coverage["as_of"]),
                                "coverage": f"{view.human(coverage['first_day'])} to {view.human(coverage['last_day'])}",
                                "data": f'<script type="application/json" id="token-activity-data">{payload}</script>'},
    }
    pages = {site / name: replace_regions((site / name).read_text(), values) for name, values in regions.items()}
    for path, html in pages.items():
        path.write_text(html)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--study", type=Path, default=STUDY, help="Original homepage-layouts study checkout")
    args = parser.parse_args()
    with TemporaryDirectory(prefix="gallery-activity-") as work:
        data = collect(args.study.resolve(), Path(work))
        update_site(args.study.resolve(), data, SITE)
    print(f"Updated the staged calendar and explorer through {data['coverage']['last_day']}.")
