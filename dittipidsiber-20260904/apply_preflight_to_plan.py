import json
from pathlib import Path
B=Path(r"D:\Prototype CAS\EDIT MASTER MASAL\dittipidsiber-20260904")
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
checks=json.loads((B/'preflight.json').read_text(encoding='utf-8-sig'))
by_lp={int(x['lp_id']):x['decision'] for x in checks}
for row in plan['rows']:
    lp=row.get('matched_lp')
    if row.get('decision')=='READY' and lp:
        decision=by_lp.get(int(lp['id']))
        if decision and decision!='READY':
            row['decision']='SKIP'
            row.setdefault('reasons',[]).append(decision)
(B/'matching_plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'ready':sum(r['decision']=='READY' for r in plan['rows']),'existing_p21_skipped':sum('SKIP_EXISTING_P21_DOCUMENT' in r.get('reasons',[]) for r in plan['rows'])}))
