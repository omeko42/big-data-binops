import json,re
from pathlib import Path
p=Path(r"D:\Prototype CAS\EDIT MASTER MASAL\pidum-20260905\doc_structure.json")
d=json.loads(p.read_text(encoding='utf-8'))
for t in d['tables']:
    print(f"=== TABLE {t['table']} ===")
    group=''
    for r in t['data'][1:]:
        c=r['cells']
        if len(set(c))==1:
            group=c[0]
            print(f"GROUP row={r['row']}: {group}")
        elif re.fullmatch(r'\d+',c[0].strip()):
            lp=' | '.join(c[2].splitlines())
            ket=' | '.join(c[4].splitlines())
            print(f"DATA row={r['row']} no={c[0]} group={group}\n LP={lp}\n KET={ket}")
        else:
            print(f"OTHER row={r['row']} cells={c}")
