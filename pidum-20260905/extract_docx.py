import hashlib,json
from pathlib import Path
from docx import Document
src=Path(r"C:\Users\KOKO98\Downloads\bantu bareskrim\DATA PIDUM 2026 SELRA.docx")
doc=Document(src)
paragraphs=[]
for i,p in enumerate(doc.paragraphs):
    text=' '.join(p.text.split())
    if text:
        paragraphs.append({'index':i,'style':p.style.name if p.style else None,'text':text})
tables=[]
for ti,t in enumerate(doc.tables):
    rows=[]
    for ri,row in enumerate(t.rows):
        rows.append({'row':ri,'cells':['\n'.join(line.strip() for line in c.text.splitlines() if line.strip()) for c in row.cells]})
    tables.append({'table':ti,'rows':len(t.rows),'cols':len(t.columns),'data':rows})
out={'source':str(src),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'paragraphs':paragraphs,'tables':tables}
Path(r"D:\Prototype CAS\EDIT MASTER MASAL\pidum-20260905\doc_structure.json").write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'sha256':out['sha256'],'paragraphs':len(paragraphs),'tables':[{'table':x['table'],'rows':x['rows'],'cols':x['cols']} for x in tables]},ensure_ascii=False))
for p in paragraphs[:30]: print('P',p)
for t in tables:
    print('TABLE',t['table'],'FIRST_ROWS')
    for row in t['data'][:8]: print(json.dumps(row,ensure_ascii=False))
