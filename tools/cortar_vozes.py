#!/usr/bin/env python3
"""Corta as gravações de cena em uma fala por arquivo e gera js/vozes_manifest.js.

Uso:  python3 tools/cortar_vozes.py tools/vozes/cenas-1-5.json --origem "C:\\caminho\\Audios"

A configuração (JSON) lista, para cada fala, o arquivo de origem e o início/fim em segundos:
  {"alvo_lufs": -18, "clips": [{"id": "m01/intro_1", "src": "arquivo.mp3", "start": 0.0, "end": 11.4}, ...]}
O id é o mesmo usado em `voz:'m01/intro_1'` nas falas de js/story_missions.js.
Precisa de ffmpeg/ffprobe no PATH. Cada origem é medida uma vez (EBU R128) e recebe um ganho fixo para que as vozes
fiquem com volume parecido; os cortes têm fade curto para não estalar. Saída: assets/audio/vozes/<id>.mp3 (mono, 96 kbps).
O manifesto guarda a duração de cada fala (o jogo usa para sincronizar a legenda com a voz).
Para regerar só o manifesto sem as origens, use --so-manifesto (lê as durações dos mp3 já cortados).
"""
import argparse, json, os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, 'assets', 'audio', 'vozes')

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def duracao(arq):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq])
    return float(r.stdout.strip())

def loudness(arq):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', arq, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    return float(m[-1]) if m else None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('config')
    ap.add_argument('--origem', default='.')
    ap.add_argument('--so-manifesto', action='store_true')
    a = ap.parse_args()
    cfg = json.load(open(a.config, encoding='utf-8'))
    alvo = cfg.get('alvo_lufs', -18)
    ganho = {}
    durs = {}
    if not a.so_manifesto:
        for c in cfg['clips']:
            src = os.path.join(a.origem, c['src'])
            if c['src'] not in ganho:
                li = loudness(src)
                ganho[c['src']] = max(-12.0, min(12.0, alvo - li)) if li is not None else 0.0
                print('ganho %+.1f dB  %s' % (ganho[c['src']], c['src']))
            out = os.path.join(SAIDA, c['id'] + '.mp3')
            os.makedirs(os.path.dirname(out), exist_ok=True)
            d = c['end'] - c['start']
            af = 'afade=t=in:d=0.015,afade=t=out:st=%.3f:d=0.05,volume=%.2fdB,alimiter=limit=0.89' % (max(0, d - 0.05), ganho[c['src']])
            r = run(['ffmpeg', '-y', '-v', 'error', '-ss', '%.3f' % c['start'], '-t', '%.3f' % d, '-i', src, '-af', af,
                     '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', out])
            if r.returncode:
                sys.exit('falhou ' + c['id'] + ': ' + r.stderr)
    for c in cfg['clips']:
        durs[c['id']] = round(duracao(os.path.join(SAIDA, c['id'] + '.mp3')), 2)
    # junta com o que já existia no manifesto (outras entregas de áudio)
    man = os.path.join(RAIZ, 'js', 'vozes_manifest.js')
    antigo = {}
    if os.path.exists(man):
        antigo = dict(re.findall(r"'([^']+)':([\d.]+)", open(man, encoding='utf-8').read()))
        antigo = {k: float(v) for k, v in antigo.items()}
    antigo.update(durs)
    corpo = ','.join("'%s':%s" % (k, antigo[k]) for k in sorted(antigo))
    open(man, 'w', encoding='utf-8').write("'use strict';\n// Gerado por tools/cortar_vozes.py: duração (s) de cada fala gravada.\nconst VOZ_DUR={%s};\n" % corpo)
    print('%d falas, manifesto atualizado' % len(durs))

main()
