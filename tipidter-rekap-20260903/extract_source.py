import json, hashlib, re
from pathlib import Path
from datetime import date, datetime
from collections import Counter
import openpyxl

src = Path(r'C:\Users\KOKO98\Downloads\bantu bareskrim\MASTER DATA LP 2026.xlsx')
out = Path(__file__).parent
wb = openpyxl.load_workbook(src, data_only=True, read_only=True)
rows = []
for sheet in wb:
    for n, values in enumerate(sheet.values, 1):
        if values[2] and re.search(r'LP\s*/', str(values[2]), re.I):
            rows.append({'sheet':sheet.title, 'row':n, 'lp_raw':values[2], 'date_raw':str(values[3] or ''),
                         'progress_raw':values[11], 'subdit':values[12],
                         'values':[v.isoformat() if isinstance(v,(date,datetime)) else v for v in values]})
result = {'source':str(src),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'rows':rows}
(out/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'rows':len(rows),'status_counts':Counter((r['progress_raw'] or '').strip().split('\n')[0] for r in rows)},ensure_ascii=False))
