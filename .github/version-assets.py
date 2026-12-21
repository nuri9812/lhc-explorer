"""Version local script and stylesheet URLs in the Pages build only."""
import os
import re
import sys
from pathlib import Path

root = Path(sys.argv[1])
version = os.environ["GITHUB_SHA"][:12]
asset = re.compile(r"""(<(?:script|link)\b[^>]*?\s(?:src|href)=["'])([\w./-]+\.(?:js|css))(?=["'])""")


def stamp(match):
    prefix, path = match.groups()
    if not (root / path).is_file():
        raise FileNotFoundError(path)
    return f"{prefix}{path}?v={version}"


for page in root.glob("*.html"):
    html, count = asset.subn(stamp, page.read_text(encoding="utf-8"))
    print(f"{page.name}: {count} assets")
    page.write_text(html, encoding="utf-8")
