#!/usr/bin/env python3
"""Genera 5-INDICE_SIMBOLOS.md: función -> archivo:línea, agrupado por sección.
Uso: python3 indice.py nucleo.js fotos.js index_control.html ...  > 5-INDICE_SIMBOLOS.md"""
import re,sys,datetime
FN=re.compile(r'^\s{0,2}(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(')
VAR=re.compile(r'^var\s+((?:[A-Z][A-Z0-9_]{3,})(?:\s*=|,))')
SEC=re.compile(r'^/\*\s*={3,}\s*(.+?)\s*(?:={3,})?\s*(?:\*/)?\s*$')
out=['# El Libro de los Ancestros · Índice de símbolos','',
'Generado automáticamente por `indice.py` el %s. **No editar a mano.** Los números de línea son orientativos: tras cualquier cambio, buscar con `grep -n "function NOMBRE" archivo`.'%datetime.date.today().isoformat(),'']
for path in sys.argv[1:]:
    try: lines=open(path,encoding='utf-8',errors='replace').read().split('\n')
    except Exception as e: continue
    out+=['## `%s` (%d líneas)'%(path.split('/')[-1],len(lines)),'']
    sec='(sin sección)';grupo={};orden=[]
    for i,l in enumerate(lines,1):
        m=SEC.match(l)
        if m: sec=re.sub(r'\s+',' ',m.group(1))[:90]
        f=FN.match(l)
        v=VAR.match(l)
        nom=f.group(1) if f else (v.group(1).rstrip('=, ').strip() if v else None)
        if nom:
            if sec not in grupo: grupo[sec]=[];orden.append(sec)
            grupo[sec].append('%s:%d'%(nom,i))
    for s in orden:
        out.append('- **%s** — %s'%(s,', '.join('`%s`'%x for x in grupo[s])))
    out.append('')
print('\n'.join(out))
