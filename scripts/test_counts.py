"""Exercise the optional counter entirely in a temporary directory."""
import io
import os
import tempfile
from pathlib import Path
import lab_counts


def post(body, **overrides):
    env = {'REQUEST_METHOD': 'POST', 'PATH_INFO': '/events',
           'HTTP_ORIGIN': lab_counts.ORIGIN, 'CONTENT_LENGTH': str(len(body)),
           'wsgi.input': io.BytesIO(body), **overrides}
    results = []
    lab_counts.application(env, lambda status, headers: results.append(status))
    return results[0].split()[0]


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as directory:
        os.environ['LAB_COUNTS_DB'] = str(Path(directory, 'totals.db'))
        assert post(b'pre.open') == '204'
        assert post(b'pre.open') == '204'
        assert post(b'payback.brief') == '204'
        assert post(b'pre.open', HTTP_ORIGIN='https://example.test') == '403'
        assert post(b'campaign.draft', REQUEST_METHOD='GET') == '404'
        assert post(b'campaign.draft', QUERY_STRING='anything') == '403'
        for invalid in [b'unknown.open', b'pre.notes', b'pre.open&amount=4', b'a' * 80]:
            assert post(invalid) == '400'
        db = lab_counts.database()
        assert list(db.execute('SELECT pilot,action,total FROM counts ORDER BY pilot')) == [
            ('payback','brief',1), ('pre','open',2)]
        db.close()
    print('PASS: aggregate counts only, no public totals or form values.')

from inquiry_counts import count

assert count(['The Callback / Training pilot · Field service', '',
              'The Callback / Field training pilot', 'Isla House / Campaign test',
              'NVIDIA case study / Campaign management or a fractional role',
              'An edited subject']) == {'The Callback': 2, 'Isla House': 1, 'NVIDIA': 1, 'Other': 1}
print('PASS: qualified inquiry totals by source, including unknown subjects.')
