"""Stop a publish when a section link or a linked file is missing."""
import sys
from html.parser import HTMLParser
from pathlib import Path

site = Path(sys.argv[1])
ids, links = set(), []


class Page(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "id":
                ids.add(value)
            elif name in ("href", "src") and value:
                links.append(value)


Page().feed((site / "index.html").read_text(encoding="utf-8"))
bad = [
    link for link in links
    if (link.startswith("#") and link[1:] not in ids)
    or (not link.startswith(("#", "https://", "mailto:", "data:")) and not (site / link).is_file())
]
if bad:
    sys.exit("Broken links: " + ", ".join(link[:80] for link in bad))
print(f"{len(links)} links checked")
