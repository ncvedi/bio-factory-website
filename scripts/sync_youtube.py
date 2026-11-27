#!/usr/bin/env python3
"""
Bio Factory — Zero-Dependency YouTube RSS Sync Helper
Reads channelId from content/site.json, fetches the latest 15 uploads from YouTube's
public RSS feed, and prepends any new uploads cleanly into content/videos.json.

Usage:
  python3 scripts/sync_youtube.py          # Preview new uploads from YouTube
  python3 scripts/sync_youtube.py --write  # Save new uploads into content/videos.json
"""

import json
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_JSON = ROOT / "content" / "site.json"
VIDEOS_JSON = ROOT / "content" / "videos.json"


def guess_chapter(title: str) -> str:
    t = title.lower()
    if any(k in t for k in ["photo", "light reaction", "dark reaction", "z scheme", "proton", "redox", "calvin", "chloroplast", "harvesting"]):
        return "Photosynthesis"
    if any(k in t for k in ["bio", "protein", "lipid", "amino", "enzyme", "nucleic", "monomer", "polymer", "tissue", "polypeptide"]):
        return "Biomolecules"
    if any(k in t for k in ["plant", "algae", "bryophyte", "moss", "liverwort", "pteridophyte", "gymnosperm", "angiosperm", "seed", "monocot", "gametophyte", "sporophyte"]):
        return "Kingdom Plantae"
    if any(k in t for k in ["animal", "porifera", "cnidaria", "ctenophora", "platy", "roundworm", "aschelminthes", "annelid", "earthworm", "arthropod", "cockroach", "echinoderm", "chordat"]):
        return "Kingdom Animalia"
    if any(k in t for k in ["virus", "viroid", "fungi", "monera", "protista", "classification"]):
        return "Biological Classification"
    if any(k in t for k in ["reproduction", "gamete", "embryo", "menstrual"]):
        return "Human Reproduction"
    return "NCERT Biology"


def fetch_rss(channel_id: str):
    rss_url = f"https://www.youtube.com/feeds/videos.xml?channel_id={channel_id}"
    req = urllib.request.Request(rss_url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        xml_bytes = resp.read()
    root = ET.fromstring(xml_bytes)
    ns = {
        "a": "http://www.w3.org/2005/Atom",
        "yt": "http://www.youtube.com/xml/schemas/2015",
    }
    items = []
    for entry in root.findall("a:entry", ns):
        vid = entry.find("yt:videoId", ns).text.strip()
        title = entry.find("a:title", ns).text.strip()
        pub_raw = entry.find("a:published", ns).text.strip()
        link = entry.find("a:link", ns).attrib.get("href", "")
        is_short = "/shorts/" in link
        try:
            dt = datetime.fromisoformat(pub_raw.replace("Z", "+00:00"))
            date_label = dt.strftime("%b %Y")
        except Exception:
            date_label = pub_raw[:10]
        chapter = guess_chapter(title)
        items.append({
            "id": vid,
            "title": title,
            "chapter": chapter,
            "level": "Daily Short" if is_short else "Class 11 • NEET",
            "type": "short" if is_short else "video",
            "duration": "Short" if is_short else "Lesson",
            "date": date_label,
            "featured": not is_short,
            "summary": f"New upload from Clear Biology with Rekha (@BioFactory01) covering {chapter}."
        })
    return items


def main():
    write_mode = "--write" in sys.argv
    site = json.loads(SITE_JSON.read_text(encoding="utf-8"))
    channel_id = site.get("channelId", "UCCl3Lk46VtjcnH82yiyEqbg")

    videos_payload = json.loads(VIDEOS_JSON.read_text(encoding="utf-8"))
    existing_items = videos_payload.get("items", [])
    existing_ids = {item["id"] for item in existing_items}

    latest = fetch_rss(channel_id)
    new_items = [item for item in latest if item["id"] not in existing_ids]

    print(f"Checked @BioFactory01 RSS feed: {len(latest)} recent uploads, {len(new_items)} new.")
    if not new_items:
        print("content/videos.json is already up to date!")
        return

    for item in new_items:
        print(f"  + [{item['type']}] {item['id']} | {item['date']} | {item['title']}")

    if not write_mode:
        print("\nRun with --write to automatically prepend these into content/videos.json.")
        return

    videos_payload["items"] = new_items + existing_items
    VIDEOS_JSON.write_text(json.dumps(videos_payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nUpdated {VIDEOS_JSON} with {len(new_items)} new video(s)!")


if __name__ == "__main__":
    main()
