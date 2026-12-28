"""Generate both static gallery views from the same catalog, without runtime fetches."""
from html import escape
from pathlib import Path
import argparse
import json
import re

root = Path(__file__).resolve().parents[1]
media, home = root/'media-lab.html', root/'index.html'
catalog = json.loads((root/'media-lab/projects.json').read_text(encoding='utf-8'))


def poster(index, entry):
    if not re.fullmatch(r'[a-z][a-z0-9-]*', entry['id']):
        raise ValueError('Invalid gallery anchor')
    for key, pattern in [('page', r'[a-z0-9-]+\.html'), ('cover', r'media-lab/(?:[a-z0-9-]+/)*[a-z0-9-]+\.webp')]:
        if not re.fullmatch(pattern, entry[key]) or not (root/entry[key]).is_file():
            raise ValueError('Missing gallery destination or cover for '+entry['id'])
    # A short opening film can lead to a longer interactive task.
    if 'duration' in entry and not re.fullmatch(r'\d\d:[0-5]\d', entry['duration']):
        raise ValueError('Invalid film duration')
    if 'minutes' in entry:
        if type(entry['minutes']) is not int or not 1 <= entry['minutes'] <= 60:
            raise ValueError('Invalid task time')
        length = f"~{entry['minutes']} min"
    elif 'duration' in entry:
        length = entry['duration'] + ' film'
    else:
        raise ValueError('Missing film duration or task time')
    for dimension in ('width', 'height'):
        if type(entry[dimension]) is not int or entry[dimension] < 1:
            raise ValueError('Invalid cover dimensions')
    if not all(entry[field].strip() for field in ('title', 'category', 'hook')):
        raise ValueError('Missing project copy')
    e = {k: escape(str(v), quote=True) for k, v in entry.items()}
    loading = 'decoding="async"' if index <= 2 else 'loading="lazy" decoding="async"'
    return f'''    <a class="lab-poster" id="{e['id']}" href="{e['page']}" aria-labelledby="{e['id']}-name" aria-describedby="{e['id']}-meta {e['id']}-hook">
      <span class="poster-meta" id="{e['id']}-meta"><span>{index:02d} &nbsp;/&nbsp; {e['category']}</span><i aria-hidden="true"></i><span>{length}</span></span>
      <span class="poster-frame"><img src="{e['cover']}" width="{e['width']}" height="{e['height']}" alt="" {loading}></span>
      <span class="poster-foot">
        <span class="poster-copy"><strong id="{e['id']}-name">{e['title']}</strong><span id="{e['id']}-hook">{e['hook']}</span></span>
        <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16h25M19 7l9 9-9 9"/></svg>
      </span>
    </a>'''


def replace_region(text, start, end, body):
    if text.count(start) != 1 or end not in text.split(start)[1]:
        raise ValueError('Missing or ambiguous gallery markers')
    before, old = text.split(start, 1)
    return before + start + body + end + old.split(end, 1)[1]


if not catalog or any(len(set(p[key] for p in catalog)) != len(catalog) for key in ('id', 'page')):
    raise ValueError('Give each project one distinct anchor and page')
cards = '\n'.join(poster(i,p) for i,p in enumerate(catalog, 1))
new = replace_region(media.read_text(encoding='utf-8'), '<!-- posters:start -->',
                     '<!-- posters:end -->', '\n' + cards + '\n    ')
feature = new.split('<!-- gallery:start -->',1)[1].split('<!-- gallery:end -->',1)[0]
# The workshop supplies its own close/back controls. It already has a page heading.
feature = feature.replace('<h1>', '<h2>').replace('</h1>', '</h2>')
feature = re.sub(r'    <a class="gallery-exit"[^>]*>[^<]+</a>\n', '', feature)
workshop = replace_region(home.read_text(encoding='utf-8'), '<template id="sheet-media">', '</template>', feature)
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
check = parser.parse_args().check
for dest, value in [(media, new), (home, workshop)]:
    if dest.read_text(encoding='utf-8') != value:
        if check:
            raise SystemExit('Run python3 scripts/sync_media.py to refresh '+dest.name)
        dest.write_text(value, encoding='utf-8')
if check:
    print(f'PASS · Both Project Gallery views match all {len(catalog)} published projects.')
