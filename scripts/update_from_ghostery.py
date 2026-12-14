#!/usr/bin/env python3
import json
import os
import shutil
import sys
from pathlib import Path

# Merge logic adapted from luxysiv/Combine-Json/main.py

def merge_rules(input_files, output_file):
    combined_rules = []
    seen = set()

    for file in input_files:
        path = Path(file)
        if not path.exists():
            print(f"[skip] missing: {path}")
            continue
        try:
            with path.open("r", encoding="utf-8") as f:
                rules = json.load(f)
        except Exception as e:
            print(f"[warn] cannot read {path}: {e}")
            continue

        if not isinstance(rules, list):
            print(f"[warn] not a rules array, skip: {path}")
            continue

        added = 0
        for rule in rules:
            # Fix YouTube rule (same as Combine-Json)
            if (
                isinstance(rule, dict)
                and "condition" in rule
                and isinstance(rule["condition"], dict)
                and "urlFilter" in rule["condition"]
                and "googlevideo.com/videoplayback*&ctier=L&*%2Cctier%2C" in str(rule["condition"].get("urlFilter", ""))
                and "initiatorDomains" in rule["condition"]
                and isinstance(rule["condition"]["initiatorDomains"], list)
            ):
                if "www.youtube.com" in rule["condition"]["initiatorDomains"]:
                    rule["condition"]["initiatorDomains"] = [
                        d for d in rule["condition"]["initiatorDomains"] if d != "www.youtube.com"
                    ]
                    print(f"[fix] removed www.youtube.com from rule id={rule.get('id','unknown')}")

            rule_key = json.dumps({k: v for k, v in rule.items() if k != "id"}, sort_keys=True, ensure_ascii=False)
            if rule_key not in seen:
                seen.add(rule_key)
                combined_rules.append(rule)
                added += 1
        print(f"[ok] {path.name}: {len(rules)} rules, +{added} unique")

    for i, rule in enumerate(combined_rules, start=1):
        if isinstance(rule, dict):
            rule["id"] = i

    out = Path(output_file)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8") as f:
        json.dump(combined_rules, f, separators=(",", ":"), ensure_ascii=False)

    print(f"[done] merged {len(input_files)} sources -> {out} ({len(combined_rules)} rules)")
    return len(combined_rules)


def sync_redirects(src_dir, dst_dir):
    src = Path(src_dir)
    dst = Path(dst_dir)
    if not src.exists() or not src.is_dir():
        raise SystemExit(f"redirects source not found: {src}")

    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)

    # count files
    files = [p for p in dst.rglob("*") if p.is_file()]
    print(f"[done] synced redirects: {len(files)} files -> {dst}")


def main():
    if len(sys.argv) < 4:
        print("Usage: update_from_ghostery.py <ghostery_rule_resources_dir> <names_file> <repo_root>")
        sys.exit(2)

    ghostery_rr = Path(sys.argv[1])
    names_file = Path(sys.argv[2])
    repo_root = Path(sys.argv[3])

    names = []
    for line in names_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        names.append(line)

    if not names:
        raise SystemExit("No rule file names provided")

    # Only combine files that exist in ghostery rule_resources and are in the name list
    input_files = []
    for name in names:
        candidate = ghostery_rr / name
        if candidate.exists():
            input_files.append(candidate)
        else:
            print(f"[skip] not in ghostery: {name}")

    if not input_files:
        raise SystemExit("No matching rule files found in ghostery extraction")

    out_rules = repo_root / "rule_resources" / "rules.json"
    total = merge_rules(input_files, out_rules)

    # Sync redirects from ghostery
    sync_redirects(ghostery_rr / "redirects", repo_root / "rule_resources" / "redirects")

    # Write metadata
    meta = {
        "source": "ghostery/ghostery-extension",
        "combined_from": [p.name for p in input_files],
        "total_rules": total,
    }
    meta_path = repo_root / "rule_resources" / "metadata.json"
    with meta_path.open("w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"[done] wrote {meta_path}")


if __name__ == "__main__":
    main()
