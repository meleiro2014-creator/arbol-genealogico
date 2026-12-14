#!/usr/bin/env python3
"""Comprueba la sintaxis de .js y de los <script> en línea de los .html (necesita node).
Uso: python3 comprobar.py archivo1.js archivo2.html ..."""
import re,subprocess,sys,tempfile,os
bad=0
for p in sys.argv[1:]:
    if p.endswith('.js'): trozos=[(p,open(p,encoding='utf-8').read())]
    else:
        h=open(p,encoding='utf-8').read(); trozos=[]
        for i,m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>',h,re.S|re.I),1):
            if m.group(1).strip(): trozos.append(('%s [script %d]'%(p,i),m.group(1)))
    for nombre,cod in trozos:
        with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf-8') as f: f.write(cod);t=f.name
        r=subprocess.run(['node','--check',t],capture_output=True,text=True);os.unlink(t)
        if r.returncode: bad+=1;print('ERROR en',nombre);print(r.stderr.strip()[:400])
        else: print('ok   ',nombre)
sys.exit(1 if bad else 0)
