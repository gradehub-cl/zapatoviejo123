#!/usr/bin/env python3
"""Arma udp/programas.tsv para el informe: lo que leyó udp_leer.py más la columna
«pesos», que es lectura a mano de la sección de evaluación de cada programa.
Uso: python3 -I udp_armar.py <carpeta_de_trabajo> <salida.tsv>"""
import sys, os, csv, json, hashlib, re
SAL, DEST = sys.argv[1], sys.argv[2]
PESOS = {  # leído a mano el 2026-11-28; lo que no está acá es «sin pesos»
 '2026': {'completo': 'CIT-1100 CIT-1110 CIT-2505 CIT-2312 CIT-3610 CIT-3620 CIT-3621', 'solo 70/30': 'CIT-2507 CIT-3600'},
 '2020': {'sin pesos': 'FIC-1000 CII-2750 CII-1000 CII-2100', 'solo 70/30': 'CIT-2112 CIT-3100', 'contradictorio': 'CIT-2206',
          'completo; la fórmula del laboratorio suma 110%': 'CBF-1000 CBF-1001 CBF-1002'},
}
POR_DEFECTO = {'2026': 'sin pesos', '2020': 'completo'}
arch = {(f['malla'], f['codigo']): f['archivo'] for f in json.load(open(os.path.join(SAL, 'listado.json'))) if f.get('archivo')}
cols = ['malla', 'semestre', 'nombre', 'codigo_pagina', 'codigo_pdf', 'creditos', 'vigencia', 'pesos', 'formula_final', 'url', 'sha256']
n = {}
with open(DEST, 'w') as o:
    o.write('\t'.join(cols) + '\n')
    for r in csv.DictReader(open(os.path.join(SAL, 'programas.tsv')), delimiter='\t'):
        m, c = r['malla'], r['codigo']
        p = next((k for k, v in PESOS[m].items() if c in v.split()), POR_DEFECTO[m])
        n[(m, p.split(';')[0])] = n.get((m, p.split(';')[0]), 0) + 1
        sha = hashlib.sha256(open(os.path.join(SAL, 'pdf', arch[(m, c)]), 'rb').read()).hexdigest()
        vig = re.sub(r'^:$', '', r['vigencia'])
        o.write('\t'.join([m, r['semestre'], r['nombre'], c, r['codigo_pdf'], r['creditos'], vig, p, r['formula_final'], r['url'], sha]) + '\n')
print(sorted(n.items()))
