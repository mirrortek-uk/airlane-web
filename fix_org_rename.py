#!/usr/bin/env python3
"""Rewrite mirrortek-uk -> MirrorGroup in all text fields of blog_posts + doc_pages."""
import os, sys, json, urllib.request, datetime
from dotenv import dotenv_values

BASE = os.path.dirname(os.path.abspath(__file__))
e = dotenv_values(os.path.join(BASE, ".env"))
URL, KEY = e["SUPABASE_URL"], e["SUPABASE_SERVICE_ROLE_KEY"]
OLD, NEW = "mirrortek-uk", "MirrorGroup"
NOW = datetime.datetime.now(datetime.timezone.utc).isoformat()


def req(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(
        URL + "/rest/v1" + path, data=data, method=method,
        headers={"apikey": KEY, "Authorization": "Bearer " + KEY,
                 "Content-Type": "application/json", "Prefer": "return=representation"})
    return json.loads(urllib.request.urlopen(r).read() or b"[]")


def fix_table(table, fields):
    rows = req("GET", f"/{table}?select=id,slug,{','.join(fields)}")
    changed = 0
    for row in rows:
        patch = {}
        for f in fields:
            v = row.get(f)
            if isinstance(v, str) and OLD in v:
                patch[f] = v.replace(OLD, NEW)
        if patch:
            if "updated_at" != f:
                patch["updated_at"] = NOW
            req("PATCH", f"/{table}?id=eq.{row['id']}", patch)
            changed += 1
            print(f"  {row.get('slug', row['id'])}: {len(patch)} fields")
    print(f"{table}: {changed} rows updated")


fix_table("blog_posts", ["body_zh", "body_en", "cover_url", "summary_zh", "summary_en"])
fix_table("doc_pages", ["body_zh", "body_en"])
