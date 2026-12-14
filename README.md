# Adblock-Extension

MV3 adblock extension (Chromium) using declarativeNetRequest rules + content scripts.

## Rules source

- Rules are synced automatically from the latest [Ghostery Chromium release](https://github.com/ghostery/ghostery-extension/releases).
- The DNR JSON files to combine are listed in `scripts/dnr-source-files.txt` (only files that exist in Ghostery's `rule_resources/` are merged).
- `rule_resources/redirects/` is synced from Ghostery's redirect resources.

## Automation

GitHub Actions workflow: `.github/workflows/sync-ghostery.yml`

- Runs daily (and can be triggered manually, with optional `force` rebuild).
- Checks the latest Ghostery release; skips if that version was already processed.
- Downloads `ghostery-chromium-*.zip`, extracts it, merges matching DNR rule files into `rule_resources/rules.json`, and replaces `rule_resources/redirects/`.
- Commits changes and publishes a **single GitHub release** containing the packed `.crx` (old releases/tags are removed so only the latest remains).

## Manual update

```sh
python3 scripts/update_from_ghostery.py <ghostery_rule_resources_dir> scripts/dnr-source-files.txt <repo_root>
```

`scripts/dnr-source-files.txt` is a newline-delimited list of DNR JSON filenames to take from Ghostery.

## Release signing key

- Workflow uses secret `EXTENSION_PRIVATE_KEY` if available.
- If the secret is missing, workflow generates a temporary key for that run (CRX still builds, but extension ID may change between releases). Add the secret to keep a stable extension ID.
