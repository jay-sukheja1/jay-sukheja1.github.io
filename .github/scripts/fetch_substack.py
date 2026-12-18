"""Fetch Substack RSS posts and public Notes, then write to public/resources/posts.json."""

from datetime import datetime
from email.utils import parsedate_to_datetime
import html
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

HANDLE = "jaykun1"
USER_ID = 469336356
FEED_URL = f"https://{HANDLE}.substack.com/feed"
NOTES_URL = f"https://substack.com/api/v1/reader/feed/profile/{USER_ID}"
PUBLICATION_URL = f"https://{HANDLE}.substack.com"
OUTPUT_PATH = Path(__file__).resolve().parents[2] / "public" / "resources" / "posts.json"
MAX_ITEMS = 20
CONTENT_NS = "{http://purl.org/rss/1.0/modules/content/}encoded"
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)


def fetch_url(url: str, accept: str) -> bytes:
    """Fetch URL with browser headers, falling back to curl if urllib is blocked."""
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": accept,
        "Accept-Language": "en-US,en;q=0.9",
    }
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.read()
    except (urllib.error.HTTPError, urllib.error.URLError) as exc:
        print(f"urllib failed for {url} ({exc}); trying curl...", file=sys.stderr)
        result = subprocess.run(
            [
                "curl",
                "-fsSL",
                "--max-time",
                "20",
                "-A",
                USER_AGENT,
                "-H",
                f"Accept: {accept}",
                "-H",
                "Accept-Language: en-US,en;q=0.9",
                url,
            ],
            capture_output=True,
            check=True,
        )
        return result.stdout


def strip_html(raw: str) -> str:
    """Remove HTML tags and collapse whitespace into clean plain text."""
    text = re.sub(r"<[^>]+>", " ", raw or "")
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def estimate_read_time(text: str) -> str:
    """Estimate reading time at ~200 words per minute."""
    words = len(text.split())
    minutes = max(1, math.ceil(words / 200))
    return f"{minutes} min read"


def format_pub_date(raw_date: str) -> tuple[str, str]:
    """Return (iso_date, display_date) from an RFC 2822 RSS pubDate string."""
    if not raw_date:
        return "", ""
    try:
        dt = parsedate_to_datetime(raw_date)
        return dt.strftime("%Y-%m-%d"), dt.strftime("%b %d, %Y")
    except (TypeError, ValueError):
        return "", raw_date


def format_iso_date(raw_iso: str) -> tuple[str, str]:
    """Return (iso_date, display_date) from an ISO 8601 timestamp."""
    if not raw_iso:
        return "", ""
    try:
        dt = datetime.fromisoformat(raw_iso.replace("Z", "+00:00"))
        return dt.strftime("%Y-%m-%d"), dt.strftime("%b %d, %Y")
    except ValueError:
        return "", raw_iso


def fetch_rss_posts() -> list[dict]:
    """Download and parse long-form Substack RSS posts."""
    xml_bytes = fetch_url(FEED_URL, "application/rss+xml, application/xml, text/xml, */*")
    root = ET.fromstring(xml_bytes)
    channel = root.find("channel")
    items = channel.findall("item") if channel is not None else []

    posts = []
    for item in items[:MAX_ITEMS]:
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        iso_date, display_date = format_pub_date((item.findtext("pubDate") or "").strip())
        excerpt_raw = strip_html(item.findtext("description") or "")
        excerpt = (excerpt_raw[:157] + "...") if len(excerpt_raw) > 160 else excerpt_raw
        full_text = strip_html(item.findtext(CONTENT_NS) or excerpt_raw)

        if title and link:
            posts.append(
                {
                    "type": "post",
                    "title": title,
                    "link": link,
                    "date": iso_date,
                    "displayDate": display_date,
                    "readTime": estimate_read_time(full_text),
                    "excerpt": excerpt,
                }
            )
    return posts


def fetch_notes() -> list[dict]:
    """Download and parse public Substack Notes authored by the user."""
    raw = fetch_url(NOTES_URL, "application/json, text/plain, */*")
    payload = json.loads(raw.decode("utf-8"))

    notes = []
    for entry in payload.get("items", []):
        context = entry.get("context") or {}
        comment = entry.get("comment") or {}
        if context.get("type") != "note" or comment.get("user_id") != USER_ID:
            continue

        body = (comment.get("body") or "").strip()
        note_id = comment.get("id")
        if not body or not note_id:
            continue

        lines = [line.strip() for line in body.splitlines() if line.strip()]
        first_line = lines[0] if lines else body
        title = (first_line[:97] + "...") if len(first_line) > 100 else first_line
        rest = " ".join(lines[1:]).strip()
        excerpt = (rest[:157] + "...") if len(rest) > 160 else rest

        iso_date, display_date = format_iso_date(comment.get("date") or "")
        notes.append(
            {
                "type": "note",
                "title": title,
                "link": f"https://substack.com/@{HANDLE}/note/c-{note_id}",
                "date": iso_date,
                "displayDate": display_date,
                "readTime": "Note",
                "excerpt": excerpt,
            }
        )
    return notes


def main() -> None:
    items: list[dict] = []
    errors: list[str] = []

    for label, fetcher in (("RSS posts", fetch_rss_posts), ("Notes", fetch_notes)):
        try:
            fetched = fetcher()
            print(f"Fetched {len(fetched)} {label}")
            items.extend(fetched)
        except Exception as exc:
            msg = f"{label} fetch failed: {exc}"
            print(msg, file=sys.stderr)
            errors.append(msg)

    if not items:
        raise RuntimeError(
            "No RSS posts or Notes fetched; keeping existing posts.json.\n"
            + "\n".join(errors)
        )

    items.sort(key=lambda item: item.get("date") or "", reverse=True)
    data = {
        "publication": PUBLICATION_URL,
        "posts": items[:MAX_ITEMS],
    }
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(data['posts'])} items to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
