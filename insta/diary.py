import json, os, re

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load = lambda name: json.load(open(os.path.join(root, name), encoding='utf-8-sig'))
path = os.path.join(root, 'history.json')
diary = load('history.json') if os.path.exists(path) else {}
# 1行 = [日付, 決済済みの損益, 含み損益込みの損益, 積んだ枚数, 飛んだ枚数]
for m in load('data.json')['machines']:
    if not m['months']:
        continue
    day = '-'.join(re.match(r'(\d+)\.(\d+)\.(\d+)', m['updated']).groups())
    rows = [r for r in diary.get(str(m['no']), []) if r[0] != day]
    rows.append([day, m['pl'], m['pl'] + m['equity'] - m['bal'], m['stack'], m['blown']])
    diary[str(m['no'])] = sorted(rows, key=lambda r: r[0])
with open(path, 'w', encoding='utf-8') as f:
    json.dump(diary, f, ensure_ascii=False)
