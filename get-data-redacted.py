#!/usr/bin/env python3
"""Export all survey responses from the Fastly KV store.

Writes export/responses.csv (all CSVs, one header row) and
export/responses.json (one array of all metadata objects).

Usage: python3 export_responses.py
"""
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request

TOKEN = "token"
STORE_ID = "store-id"
BASE = "https://api.fastly.com"
PREFIX = "resp-"
OUT_DIR = "export"


def request(path, retries=5):
    req = urllib.request.Request(BASE + path, headers={"Fastly-Key": TOKEN})
    last_err = None
    for attempt in range(max(retries, 1)):
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read(), resp.headers
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise
            last_err = e
        except urllib.error.URLError as e:
            last_err = e
        time.sleep(2 ** attempt)
    if last_err:
        raise last_err
    else:
        raise TimeoutError


def list_keys():
    keys, cursor = [], None
    while True:
        params = {"limit": 1000, "consistency": "strong", "prefix": PREFIX}
        if cursor:
            params["cursor"] = cursor
        body, _ = request(f"/resources/stores/kv/{STORE_ID}/keys?{urllib.parse.urlencode(params)}")
        page = json.loads(body)
        keys.extend(page.get("data") or [])
        cursor = (page.get("meta") or {}).get("next_cursor")
        if not cursor:
            return sorted(keys)


def main():
    keys = list_keys()
    print(f"{len(keys)} keys found")

    records, csv_parts = [], []
    for i, key in enumerate(keys, 1):
        path = f"/resources/stores/kv/{STORE_ID}/keys/{urllib.parse.quote(key, safe='')}"
        try:
            body, headers = request(path)
        except urllib.error.HTTPError as e:
            if e.code == 404:  # deleted since listing
                continue
            raise

        # Body is the raw CSV; drop the repeated header row after the first file.
        csv_parts.append(body if not csv_parts else body.split(b"\n", 1)[1])

        # Metadata comes back in the `metadata` response header as JSON.
        meta = json.loads(headers.get("metadata") or "{}")
        if isinstance(meta.get("name"), str):  # stored URL-escaped
            meta["name"] = urllib.parse.unquote_plus(meta["name"])
        meta["id"] = key  # matches the 'participant' column in the CSV
        records.append(meta)
        print(f"{i}/{len(keys)}", "key", key, "metadata", meta)

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(os.path.join(OUT_DIR, "responses.csv"), "wb") as f:
        f.write(b"".join(csv_parts))
    with open(os.path.join(OUT_DIR, "responses.json"), "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2, ensure_ascii=False)

    print(f"wrote {len(records)} responses to {OUT_DIR}/")


if __name__ == "__main__":
    main()
