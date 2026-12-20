"""Refresh stocks/data.js from Yahoo Finance (adjusted closes).

Each fund is checked before it replaces the old data. If one fails, its old
prices stay on the page, the rest still update, and the script exits with 1 so
that the workflow reports the failure.
"""
import datetime as dt
import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request

OUT = pathlib.Path(__file__).resolve().parents[2] / 'stocks' / 'data.js'
PREFIX = 'window.STOCKS='
KEEP = 2500          # trading days kept per fund
# The funds, and the days without a new price before it counts as a fault: long
# enough for each market's longest holiday (Lunar New Year in Taiwan).
# To add a fund, add it here and to GROUPS, NAMES and SHORT in stocks/index.html.
MAX_AGE = {'SPY': 6, 'QQQ': 6, 'DIA': 6, 'IWM': 6, '2800.HK': 9, '0050.TW': 14, 'EWJ': 6,
           'ISF.L': 7, 'VGK': 6, 'GLD': 6, 'SLV': 6, 'USO': 6, 'TLT': 6}
# A bigger one-day move than this is treated as bad data. Silver and oil have
# really moved more than 25% in a day.
MAX_JUMP = {'SLV': 0.4, 'USO': 0.4}


def download(ticker, now):
    q = urllib.parse.urlencode({'period1': int(now) - 12 * 366 * 86400, 'period2': int(now) + 86400, 'interval': '1d'})
    last = None
    for attempt in range(4):
        host = 'query1' if attempt % 2 == 0 else 'query2'
        try:
            req = urllib.request.Request(f'https://{host}.finance.yahoo.com/v8/finance/chart/{ticker}?{q}',
                                         headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as r:
                return json.load(r)
        except Exception as e:  # network, rate limit or bad JSON: try again
            last = e
            if attempt < 3:
                time.sleep(5 * 2 ** attempt)
    raise RuntimeError(f'download failed: {last}')


def parse(raw, now):
    res = raw['chart']['result'][0]
    meta = res['meta']
    off = meta['gmtoffset']
    day = lambda ts: dt.datetime.fromtimestamp(ts + off, dt.timezone.utc).date().isoformat()
    prices = {day(t): c for t, c in zip(res['timestamp'], res['indicators']['adjclose'][0]['adjclose']) if c}
    # Yahoo sometimes leaves the latest close blank in the history (often for
    # London) but still reports it as the market price.
    latest = day(res['timestamp'][-1])
    if latest not in prices and day(meta['regularMarketTime']) == latest:
        prices[latest] = meta['regularMarketPrice']
    # Leave out today's price while that market is still trading.
    if now < meta['currentTradingPeriod']['regular']['end'] + 1200:
        prices.pop(day(now), None)
    dates = sorted(prices)[-KEEP:]
    return {'dates': dates, 'close': [round(prices[d], 4) for d in dates]}


def check(ticker, new, old, now):
    d, c = new['dates'], new['close']
    if len(d) < KEEP:
        raise ValueError(f'only {len(d)} days of prices, expected {KEEP}')
    age = (dt.datetime.fromtimestamp(now, dt.timezone.utc).date() - dt.date.fromisoformat(d[-1])).days
    if age > MAX_AGE[ticker]:
        raise ValueError(f'latest price is {d[-1]}, {age} days old')
    jump = MAX_JUMP.get(ticker, 0.25)
    for i in range(1, len(c)):
        if abs(c[i] / c[i - 1] - 1) > jump:
            raise ValueError(f'price jumps more than {jump:.0%} on {d[i]}, possibly an unadjusted split')
    if old:
        if d[-1] < old['dates'][-1]:
            raise ValueError(f'latest price {d[-1]} is older than the {old["dates"][-1]} already shown')
        # Dividends rescale old prices, but daily changes should stay the same.
        a, b = dict(zip(d, c)), dict(zip(old['dates'], old['close']))
        both = [x for x in d if x in b][-250:]
        bad = [y for x, y in zip(both, both[1:]) if abs(a[y] / a[x] - b[y] / b[x]) > 0.005]
        if len(both) < 200 or len(bad) > 5:
            raise ValueError(f'does not agree with the prices already shown ({len(bad)} of {len(both)} recent days differ)')


def run(fetch=download, now=None, out=OUT):
    now = now or time.time()
    data = json.loads(out.read_text(encoding='utf-8')[len(PREFIX):].rstrip().rstrip(';'))
    failed = {}
    for t in MAX_AGE:
        try:
            new = parse(fetch(t, now), now)
            check(t, new, data['prices'].get(t), now)
            data['prices'][t] = new
            print(f'OK     {t}: up to {new["dates"][-1]}')
        except Exception as e:
            failed[t] = str(e) or repr(e)
            print(f'FAILED {t}: {failed[t]}')
    stamp = dt.datetime.fromtimestamp(now, dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    if len(failed) < len(MAX_AGE):
        data['updated'] = stamp
    data['checked'], data['failed'] = stamp, sorted(failed)
    body = ',\n'.join(f'{json.dumps(t)}:{json.dumps(v, separators=(",", ":"))}' for t, v in data['prices'].items())
    head = json.dumps({k: data[k] for k in ('updated', 'checked', 'failed')})[:-1]
    out.write_text(f'{PREFIX}{head},"prices":{{\n{body}\n}}}};\n', encoding='utf-8', newline='\n')
    return failed


if __name__ == '__main__':
    sys.exit(1 if run() else 0)
