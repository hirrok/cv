"""Keep the workshop and the directly linked Media Lab in step without a fetch."""
from pathlib import Path
import argparse

root = Path(__file__).resolve().parents[1]
page = (root / 'media-lab.html').read_text(encoding='utf-8')
feature = page.split('<!-- projection:start -->', 1)[1].split('<!-- projection:end -->', 1)[0]
# Standalone h1/h2 becomes dialog h2/h3. The close button is supplied by the room.
feature = feature.replace('<h2>', '<h3>').replace('</h2>', '</h3>')
feature = feature.replace('<h1>', '<h2>').replace('</h1>', '</h2>')
home = root / 'index.html'
old = home.read_text(encoding='utf-8')
start = '<template id="sheet-media">'
before, rest = old.split(start, 1)
after = rest.split('</template>', 1)[1]
new = before + start + feature + '</template>' + after
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
if parser.parse_args().check:
    if new != old:
        raise SystemExit('Run python3 scripts/sync_media.py after editing media-lab.html')
    print('PASS: the direct Media Lab and workshop use the same screening room.')
elif new != old:
    home.write_text(new, encoding='utf-8')
