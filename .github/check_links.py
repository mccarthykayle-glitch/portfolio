"""Report every broken link on every page: page, URL and error.

Run: python3 .github/check_links.py .
"""
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import unquote, urldefrag, urlsplit
from urllib.request import Request, urlopen

# Sites answer these to automated visitors even when the page works in a browser.
BLOCKED = {401, 403, 429, 999}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "id":
                self.ids.add(value)
            elif name in ("href", "src") and value and value not in self.links:
                self.links.append(value)


def check_web(url):
    """Return (status, detail) where status is OK, BLOCKED or BROKEN."""
    request = Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; link-check)"})
    for attempt in range(3):
        if attempt:
            time.sleep(5)
        try:
            with urlopen(request, timeout=20) as response:
                return "OK", f"HTTP {response.status}"
        except HTTPError as error:
            result = "BLOCKED" if error.code in BLOCKED else "BROKEN", f"HTTP {error.code} {error.reason}"
            if error.code < 500:
                return result
        except (OSError, ValueError) as error:
            result = "BROKEN", str(getattr(error, "reason", error)) or type(error).__name__
    return result


def check_local(site, pages, page, link):
    path, fragment = urldefrag(link)
    target = unquote(urlsplit(path).path) or page
    if not (site / target).is_file():
        return "BROKEN", "file not found"
    if fragment and target in pages and unquote(fragment) not in pages[target].ids:
        return "BROKEN", f"no section with id {fragment!r}"
    return "OK", "found"


def main():
    site = Path(sys.argv[1])
    pages = {path.name: Page(path) for path in sorted(site.glob("*.html"))}
    if not pages:
        sys.exit(f"No HTML pages in {site}")
    urls = sorted({urldefrag(link)[0] for page in pages.values() for link in page.links
                   if urlsplit(link).scheme in ("http", "https")})
    with ThreadPoolExecutor(8) as pool:
        web = dict(zip(urls, pool.map(check_web, urls)))
    counts = {"OK": 0, "BLOCKED": 0, "BROKEN": 0}
    for name, page in pages.items():
        for link in page.links:
            scheme = urlsplit(link).scheme
            if scheme in ("http", "https"):
                status, detail = web[urldefrag(link)[0]]
            elif scheme:
                continue  # mailto:, data: and similar
            else:
                status, detail = check_local(site, pages, name, link)
            counts[status] += 1
            print(f"{status:<7} {name}  {link}  {detail}", flush=True)
    print(f"\n{counts['OK']} working, {counts['BROKEN']} broken, "
          f"{counts['BLOCKED']} blocked automated checks (open these by hand)")
    sys.exit(1 if counts["BROKEN"] else 0)


if __name__ == "__main__":
    main()
