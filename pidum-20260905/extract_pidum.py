import hashlib,json,re
from datetime import date
from pathlib import Path
from docx import Document
SRC=Path(r"C:\Users\KOKO98\Downloads\bantu bareskrim\DATA PIDUM 2026 SELRA.docx")
OUT=Path(r"D:\Prototype CAS\EDIT MASTER MASAL\pidum-20260905\source_rows.json")
MONTHS={'JANUARI':1,'FEBRUARI':2,'MARET':3,'APRIL':4,'MEI':5,'JUNI':6,'JULI':7,'AGUSTUS':8,'SEPTEMBER':9,'OKTOBER':10,'NOVEMBER':11,'DESEMBER':12}
def norm(s): return ' '.join(str(s or '').replace('\ufffd',' ').split())
def idate(text):
    m=re.search(r'(?i)\btanggal\s+(\d{1,2})\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(20\d{2})',text)
    if not m:return None
    return date(int(m.group(3)),MONTHS[m.group(2).upper()],int(m.group(1)))
def lp_number(text):
    m=re.search(r'(?i)\b(LP\s*/.*?)(?=\s+tanggal\b|\s+pelapor\b|\s+tersangka\b|$)',text)
    return norm(m.group(1)) if m else None
def doc_number(text):
    m=re.match(r'(?is)^\s*(.+?)(?=\s+tanggal\b)',text)
    return norm(m.group(1)) if m else None
doc=Document(SRC)
t=doc.tables[0]
rows=[];group=''
for ri,row in enumerate(t.rows[1:],1):
    cells=[norm(c.text) for c in row.cells]
    if len(set(cells))==1:
        group=cells[0];continue
    if not re.fullmatch(r'\d+',cells[0]) or not cells[2] or not cells[4]:continue
    lpd=idate(cells[2]); dd=idate(cells[4])
    rows.append({'table':0,'table_row':ri,'group':group,'source_no':int(cells[0]),'lp_number_raw':cells[2],'lp_number':lp_number(cells[2]),'lp_date':lpd.isoformat() if lpd else None,'document_number':doc_number(cells[4]),'document_date':dd.isoformat() if dd else None,'source_status':'TAHAP_II','keterangan_raw':cells[4]})
out={'source_file':SRC.name,'source_sha256':hashlib.sha256(SRC.read_bytes()).hexdigest(),'rows':rows,'blank_tahap_ii_rows':4,'stop_lp_rows_skipped_missing_reason':35,'li_rows_skipped_not_lp':26}
OUT.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'documents':len(rows),'unique_lp':len({(r['lp_number'],r['lp_date']) for r in rows}),'blank_rows':4,'rows':[{k:r[k] for k in ('table_row','lp_number','lp_date','document_number','document_date')} for r in rows]},ensure_ascii=False))
