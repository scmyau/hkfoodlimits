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
KEEP_CRYPTO = 3650   # crypto trades every day, so ten years is more days
# The funds, and the days without a new price before it counts as a fault: long
# enough for each market's longest holiday (Lunar New Year in Taiwan).
# To add a fund, add it here (or to CRYPTO) and to ALL, NAMES and SHORT in stocks/stocks.js.
US = ['SPY', 'QQQ', 'DIA', 'IWM', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'FXI', 'MCHI', 'ASHR',
      'EWJ', 'EWY', 'INDA', 'EWS', 'EWG', 'EWQ', 'VGK', 'EWA', 'EWC', 'EWZ', 'GLD', 'SLV', 'USO', 'TLT']
# Morgan Stanley Vintage Values 2027, apart from GOOGL, AMZN and AAPL above.
VINTAGE = ['KO', 'DT', 'LLY', 'EQIX', 'HONA', 'KEYS', 'FWONK', 'LPLA', 'MCK', 'TRU', 'V', 'WMB']
# The page compares them with the actual closing price on the day CNBC covered the list.
REF_DAY = '2026-09-21'
REF = VINTAGE + ['GOOGL', 'AMZN', 'AAPL', 'SPY']
END_DAY = '2027-09-21'  # the page's experiment runs from REF_DAY to this day
MAX_AGE = {**{t: 6 for t in US + VINTAGE}, '2800.HK': 9, '3033.HK': 9, '0050.TW': 14, 'ISF.L': 7}
# Less than ten years old, with the fewest days of prices to accept the first time.
YOUNG = {'3033.HK': 1500, 'DT': 1500, 'HONA': 100}  # HONA was listed in June 2026
CRYPTO = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'SOL-USD', 'XRP-USD', 'ADA-USD', 'DOGE-USD', 'LTC-USD', 'ETC-USD', 'ZEC-USD']
MAX_AGE.update({t: 4 for t in CRYPTO})
# A price that changes by more than this many times in a day, up or down, is
# treated as bad data. These have had very large real moves.
MAX_JUMP = {**{t: 1.6 for t in ('SLV', 'USO', 'EWZ', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', *VINTAGE)}, **{t: 5 for t in CRYPTO}}


def load(text):
    data = json.loads(text[len(PREFIX):].rstrip().rstrip(';'))
    for v in data['prices'].values():
        if isinstance(v['dates'], str):  # same dates as another fund
            v['dates'] = data['prices'][v['dates']]['dates'][-len(v['close']):]
    return data


def dump(data):
    rows, full = [], []
    for t, v in data['prices'].items():
        same = next((x for x in full if data['prices'][x]['dates'][-len(v['close']):] == v['dates']), None)
        if not same:
            full.append(t)
        rows.append(f'{json.dumps(t)}:{json.dumps({**v, "dates": same or v["dates"]}, separators=(",", ":"))}')
    head = json.dumps({k: data[k] for k in ('updated', 'checked', 'failed', 'vix') if k in data})[:-1]
    return f'{PREFIX}{head},"prices":{{\n' + ',\n'.join(rows) + '\n}};\n'


misses = 0  # downloads failed in a row


def download(ticker, now, days=12 * 366, interval='1d'):
    global misses
    tries = 4 if misses < 4 else 1  # if Yahoo is down, don't keep waiting for every fund
    q = urllib.parse.urlencode({'period1': int(now) - days * 86400, 'period2': int(now) + 86400, 'interval': interval, 'events': 'div,split'})
    last = None
    for attempt in range(tries):
        host = 'query1' if attempt % 2 == 0 else 'query2'
        try:
            req = urllib.request.Request(f'https://{host}.finance.yahoo.com/v8/finance/chart/{ticker}?{q}',
                                         headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as r:
                raw = json.load(r)
            misses = 0
            return raw
        except Exception as e:  # network, rate limit or bad JSON: try again
            last = e
            if attempt < tries - 1:
                time.sleep(5 * 2 ** attempt)
    misses += 1
    raise RuntimeError(f'download failed: {last}')


def fill_yesterday(raw, ticker, now, fetch):
    """Yahoo leaves a coin's daily close blank for some hours after the day ends
    (midnight UTC). Until it appears, use the last hourly price of that day. The
    next update replaces it with the daily close."""
    res = raw['chart']['result'][0]
    today = int(now) // 86400 * 86400
    start = today - 86400
    closes, adjusted = res['indicators']['quote'][0]['close'], res['indicators']['adjclose'][0]['adjclose']
    if any(start <= t < today and c and a for t, c, a in zip(res['timestamp'], closes, adjusted)):
        return
    try:
        hourly = fetch(ticker, now, 3, '1h')['chart']['result'][0]
        last = [c for t, c in zip(hourly['timestamp'], hourly['indicators']['quote'][0]['close'])
                if today - 3600 <= t < today and c]
    except Exception as e:
        print(f'NOTE   {ticker}: no hourly prices ({e})')
        return
    if not last:
        print(f'NOTE   {ticker}: no hourly price for the end of yesterday')
        return
    at = next((i for i, t in enumerate(res['timestamp']) if t >= start), len(closes))
    if at < len(closes) and res['timestamp'][at] < today:  # the day is listed, but blank
        closes[at] = adjusted[at] = last[-1]
    else:
        res['timestamp'].insert(at, start)
        closes.insert(at, last[-1])
        adjusted.insert(at, last[-1])
    print(f'NOTE   {ticker}: yesterday\'s close taken from hourly prices')


def parse(raw, now, keep=KEEP):
    res = raw['chart']['result'][0]
    meta = res['meta']
    off = meta['gmtoffset']
    day = lambda ts: dt.datetime.fromtimestamp(ts + off, dt.timezone.utc).date().isoformat()
    prices = {day(t): c for t, c in zip(res['timestamp'], res['indicators']['adjclose'][0]['adjclose']) if c}
    actual = {day(t): c for t, c in zip(res['timestamp'], res['indicators']['quote'][0]['close']) if c}
    # Yahoo sometimes leaves the latest close blank in the history (often for
    # London) but still reports it as the market price.
    latest = day(res['timestamp'][-1])
    if latest not in prices and day(meta['regularMarketTime']) == latest:
        prices[latest] = actual[latest] = meta['regularMarketPrice']
    # Leave out today's price while that market is still trading.
    if now < meta['currentTradingPeriod']['regular']['end'] + 1200:
        prices.pop(day(now), None)
    dates = sorted(prices)[-keep:]
    # The latest price and the day's change use actual prices, as quoted in the news. Adjusted
    # prices would add the dividend on the day a fund pays one.
    change = round((actual[dates[-1]] / actual[dates[-2]] - 1) * 100, 2)
    # For the experiment: actual closes from REF_DAY, dividends after it, and how many
    # shares one share has become. Yahoo restates old prices and dividends after a split.
    events, split = res.get('events', {}), 1
    for s in events.get('splits', {}).values():
        if day(s['date']) > REF_DAY:
            split *= s['numerator'] / s['denominator']
    div = sorted([day(x['date']), round(x['amount'], 6)] for x in events.get('dividends', {}).values()
                 if REF_DAY < day(x['date']) <= END_DAY)
    track = [round(actual[d], 4) for d in dates if REF_DAY <= d <= END_DAY]
    return {'ref': {'ref': actual.get(REF_DAY), 'track': track, 'div': div, 'split': split}, 'dates': dates, 'close': [round(prices[d], 4 if prices[d] >= 10 else 6) for d in dates], 'change': change,
            'price': round(actual[dates[-1]], 4 if actual[dates[-1]] >= 10 else 6), 'currency': meta['currency']}


def check(ticker, new, old, now):
    d, c = new['dates'], new['close']
    # Newer funds and coins have a shorter history, but it should not shrink.
    keep = KEEP_CRYPTO if ticker in CRYPTO else KEEP
    least = min(len(old['dates']), keep) - 5 if old else 1500 if ticker in CRYPTO else YOUNG.get(ticker, KEEP)
    if len(d) < least:
        raise ValueError(f'only {len(d)} days of prices, expected {least}')
    age = (dt.datetime.fromtimestamp(now, dt.timezone.utc).date() - dt.date.fromisoformat(d[-1])).days
    if age > MAX_AGE[ticker]:
        raise ValueError(f'latest price is {d[-1]}, {age} days old')
    jump = MAX_JUMP.get(ticker, 1.35)
    for i in range(1, len(c)):
        if max(c[i] / c[i - 1], c[i - 1] / c[i]) > jump:
            raise ValueError(f'price changes more than {jump} times over on {d[i]}, possibly an unadjusted split')
    if old:
        if d[-1] < old['dates'][-1]:
            raise ValueError(f'latest price {d[-1]} is older than the {old["dates"][-1]} already shown')
        # Dividends rescale old prices, but daily changes should stay the same.
        a, b = dict(zip(d, c)), dict(zip(old['dates'], old['close']))
        both = [x for x in d if x in b][-250:]
        bad = [y for x, y in zip(both, both[1:]) if abs(a[y] / a[x] - b[y] / b[x]) > 0.005]
        if len(both) < min(200, len(old['dates']) - 5) or len(bad) > 5:
            raise ValueError(f'does not agree with the prices already shown ({len(bad)} of {len(both)} recent days differ)')


def update_vix(fetch, now, out):
    """stocks/vix-data.js: VIX closes and SPY adjusted closes since SPY began in 1993."""
    vix, spy = (dict(zip(x['dates'], x['close'])) for x in
                (parse(fetch(t, now, 36 * 366), now, 99999) for t in ('%5EVIX', 'SPY')))
    dates = sorted(set(vix) & set(spy))  # VIX is also quoted on some US holidays
    new = {'dates': dates, 'vix': [round(vix[d], 2) for d in dates], 'spy': [round(spy[d], 3) for d in dates]}
    text = out.read_text(encoding='utf-8') if out.exists() else ''
    old = json.loads(text[len('window.VIX='):].rstrip().rstrip(';')) if text else None
    if len(dates) < (len(old['dates']) if old else 8500) - 5:
        raise ValueError(f'only {len(dates)} days of prices')
    age = (dt.datetime.fromtimestamp(now, dt.timezone.utc).date() - dt.date.fromisoformat(dates[-1])).days
    if age > 6:
        raise ValueError(f'latest price is {dates[-1]}, {age} days old')
    if not all(5 < v < 150 for v in new['vix']):
        raise ValueError('a VIX close is outside 5 to 150')
    s = new['spy']
    if any(max(a / b, b / a) > 1.35 for a, b in zip(s, s[1:])):
        raise ValueError('SPY changes too much in a day, possibly an unadjusted split')
    if old:
        if dates[-1] < old['dates'][-1]:
            raise ValueError(f'latest price {dates[-1]} is older than the {old["dates"][-1]} already shown')
        have = dict(zip(old['dates'], old['vix']))
        bad = [d for d, v in zip(dates, new['vix']) if d in have and abs(v - have[d]) > 0.05]
        if len(bad) > 5:
            raise ValueError(f'VIX does not agree with the closes already shown ({len(bad)} days differ)')
    term = {}  # the 9-day and 3-month versions; the page leaves them out if missing
    for name in ('VIX9D', 'VIX3M'):
        try:
            x = parse(fetch('%5E' + name, now, 30), now)
            if x['dates'][-1] == dates[-1]:
                term[name] = round(x['close'][-1], 2)
        except Exception as e:
            print(f'NOTE   {name}: not available ({e})')
    stamp = dt.datetime.fromtimestamp(now, dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    out.write_text(f'window.VIX={json.dumps({"updated": stamp, "term": term, **new}, separators=(",", ":"))};\n', encoding='utf-8', newline='\n')
    print(f'OK     VIX: up to {dates[-1]}')
    return {'date': dates[-1], 'close': new['vix'][-1]}


def run(fetch=download, now=None, out=OUT):
    now = now or time.time()
    data = load(out.read_text(encoding='utf-8'))
    failed = {}
    for t in MAX_AGE:
        try:
            raw = fetch(t, now)
            if t in CRYPTO:
                fill_yesterday(raw, t, now, fetch)
            new = parse(raw, now, KEEP_CRYPTO if t in CRYPTO else KEEP)
            check(t, new, data['prices'].get(t), now)
            ref = new.pop('ref')
            if t in REF:
                if not ref['ref']:
                    raise ValueError(f'no closing price for {REF_DAY}')
                new.update(ref, ref=round(ref['ref'], 4))
            data['prices'][t] = new
            print(f'OK     {t}: up to {new["dates"][-1]}')
        except Exception as e:
            failed[t] = str(e) or repr(e)
            print(f'FAILED {t}: {failed[t]}')
    try:
        data['vix'] = update_vix(fetch, now, out.with_name('vix-data.js'))
    except Exception as e:
        failed['VIX'] = str(e) or repr(e)
        print(f'FAILED VIX: {failed["VIX"]}')
    stamp = dt.datetime.fromtimestamp(now, dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    if any(t not in failed for t in MAX_AGE):
        data['updated'] = stamp
    data['checked'], data['failed'] = stamp, sorted(failed)
    out.write_text(dump(data), encoding='utf-8', newline='\n')
    return failed


if __name__ == '__main__':
    sys.exit(1 if run() else 0)
