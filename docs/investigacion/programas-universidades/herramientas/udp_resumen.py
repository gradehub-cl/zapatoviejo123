#!/usr/bin/env python3
"""De evaluacion.txt deja, por programa, solo las líneas que traen pesos, fórmulas,
mínimos o eximición. Sirve para leer rápido; la transcripción se hace contra el PDF.
Uso: python3 -I udp_resumen.py <carpeta> <malla>"""
import sys, re
t = open(sys.argv[1] + '/evaluacion.txt').read()
for s in re.split(r'\n(?=### )', t):
    if not s.startswith('### ' + sys.argv[2]): continue
    cab, _, cuerpo = s.partition('\n')
    cuerpo = re.split(r'PAUTAS ÉTICAS|Elaborado por|Bibliograf[ií]a', cuerpo)[0]
    lineas = [re.sub(r'\s+', ' ', l).strip() for l in cuerpo.split('\n')]
    ok = [l for l in lineas if re.search(r'%|=|≥|>=|exim|\b\d[.,]\d\b|ponderaci|promedio', l, re.I)]
    print(cab.replace('### ', '# '))
    print('   ' + (' ¦ '.join(ok)[:620] if ok else '— sin pesos ni fórmulas: ' + ' '.join(lineas)[:150]))
