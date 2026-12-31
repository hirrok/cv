import json
import sys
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
    # An existing file can still be the wrong destination. Only the two
    # explicit index choices should take visitors into the Classic site.
    if name != "classic.html":
        for a in page.xpath("//a[@href]"):
            dest = urlsplit(urljoin(base + name, a.get("href")))
            if dest.path == urlsplit(base + "classic.html").path:
                assert name == "index.html" and a.get("href") == "classic.html", (name, a.get("href"))
                assert a.text_content().strip() == "Classic portfolio" and not a.get("data-open")
                assert a.xpath("ancestor::*[@id='sheet-index' or @id='inspect-index']")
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

programs = ['systems-lab.html', 'growth-operations-command-center.html', 'field-to-search.html',
            'pre-production.html', 'campaign-intelligence.html', 'roi-estimator.html']
trace = 'automation-workflow-trace.html'
pilots = ['production&pilot=film','operations&pilot=leads','operations&pilot=search',
          'production&pilot=pre','fractional&pilot=campaign','operations&pilot=payback']
for item,pilot in zip(programs+[trace], pilots+[pilots[1]],strict=True):
    terminal = pages[item]
    assert terminal.xpath('//*[@id="programs"]/a/@href | //*[@id="tools"]/a/@href') == programs
    if item == trace:
        assert terminal.xpath('//a[@aria-current="location"]/@href') == [programs[1]]
        assert trace in pages[programs[1]].xpath('//*[@id="program"]//a/@href')
    else:
        assert terminal.xpath('//a[@aria-current="page"]/@href') == [item]
    assert terminal.xpath('//*[@id="exit"]/@href') == ['index.html#station-2']
    assert terminal.xpath('//*[@id="command"]') and len(terminal.xpath('//h1')) == 1
    assert terminal.xpath('//*[@id="brief"]/@href') == ['work.html?service=' + pilot + '#brief']
    assert not terminal.xpath('//nav | //script[starts-with(@src,"http")]')
    assert not set(terminal.xpath('//a/@href')).intersection(['lead-qualifier.html','content-pillar-architect.html','business-scorecard.html','opportunity-intelligence.html'])
    assert terminal.xpath('//script/@src')[:2] == ['lab/events.js?v=14.1','lab/terminal.js?v=14.1']
    assert all(target in terminal.xpath('//@id') for target in terminal.xpath('//@data-save'))
retired = pages['opportunity-intelligence.html']
assert retired.xpath('//meta[@name="robots" and contains(@content,"noindex")]')
assert programs[4] in retired.xpath('//a/@href')
assert not any('opportunity-intelligence.html' in page.xpath('//a/@href') for page in pages.values())
print(f"PASS: {count} references in {len(pages)} pages and Systems Lab return links.")
print("PASS: six terminal programs, nested trace, assessment redirect and service-specific pilot briefs.")
assert pages["cv.html"].xpath("//*[@id='experience']/h2/text()") == ["Professional experience"]
assert pages["work.html"].xpath("//*[@id='case-studies']//h2/a/@href") == ["case-studies/nvidia-geforce-ph.html"]
for slug, service, source in [("nvidia-geforce-ph", "fractional", "nvidia"), ("recon-plumbing", "operations", "recon")]:
    case = pages[f"case-studies/{slug}.html"]
    assert case.xpath("//*[@id='transfer']//a/@href") == [f"../work.html?service={service}&from={source}#brief"]
    assert case.xpath("//header[contains(@class,'hero-layer-one')]//a[contains(@href,$src)]",src='&from='+source)
work = pages["work.html"]
assert work.xpath("//nav[@class='services']/a/@href") == ["#training", "#workflows", "#campaigns"]
assert work.xpath("//section[@class='offer']/@id") == ["training", "workflows", "campaigns"]
assert work.xpath("//*[@id='packages']//input/@value") == ["lesson", "practice"]
assert work.xpath("//*[@id='revision']//canvas/@id") == ["rough", "revised"]
for project, interest, source in [
        ("the-callback", "training", "callback"), ("red-folder", "operations", "folder"),
        ("isla-house", "fractional", "isla"), ("product-spotlight", "production", "habi"),
        ("last-boat-home", "production", "ferry")]:
    links = pages[project+".html"].xpath("//a/@href")
    assert any(link.startswith("work.html?service="+interest+"&") and
               link.endswith("&from="+source+"#brief") for link in links), project
for target in ("work.html", "media-lab.html", "the-callback.html"):
    assert base+target in pages["cv.html"].xpath("//a/@href")
print("PASS: three service paths, training estimate, review frames, five project inquiries and CV links.")
assert pages["classic.html"].xpath("//footer/a[@href='index.html']")
print("PASS: Systems Lab, case study briefs and explicit Classic navigation.")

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


# cv.html is the master for career facts. A figure changed there must change in every copy.
figures = r"\d[\d,.]*[KM%](?!\w)|\d{1,3}(?:,\d{3})+|\d+(?= search clicks)"
facts = set(re.findall(figures, cv.find(".//main").text_content()))
assert {"51K", "224.5K", "30K", "135K", "639", "47,814", "1.34%"} <= facts, facts
records = {name: " ".join(pages[name].find("body").itertext()) for name in ("index.html", "classic.html")}
records["workshop/workshop.js"] = (root / "workshop/workshop.js").read_text(encoding="utf-8")
for name, record in records.items():
    # Classic has never listed the Instagram audience.
    for fact in facts - ({"22K"} if name == "classic.html" else set()):
        assert re.search(r"(?<![\d.,])" + re.escape(fact) + r"(?!\w)", record), f"{name} is missing {fact} from cv.html"
print(f"PASS: {len(facts)} career figures match across the CV, home page and Classic.")

# One file must have one version tag, or a returning visitor can load a stale copy.
versions = {}
for source in [*root.glob("*.html"), *root.glob("*/*.html"), *root.glob("*/*.css"), *root.glob("*/*/*.css")]:
    for path, tag in re.findall(r"""["'(]([^"'()\s:?]+\.(?:css|js|webp|jpg))(?:\?v=([^"')\s]+))?["')]""",
                                source.read_text(encoding="utf-8")):
        asset = (source.parent / path).resolve()
        assert asset.is_file(), (source.relative_to(root).as_posix(), path)
        versions.setdefault(asset, {}).setdefault(tag, source.relative_to(root).as_posix())
for asset, tags in versions.items():
    assert len(tags) == 1, f"{asset.relative_to(root).as_posix()} has several versions: {tags}"
print(f"PASS: {len(versions)} styles, scripts and images each use one version.")


# Keep public shortcuts and service choices aligned with the actual brief.
home = pages["index.html"]
assert not home.xpath("//nav | //div[@class='wayfinding']")
routes = {
    "index": "#inspect-index", "cv": "cv.html", "media": "media-lab.html",
    "work": "work.html", "contact": "#inspect-contact", "journal": "journal.html",
    "lab": "red-folder.html"
}
# A set alone cannot detect two pins for the same route.
assert sorted(home.xpath("//main//a/@data-open")) == sorted(routes)
for i, items in enumerate([['journal','media'], ['cv','work','index'], ['lab','contact']]):
    panel = home.xpath(f"//section[@id='station-{i}']//div[@class='station-art']//a/@data-open")
    assert panel == items, (i, panel)
assert home.xpath("//main//a[@data-open='media' and contains(@aria-label,'Wall photographs')]")
# The two objects on the archive shelf open distinct destinations without a dialog.
card, = home.xpath("//main//a[@class='calling-card' and @href='work.html' and not(@data-open)]")
assert card.xpath("ancestor::section[@id='station-1']") and 'Work with me' in card.text_content()
external = home.xpath("//main//a[not(@data-open) and not(@class='calling-card')]")
assert len(external) == 2
camera, = (link for link in external if "slr" in link.get("class", "").split())
radio, = (link for link in external if "radio" in link.get("class", "").split())
assert radio != camera
for link in external:
    assert link.xpath("ancestor::section[@id='station-0']")
    assert "pin" in link.get("class", "").split()
    assert link.get("target") == "_blank" and {"noopener", "noreferrer"} <= set(link.get("rel", "").split())
    assert home.xpath("//*[@id='inspect-index']//a/@href").count(link.get("href")) == 1
assert "YouTube" in camera.get("aria-label", "") and "@orrihirro" in camera.get("aria-label", "")
channel = urlsplit(camera.get("href"))
assert (channel.scheme, channel.netloc, channel.path) == ("https", "youtube.com", "/@orrihirro")
assert all(word in radio.get("aria-label", "") for word in ["AM radio", "Ibig Sabihin", "Apple Podcasts"])
assert radio.get("href") == "https://podcasts.apple.com/ph/podcast/ibig-sabihin/id1696273985"
assert (root / "workshop/archive-radio.webp").is_file()
print("PASS: one AM radio for Apple Podcasts and one SLR for YouTube, with matching fallbacks.")
for page, url in routes.items():
    link, = home.xpath(f"//main//a[@data-open='{page}' and @href='{url}' and @aria-label]")
    # Every clickable object gets one visible marker, including the engraved index.
    assert len(link.xpath('descendant-or-self::*[contains(concat(" ", normalize-space(@class), " "), " pin ")]')) == 1, page
    if page == "lab":
        assert not home.xpath("//template[@id='sheet-lab']")
        assert home.xpath("//*[@id='inspect-lab']//a[@href='red-folder.html']")
    else:
        assert len(home.xpath(f"//template[@id='sheet-{page}']//h2")) == 1
    assert all(href == url for href in home.xpath(f"//a[@data-open='{page}']/@href")), page
for index_id in ("sheet-index", "inspect-index"):
    index_links = home.xpath(f"//*[@id='{index_id}']//a/@href")
    assert index_links.count("classic.html") == 1
    assert {"cv.html", "media-lab.html", "work.html", "journal.html", "red-folder.html",
            "work.html#brief"} <= set(index_links)
assert home.xpath("//template[@id='sheet-index']//a[@data-open='contact']")
assert home.xpath("//*[@id='inspect-contact']//a[@href='work.html#brief']")
assert len(home.xpath("//template[@id='sheet-brief']//*[@id='draft']")) == 1
assert all(home.xpath(f"//template[@id='sheet-{page}']") for page in home.xpath("//@data-open") if page != "lab")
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
subprocess.run([sys.executable, str(root / "scripts/sync_media.py"), "--check"], check=True)
media = pages["media-lab.html"]
catalog = json.loads((root/'media-lab/projects.json').read_text(encoding='utf-8'))
assert [item["id"] for item in catalog] == ['the-callback', 'red-folder', 'isla-house', 'product-spotlight', 'last-boat-home']
for page in (media, home):
    gallery, = page.xpath("//section[@class='lab-gallery']")
    posters = gallery.xpath(".//div[@class='gallery-posters']/a[@class='lab-poster']")
    assert [el.get('href') for el in posters] == [item['page'] for item in catalog]
    assert [el.get('id') for el in posters] == [item['id'] for item in catalog]
    assert len(gallery.xpath('.//a')) == len(posters) + int(page is media)
    assert not gallery.xpath(".//script | .//video | .//audio | .//iframe | .//form | .//button | .//details")
    assert not page.xpath("//script[starts-with(@src,'media-lab/')]")
    assert page.xpath("//link[starts-with(@href,'media-lab/gallery.css')]")
    for link, item in zip(posters, catalog):
        assert link.xpath(".//strong/text()") == [item['title']]
        assert link.xpath(".//img/@src") == [item['cover']]
        length = f"~{item['minutes']} min" if 'minutes' in item else item['duration'] + ' film'
        assert length in link.text_content() and item['hook'] in link.text_content()
        for ref in (link.get("aria-labelledby")+' '+link.get("aria-describedby")).split():
            assert link.xpath('.//*[@id=$ref]',ref=ref)
        assert pages[item['page']].xpath("//a[@href=$uri]",uri='media-lab.html#'+item['id'])
assert pages["red-folder.html"].xpath('//a[@href="index.html#station-2"]')
assert len(pages["red-folder.html"].xpath('//button[@data-file]')) == 3
assert pages["production.html"].xpath('//a[@href="red-folder.html"]')
assert catalog[0]['minutes'] == 1 and catalog[0]['duration'] == '00:12'
assert pages["case-studies/recon-plumbing.html"].xpath('//a[@href="../field-to-search.html"]')
assert pages[programs[1]].xpath('//section[@class="ticket"]//a[@href="roi-estimator.html"]')
assert media.xpath("//a[@href='index.html#station-0']")
assert not media.xpath('//video | //script | //link[@rel="preload" and @as="video"]')
assert home.xpath("//template[@id='sheet-media']//h2/text()")==['Project Gallery']
boat = pages['last-boat-home.html']
assert boat.xpath("//a[@href='media-lab.html#last-boat-home']")
screen, = boat.xpath("//div[@class='ml-gate']/video")
assert screen.get("poster") == "media-lab/mara.webp"
assert screen.get("preload") == "none" and not screen.get("src")
assert "playsinline" in screen.attrib and "autoplay" not in screen.attrib
assert boat.xpath("//div[@class='ml-keys']/a/@href") == ["media-lab/ticket.mp4", "media-lab/traveler.mp4"]
lab, = boat.xpath("//section[@class='ml']")
assert lab.xpath(".//video") == [screen]
assert lab.xpath(".//*[@data-treatment]") and lab.xpath(".//footer/a[@data-open='brief']")
assert not re.search(r'ibig[ -]sabihin|podcasts[.]apple|ml-shelf|who knows where the file|production[.]html|pilot=short|kt02-|product-spotlight|component-studio', html.tostring(lab, encoding="unicode"), re.I)
assert lab.xpath(".//a[contains(concat(' ',normalize-space(@class),' '),' ml-next ')]/@href") == [
    'behind-the-camera.html', 'cutting-room.html']
assert boat.xpath("//a[@id='camera']/@href")==['behind-the-camera.html']
assert boat.xpath("//a[@id='edit']/@href")==['cutting-room.html']
for page in (boat,pages['cutting-room.html'],pages['behind-the-camera.html']):
    assert page.xpath("//script[starts-with(@src,'media-lab/boat.js') and @defer]")
subprocess.run(['node',str(root / 'scripts/test-gallery.cjs')],check=True)
callback = pages['the-callback.html']
assert callback.xpath('//canvas[@id="camera"]') and callback.xpath('//canvas[@id="photo"]')
assert callback.xpath('//form[@id="concept" and not(@action)]')
for file in callback.xpath('//script/@src'):
    subprocess.run(['node','--check',str(root / urlsplit(file).path)],check=True)
for name in ['dispatch.mp3','back.mp3','clear.mp3','van.webp','lane.webp','sky.webp','roof.webp','radio.webp']:
    assert (root / 'media-lab/callback' / name).stat().st_size > 0
subprocess.run(['node',str(root / 'scripts/test-callback.cjs')],check=True)
spotlight = pages['product-spotlight.html']
assert spotlight.xpath('//a[@href="media-lab.html#product-spotlight"]')
assert spotlight.xpath('//a[starts-with(@href,"component-studio.html?")]/@data-studio') == ['layers', 'camera']
assert spotlight.xpath('//video[@playsinline and @controls and @preload="none" and not(@src) and not(@autoplay)]')
assert spotlight.xpath('//main/section/@id') == ['upgrade', 'design', 'trade', 'studio', 'brand']
assert spotlight.xpath('//link[@rel="canonical"]/@href') == [base + 'product-spotlight.html']
assert not spotlight.xpath('//form[@action] | //script[starts-with(@src,"http")]')
assert spotlight.xpath('//dialog//a[starts-with(@href,"mailto:hirro.kuizon@gmail.com")]')
subprocess.run(['node',str(root / 'scripts/test-spotlight.cjs')],check=True)
studio = pages['component-studio.html']
assert studio.xpath('//a[@href="product-spotlight.html#studio"]')
modes = studio.xpath('//nav/button/@data-mode')
assert modes == ['product','layers','inside','camera','film']
assert set(modes).issubset(studio.xpath('//@id'))
assert studio.xpath('//video[@playsinline and @controls and not(@autoplay) and @preload="none"]')
assert studio.xpath('//dialog//a[starts-with(@href,"mailto:")]')
subprocess.run(['node',str(root / 'scripts/test-component.cjs')],check=True)
cutting = pages['cutting-room.html']
assert cutting.xpath('//a[@data-boat-return and @href="last-boat-home.html#edit"]')
assert cutting.xpath('//video[@playsinline and @muted and not(@autoplay)]')
assert cutting.xpath('//a[@download="Campaign-Delivery-Plan.pdf"]')
for field, values in {'format': ['w','v','s'], 'length': ['6','15'], 'hook': ['t','m'], 'message': ['r','c','b']}.items():
    assert cutting.xpath('//input[@name=$name and @type="radio"]/@value',name=field)==values
subprocess.run(['node',str(root / 'scripts/test-cutting.cjs')],check=True)
bench = pages['behind-the-camera.html']
tabs = bench.xpath('//button[@role="tab"]')
assert [t.get('aria-controls') for t in tabs] == ['panel-'+n for n in ('layers','motion','camera','sound')]
assert all(bench.xpath('//section[@role="tabpanel" and @id=$name and @aria-labelledby=$tab]', name=t.get('aria-controls'), tab=t.get('id')) for t in tabs)
assert bench.xpath('//@data-layer') == ['1','2','4','8']
assert bench.xpath('//@data-pose') == ['0','12','18','30']
assert bench.xpath('//@data-camera') == ['locked','film','push']
assert bench.xpath('//input[@id="clock" and @min="0" and @max="59"]')
assert bench.xpath('//a[@data-boat-return and @href="last-boat-home.html#camera"]')
for camera in bench.xpath('//@data-camera'):
    for n in range(3):
        atlas = root / f'media-lab/booth/{camera}{n}.webp'
        with atlas.open('rb') as data:
            assert data.read(12)[8:] == b'WEBP', atlas
print("PASS: Behind the Camera entry points, control panels, 60-frame clock and harbor atlases.")
for player in home.xpath("//video[not(parent::div[@class='ml-gate'])]"):
    assert player.get("src") == film.get("src") and player.get("poster") == film.get("poster")
    assert "controls" in player.attrib and "autoplay" not in player.attrib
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
    if canonicals or name.startswith(("journal/", "media-lab/")) or name in ("journal.html", "media-lab.html", "production.html"):
        assert canonicals == [preferred], name
sitemap = ET.parse(root / "sitemap.xml")
locations = [el.text for el in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert sorted(locations) == sorted(public)
# The notebook, the journal and the sitemap share one set of published posts.
subprocess.run([sys.executable, str(root / "scripts/sync_journal.py"), "--check"], check=True)
hub = pages["journal.html"]
entries = hub.xpath("//article//h2/a/@href")
assert entries and len(set(entries)) == len(entries)
assert len(hub.xpath("//article")) == len(entries)
assert entries[0] == 'journal/welcome.html'
assert entries[0] in pages['work.html'].xpath('//a/@href')
assert set(entries) == {name for name in pages if name.startswith("journal/") and base+name in public}
assert home.xpath('//template[@id="sheet-journal"]//h2/text()') == ['Field Journal']
assert home.xpath('//*[@id="journal-questions"]/a/@href') == entries
assert home.xpath('//*[@id="inspect-journal"]//div[@class="popup-paper"]//a/@href') == entries
collection = json.loads(hub.xpath('//script[@type="application/ld+json"]/text()')[0])
assert collection['@type'] == 'CollectionPage'
assert [v['url'] for v in collection['mainEntity']['itemListElement']] == [base+n for n in entries]
for doc in [hub.getroot(), *(pages[n].getroot() for n in entries),
            *home.xpath('//*[@id="inspect-journal" or @id="sheet-journal"]')]:
    assert not re.search(r'ibig[ -]sabihin|podcasts[.]apple', html.tostring(doc, encoding="unicode"), re.I)
terms, descriptions = set(), set()
for name in entries:
    doc = pages[name]
    welcome = name == "journal/welcome.html"
    title, = doc.xpath('//article/h1/text()')
    answer, = doc.xpath('//p[@class="standfirst"]/text()')
    assert doc.xpath('//title/text()')[0].startswith(title)
    assert doc.xpath('//meta[@name="description"]/@content') == [answer] and answer not in descriptions
    descriptions.add(answer)
    assert doc.xpath('//meta[@property="og:url"]/@content') == [base + name]
    article = json.loads(doc.xpath('//script[@type="application/ld+json"]/text()')[0])
    assert article['@type'] == 'Article'
    assert article['articleSection'] == ('Field Journal' if welcome else 'AI Core')
    assert article['headline'] == title and article['description'] == answer
    assert article['mainEntityOfPage'] == base + name and article['isPartOf']['url'] == base+'journal.html'
    assert article['author']['name'] == doc.xpath('//a[@rel="author"]/text()')[0]
    if welcome:
        assert doc.xpath('//article[@data-kind="welcome"]/p[@class="closing"]')
        assert 'welcome' in title.lower() and 'CV' in answer
        assert '../cv.html' in doc.xpath('//article//a/@href')
        if len(entries) == 1:
            assert home.xpath('//*[@id="journal-opening"]/text()') == [answer]
            assert 'Turn the pages' not in home.xpath('//*[@id="sheet-journal"]')[0].text_content()
    else:
        assert title.endswith('?') and 'AI Core' in doc.getroot().text_content()
        topics = doc.xpath('//p[@class="topics"]/span/text()')
        assert topics == article["keywords"] and len(set(topics)) >= 2
        primary = topics[0].casefold()
        assert primary in title.casefold() and primary not in terms
        terms.add(primary)
    assert '../journal.html' in doc.xpath('//a/@href')
    related = doc.xpath('//aside[@class="next-note"]/a/@href')
    if len(entries) == 1:
        assert not doc.xpath('//aside[@class="next-note"]')
    else:
        assert len(related) == 1 and urljoin(base + name, related[0]) in {base+n for n in entries if name != n}
print(f"PASS: {len(entries)} published, matching notebook, journal and article metadata.")

article_path = 'media-lab/ibig-sabihin.html'
for name in ['work.html', 'media-lab.html']:
    assert article_path not in pages[name].xpath('//a/@href'), name
    assert 'Ibig Sabihin' not in pages[name].getroot().text_content()
assert not home.xpath('//template[@id="sheet-media"]//a[@data-open="journal"]')
assert '../index.html#station-0' in pages[article_path].xpath('//article//a/@href')
assert 'Field Journal' not in pages[article_path].getroot().text_content()
for old, target in [('journal/ai-generated-navigation.html','journal.html'),
                    ('journal/ai-video-previsualization.html','journal.html'),
                    ('journal/ai-workflow-automation.html','journal.html'),
                    ('journal/animation-brief.html','journal.html'),
                    ('journal/ibig-sabihin.html',article_path)]:
    for name, page in pages.items():
        for value in page.xpath("//@href | //@content"):
            assert urljoin(base + name, value) != base + old, name
        assert '20-second animation brief' not in page.getroot().text_content().lower(), name
    redirect = pages[old]
    assert redirect.xpath('//meta[@http-equiv="refresh"]/@content') == ['0;url=../'+target]
    assert redirect.xpath('//meta[@name="robots" and contains(@content, "noindex")]')
    assert redirect.xpath('//link[@rel="canonical"]/@href') == [base+target]
    assert redirect.xpath('//a/@href') == ['../'+target]
    assert not redirect.xpath('//article | //script') and base+old not in locations
apple = 'https://podcasts.apple.com/ph/podcast/'
listen_urls = pages[article_path].xpath('//article//a[starts-with(@href,"'+apple+'")]/@href')
assert len(set(listen_urls)) == 3
assert {urlsplit(url).query for url in listen_urls} == {'i=1000687277584','i=1000637603661',''}
assert radio.get('href') in listen_urls
assert 'production.html' not in media.xpath('//a/@href')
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

subprocess.run(['node', str(root/'scripts/test-folder.cjs')], check=True)
isla = pages['isla-house.html']
for attr in ('data-pick', 'data-ad'):
    assert isla.xpath(f'//button/@{attr}') == ['0', '1', '2']
assert isla.xpath('//button/@data-goal') == ['leads', 'stays']
for name in ('isla-house.html', 'campaign-intelligence.html'):
    assert pages[name].xpath('//script[starts-with(@src,"lab/isla-data.js") and @defer]')
for name in ('isla-house.html', 'red-folder.html'):
    doc = pages[name]
    assert doc.xpath('//form[@data-plan and not(@action)]')
    assert not doc.xpath('//script[starts-with(@src,"http")] | //iframe | //input[@type="file"]')
    assert doc.xpath('//a[@id="plan-mail" and @href="mailto:hirro.kuizon@gmail.com"]')
    assert doc.xpath('//textarea[@id="plan-text"]')
assert 'pre-production.html?project=stay' in isla.xpath('//a/@href')
assert 'isla-house.html' in pages['pre-production.html'].xpath('//a/@href')
for name in ('test-isla.cjs', 'test-studio.cjs'):
    subprocess.run(['node', str(root / 'scripts' / name)], check=True)
