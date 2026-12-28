"""Optional, private WSGI counter for Systems Lab. GitHub Pages requires no server.

Set LAB_COUNTS_DB to an absolute path outside the site root. Serve "application"
at /events behind your own HTTPS host. Keep request logs off and rate-limit at
the proxy. Run this file directly on the host for a monthly CSV. No public read API.
"""
import csv
import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

PILOTS = ('film', 'leads', 'search', 'pre', 'campaign', 'payback')
ACTIONS = ('open', 'complete', 'save', 'brief', 'draft', 'copy')
ALLOWED = {f'{p}.{a}'.encode('ascii'): (p, a) for p in PILOTS for a in ACTIONS}
ORIGIN = 'https://hirrok.github.io'


def database():
    path = Path(os.environ['LAB_COUNTS_DB'])
    if not path.is_absolute() or path.resolve().is_relative_to(Path(__file__).resolve().parents[1]):
        raise ValueError('Choose a private database outside the site')
    db = sqlite3.connect(path)
    db.execute("""CREATE TABLE IF NOT EXISTS counts(
        month TEXT, pilot TEXT, action TEXT, total INTEGER,
        PRIMARY KEY(month,pilot,action))""")
    return db


def application(env, respond):
    def reply(status):
        respond(status, [('Access-Control-Allow-Origin', ORIGIN),
                         ('Cache-Control', 'no-store')])
        return []

    if env.get('REQUEST_METHOD') != 'POST' or env.get('PATH_INFO') != '/events':
        return reply('404 Not Found')
    if env.get('HTTP_ORIGIN') != ORIGIN or env.get('QUERY_STRING'):
        return reply('403 Forbidden')
    length = env.get('CONTENT_LENGTH', '')
    if not length.isdigit() or len(length) > 2 or not 1 <= int(length) <= 32:
        return reply('400 Bad Request')
    event = ALLOWED.get(env['wsgi.input'].read(int(length)))
    if not event:
        return reply('400 Bad Request')
    month = datetime.now(timezone.utc).strftime('%Y-%m')
    db = database()
    try:
        with db:
            db.execute("""INSERT INTO counts VALUES (?,?,?,1)
                       ON CONFLICT(month,pilot,action) DO UPDATE SET total=total+1""",
                       (month, *event))
    finally:
        db.close()
    return reply('204 No Content')


if __name__ == '__main__':
    writer = csv.writer(sys.stdout)
    writer.writerow(('month', 'pilot', 'action', 'total'))
    connection = database()
    try:
        writer.writerows(connection.execute('SELECT * FROM counts ORDER BY month,pilot,action'))
    finally:
        connection.close()
