import json
import xml.etree.ElementTree as ET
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
assert not home.xpath("//nav | //div[@class='wayfinding']")
routes = {
    "index": "classic.html", "cv": "cv.html", "media": "media-lab.html",
    "work": "work.html", "contact": "classic.html#contact", "journal": "journal.html",
    "lab": "systems-lab.html"
}
# A set alone cannot detect two pins for the same route.
assert sorted(home.xpath("//main//a/@data-open")) == sorted(routes)
for i, items in enumerate([['journal','media'], ['cv','work','index'], ['lab','contact']]):
    panel = home.xpath(f"//section[@id='station-{i}']//div[@class='station-art']//a/@data-open")
    assert panel == items, (i, panel)
assert home.xpath("//main//a[@data-open='media' and contains(@aria-label,'Wall photographs')]")
for page, url in routes.items():
    assert home.xpath(f"//main//a[@data-open='{page}' and @href='{url}' and @aria-label]"), page
    assert len(home.xpath(f"//template[@id='sheet-{page}']//h2")) == 1
index_links = home.xpath("//template[@id='sheet-index']//a/@href")
assert set(routes.values()) | {"work.html#brief"} <= set(index_links)
assert len(home.xpath("//template[@id='sheet-brief']//*[@id='draft']")) == 1
assert all(home.xpath(f"//template[@id='sheet-{page}']") for page in home.xpath("//@data-open"))
for name in ('index.html', 'work.html', 'classic.html'):
    assert {'journal.html', 'media-lab.html'} <= set(pages[name].xpath('//a/@href'))
services = set(pages["work.html"].xpath("//select[@id='service']/option/@value"))
for service in ("production", "operations", "fractional"):
    assert service in services
    name = service + ".html"
    assert "work.html?service=" + service + "#brief" in pages[name].xpath("//a/@href")
    assert pages[name].xpath("//link[@rel='canonical']/@href") == [base + name]
film = pages["production.html"].find(".//video")
assert film.get("src") == "workshop/kt02-excerpt.mp4"
assert film.get("poster") == "workshop/office-scene.jpg"
for player in home.xpath("//video"):
    assert player.get("src") == film.get("src") and player.get("poster") == film.get("poster")
    assert "controls" in player.attrib and "autoplay" not in player.attrib
assert film.get("poster") == home.find(".//video").get("poster")
assert "controls" in film.attrib and "autoplay" not in film.attrib
print("PASS: workshop objects, service routing and original film assets.")

# Check discovery independently of the enhanced room.
public = set()
for name, doc in pages.items():
    if any("noindex" in value for value in doc.xpath('//meta[@name="robots"]/@content')):
        continue
    preferred = base if name == "index.html" else base + name
    public.add(preferred)
    canonicals = doc.xpath("//link[@rel='canonical']/@href")
    if canonicals or name in ("journal.html", "journal/ibig-sabihin.html", "media-lab.html", "production.html"):
        assert canonicals == [preferred], name
sitemap = ET.parse(root / "sitemap.xml")
locations = [el.text for el in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert sorted(locations) == sorted(public)
article_path = 'journal/ibig-sabihin.html'
for name in ['journal.html','index.html','work.html','media-lab.html']:
    assert article_path in pages[name].xpath('//a/@href'), name
old_url = 'journal/animation-brief.html'
for name, page in pages.items():
    assert not any(old_url in url for url in page.xpath('//@href | //@content')), name
    assert '20-second animation brief' not in page.getroot().text_content().lower(), name
redirect = pages[old_url]
assert redirect.xpath('//meta[@http-equiv="refresh"]/@content') == ['0;url=../journal.html']
assert redirect.xpath('//meta[@name="robots" and contains(@content, "noindex")]')
assert not redirect.xpath('//article | //script')
assert base+old_url not in locations
assert home.xpath('//template[@id="sheet-journal"]//h2/text()') == ['Ibig Sabihin']
assert len(pages['journal.html'].xpath('//article')) == 1
apple = 'https://podcasts.apple.com/ph/podcast/'
listen_urls = pages[article_path].xpath('//article//a[starts-with(@href,"'+apple+'")]/@href')
assert len(set(listen_urls)) == 3
assert {urlsplit(url).query for url in listen_urls} == {'i=1000687277584','i=1000637603661',''}
assert listen_urls == home.xpath('//section[@id="inspect-journal"]//a[starts-with(@href,"'+apple+'")]/@href')
assert 'production.html' in pages['media-lab.html'].xpath('//a/@href')
for name, kind in [('production.html','VideoObject'),(article_path,'Article')]:
    doc = pages[name]
    item = json.loads(doc.xpath('//script[@type="application/ld+json"]/text()')[0])
    assert item['@type'] == kind and item['@context'] == 'https://schema.org'
    if kind == 'VideoObject':
        assert item['contentUrl'] == base + film.get('src')
        assert item['thumbnailUrl'] == base + film.get('poster')
    else:
        assert item['headline'] == doc.xpath('//h1/text()')[0]
        assert item['mainEntityOfPage'] == base+article_path
        assert item['about']['@type'] == 'PodcastSeries'
        assert item['about']['url'] in listen_urls
        if 'datePublished' in item:
            assert item['datePublished'] == doc.xpath('//time/@datetime')[0]
print(f"PASS: journal, film metadata and {len(public)} public pages in the sitemap.")
