"""Refresh static Field Journal links, previews and metadata from the entry HTML."""
import argparse
import json
from html import escape
from pathlib import Path
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://hirrok.github.io/cv/"
JOURNAL = BASE + "journal.html"
AUTHOR = {"@type": "Person", "name": "Hirro Kuizon", "url": BASE + "cv.html"}


def between(text, left, right, value):
    """Keep the surrounding hand-written markup, including both boundaries."""
    start = text.index(left) + len(left)
    end = text.index(right, start)
    return text[:start] + value + text[end:]


def encode(obj):
    return json.dumps(obj, indent=2, ensure_ascii=False).replace("<", r"\u003c")


def sync(check=False):
    changed = []

    def update(path, content):
        if (ROOT / path).read_text() != content:
            changed.append(str(path))
            if not check:
                (ROOT / path).write_text(content)

    entries = []
    for filename in (ROOT / "journal").glob("*.html"):
        src = filename.read_text()
        doc = html.fromstring(src)
        if doc.xpath('//meta[@name="robots" and contains(@content,"noindex")]'):
            continue
        article, = doc.xpath('//article[@data-note]')
        entries.append((int(article.get("data-note")), filename.relative_to(ROOT).as_posix(), article, src))
    if not entries or len(set(row[0] for row in entries)) != len(entries):
        raise ValueError("Use a unique data-note number for each published entry.")

    deck, cards, questions, records, listing, urls = [], [], [], [], [], []
    for position, (number, path, article, src) in enumerate(sorted(entries), 1):
        def plain(tag):
            element = article.find(tag)
            if element is None or len(element):
                raise ValueError(f"Use plain text in {tag} in {path}")
            return (element.text or "").strip()

        title = plain("h1")
        answer = plain('p[@class="standfirst"]')
        observation = plain('p[@class="observation"]')
        welcome = article.get("data-kind") == "welcome"
        topics = [s.text.strip() for s in article.findall('p[@class="topics"]/span')]
        if not title or not answer or not observation:
            raise ValueError(f"Expected a title, introduction and observation in {path}")
        if not welcome and (not title.endswith("?") or len(topics) < 2):
            raise ValueError(f"Expected a question and topics in {path}")
        url = BASE + path
        schema = {
            "@context": "https://schema.org", "@type": "Article",
            "headline": title, "description": answer,
            "articleSection": "Field Journal" if welcome else "AI Core",
            "inLanguage": "en", "author": AUTHOR,
            "isPartOf": {"@type": "CollectionPage", "name": "Field Journal", "url": JOURNAL},
            "mainEntityOfPage": url,
        }
        if topics:
            schema["keywords"] = topics
        h, lead, scene = map(escape, (title, answer, observation))
        metadata = f'''{h} | Hirro Kuizon</title>
  <meta name="description" content="{lead}">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{h} | Hirro Kuizon">
  <meta property="og:description" content="{lead}">
  <meta property="og:image" content="{BASE}workshop/stations.webp">
  <script type="application/ld+json">
{encode(schema)}
  </script>
  '''
        update(path, between(src, '<title>', '<link rel="stylesheet"', metadata))
        listing.append({"@type": "ListItem", "position": position, "name": title, "url": url})
        urls.append(f'  <url>\n    <loc>{url}</loc>\n  </url>\n')
        questions.append(f'<a href="{path}">{h}</a>')
        summary = f'<p>{lead}</p><p>{scene}</p>'
        if welcome:
            closing = escape(plain('p[@class="closing"]'))
            summary += f'<p>{closing}</p><p><a href="{path}">Open as a page →</a></p>'
        else:
            summary += f'<p><a href="{path}">Read the full note →</a></p>'
        deck.append({"label": escape(article.get("data-label")), "title": h, "body": summary})
        tag = 'h2' if position == 1 else 'h3'
        records.append(f'<{tag}>{h}</{tag}>' + summary)
        card = f'''<div>
        <p class="kicker">{number:02} / {escape(article.get("data-label") if welcome else topics[0])}</p>
        <h2><a href="{path}">{h}</a></h2>
        <p>{lead if welcome else scene}</p>
      </div>'''
        action = f'<a href="{path}" aria-label="Read the note · {h}">Read the note →</a>'
        if position == 1:
            card = '<div class="notebook" aria-hidden="true"></div>\n      ' + card.replace(
                '</div>', f'  <div class="folio-actions">{action}</div>\n      </div>')
            start = '<article class="journal-lead">'
        else:
            card += f'\n      <div class="catalog-links">{action}</div>'
            start = '<article>'
        cards.append(f'    {start}\n      {card}\n    </article>')

    collection = {"@context": "https://schema.org", "@type": "CollectionPage",
                  "name": "Field Journal", "url": JOURNAL, "author": AUTHOR,
                  "mainEntity": {"@type": "ItemList", "itemListElement": listing}}
    hub = (ROOT / 'journal.html').read_text()
    hub = between(hub, '<script type="application/ld+json">', '</script>', '\n'+encode(collection)+'\n  ')
    hub = between(hub, '<!-- Entries -->\n', '    <!-- End entries -->', '\n'.join(cards)+'\n')
    update('journal.html', hub)

    home = (ROOT / 'index.html').read_text()
    opening = escape(entries[0][2].findtext('p[@class="standfirst"]')) if len(entries) == 1 else 'Notes from the workshop.'
    home = between(home, '<p class="opening" id="journal-opening">', '</p>', opening)
    home = between(home, '<div class="rows" id="journal-questions">', '</div>', '\n'+'\n'.join(questions)+'\n')
    start = home.index('id="inspect-journal"')
    home = home[:start] + between(home[start:], '<div class="popup-paper">', '</div></article></section>',
                                  '\n<hr class="typed-divider">'.join(records))
    update('index.html', home)
    js = (ROOT / 'workshop/workshop.js').read_text()
    notebook = json.dumps(deck, indent=2, ensure_ascii=False)
    update('workshop/workshop.js', between(js, 'const JOURNAL=', ';\nconst CAREER=', notebook))
    sitemap = (ROOT / 'sitemap.xml').read_text()
    update('sitemap.xml', between(sitemap, '<!-- Field Journal -->\n', '  <!-- End Field Journal -->', ''.join(urls)))
    if changed and check:
        raise SystemExit('Run python3 scripts/sync_journal.py to refresh ' + ', '.join(changed))
    print(f"Field Journal: {len(entries)} published, {len(changed)} files updated.")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help="Report stale files without writing.")
    sync(parser.parse_args().check)
