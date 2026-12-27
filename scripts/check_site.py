"""Offline release checks for a complete checkout. Run with python3 scripts/check_site.py."""
import re
import subprocess
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from lxml import html

root = Path(__file__).resolve().parents[1]
base = "https://hirrok.github.io/cv/"
pages = {p.relative_to(root).as_posix(): html.parse(str(p)) for p in root.rglob("*.html")
         if not any(part.startswith(".") for part in p.relative_to(root).parts)}
assert pages["index.html"].xpath("//link[@rel='canonical']/@href") == [base]

count = 0
for name, page in pages.items():
    ids = page.xpath("//@id")
    assert len(ids) == len(set(ids)), f"Duplicate id in {name}"
    for value in page.xpath("//@href | //@src | //@poster"):
        target = urljoin(base + name, value)
        assert not target.startswith("file:"), (name, target)
        if not target.startswith(base):
            continue
        url = urlsplit(target)
        path = unquote(url.path[len(urlsplit(base).path):]) or "index.html"
        assert (root / path).is_file(), (name, target)
        if url.fragment and path.endswith(".html"):
            assert unquote(url.fragment) in pages[path].xpath("//@id"), (name, target)
        count += 1

for name in ("growth-operations-command-center", "opportunity-intelligence", "roi-estimator",
             "automation-workflow-trace"):
    assert "systems-lab.html" in pages[name + ".html"].xpath("//a/@href"), name
print(f"PASS: {count} references in {len(pages)} pages and Systems Lab return links.")

cv = pages["cv.html"]
pdf = root / cv.xpath("//a[@download]/@href")[0]
text = subprocess.check_output(["pdftotext", "-raw", str(pdf), "-"], text=True)
links = subprocess.check_output(["pdfinfo", "-url", str(pdf)], text=True)
expected = {urljoin(base, url) for url in cv.xpath("//main//a/@href")}
actual = set(re.findall(r"\bAnnotation\s+(\S+)", links))
assert all(link.startswith(("https://", "mailto:")) for link in actual)
assert actual == expected, (expected - actual, actual - expected)
assert all(base + f"case-studies/{slug}.html" in actual
           for slug in ("nvidia-geforce-ph", "recon-plumbing"))
assert text.count("\f") == 2, "Expected two CV pages"

def words(s):
    return "".join(s.replace(" → ", " to ").lower().split())

printed = words(text)
for item in cv.xpath("//main//*[self::h1 or self::h2 or self::h3 or self::p or self::li]"):
    assert words(item.text_content()) in printed, f"PDF mismatch: {item.text_content()[:60]}"
role = cv.xpath("//li[contains(.,'Commercial AI-assisted video production')]")
assert len(role) == 1 and "Client confidential." in role[0].text_content()
for name in ["classic.html", "index.html"]:
    assert words(role[0].text_content()) in words(pages[name].find("body").text_content()), name
print(f"PASS: full web CV text, two pages, {len(actual)} unique public links and role parity.")


# Keep public shortcuts and service choices aligned with the actual brief.
home = pages["index.html"]
assert home.xpath("//nav[@class='routes']/a/@href") == [
    "production.html", "work.html", "work.html#brief"
]
services = set(pages["work.html"].xpath("//select[@id='service']/option/@value"))
for service in ("production", "operations", "fractional"):
    assert service in services
    name = service + ".html"
    assert "work.html?service=" + service + "#brief" in pages[name].xpath("//a/@href")
    assert pages[name].xpath("//link[@rel='canonical']/@href") == [base + name]
film = pages["production.html"].find(".//video")
assert film.get("src") == home.find(".//video").get("src")
assert film.get("poster") == home.find(".//video").get("poster")
assert "controls" in film.attrib and "autoplay" not in film.attrib
print("PASS: homepage shortcuts, service routing and original film assets.")
