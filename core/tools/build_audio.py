#!/usr/bin/env python3
"""Hörtexte zusammensetzen.

Aufruf (im Wurzelverzeichnis der Seite):  python3 core/tools/build_audio.py <ordner-mit-spuren> [text-id]
Optionen: --manifest=<datei> (Standard tools/audio-manifest.json der Seite), --out=<ordner> (Standard audio/)
Erwartet im Ordner die Spuren als <text>-<sprecher>.mp3 (Namen wie im Manifest).
Manifest: {"order": {"<text-id>": ["marc", "carmen", ...]}, ...} (Reihenfolge der Sprecher je Satz).
Schneidet jede Spur an Pausen ≥ 1,3 s (die Sprechpausen sind 1,5 s; kürzere Pausen innerhalb eines Satzes bleiben erhalten) in einzelne Sätze, setzt die Gespräche in der richtigen
Reihenfolge zusammen und schreibt audio/<text>.mp3 (normal) und audio/<text>-lento.mp3 (langsam, 80 %).
Benötigt ffmpeg.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path

OPTS = {a.split('=')[0][2:]: a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--') and '=' in a}
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ROOT = Path.cwd()  # Wurzel der Seite, nicht des Kerns
MAN = json.loads(Path(OPTS.get('manifest', ROOT / 'tools' / 'audio-manifest.json')).read_text())

def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True)

def split(track: Path, tmp: Path):
    out = run('ffmpeg', '-hide_banner', '-i', str(track), '-af', 'silencedetect=noise=-40dB:d=1.3', '-f', 'null', '-').stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(track)).stdout)
    cuts, pos = [], 0.0
    for s, e in zip(starts, ends):
        if s - pos > 0.3:
            cuts.append((pos, s + 0.15))
        pos = max(e - 0.15, 0)
    if dur - pos > 0.3:
        cuts.append((pos, dur))
    parts = []
    for i, (a, b) in enumerate(cuts):
        p = tmp / f'{track.stem}-{i}.wav'
        run('ffmpeg', '-y', '-hide_banner', '-i', str(track), '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-ar', '44100', '-ac', '1', str(p))
        parts.append(p)
    return parts

def main(src, only=None):
    src = Path(src)
    outdir = Path(OPTS.get('out', ROOT / 'audio'))
    outdir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        gap = tmp / 'gap.wav'
        run('ffmpeg', '-y', '-hide_banner', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '0.6', str(gap))
        for text, order in MAN['order'].items():
            if only and text != only:
                continue
            pieces = {}
            for spk in set(order):
                f = src / f'{text}-{spk}.mp3'
                if not f.exists():
                    sys.exit(f'Fehlt: {f}')
                pieces[spk] = split(f, tmp)
            seq, used = [], {k: 0 for k in pieces}
            for spk in order:
                if len(order) == 1:
                    # Monolog: ganze Spur
                    seq.extend(pieces[spk]); break
                seq.append(pieces[spk][used[spk]]); used[spk] += 1
                seq.append(gap)
            for spk, n in used.items():
                if len(order) > 1 and n != len(pieces[spk]):
                    print(f'Warnung: {text}-{spk}: {len(pieces[spk])} Abschnitte gefunden, {n} gebraucht')
            lst = tmp / f'{text}.txt'
            lst.write_text(''.join(f"file '{p}'\n" for p in seq))
            full = tmp / f'{text}.wav'
            run('ffmpeg', '-y', '-hide_banner', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(full))
            run('ffmpeg', '-y', '-hide_banner', '-i', str(full), '-codec:a', 'libmp3lame', '-b:a', '64k', str(outdir / f'{text}.mp3'))
            run('ffmpeg', '-y', '-hide_banner', '-i', str(full), '-filter:a', 'atempo=0.8', '-codec:a', 'libmp3lame', '-b:a', '64k', str(outdir / f'{text}-lento.mp3'))
            print('ok', text)

if __name__ == '__main__':
    main(ARGS[0] if ARGS else 'tracks', ARGS[1] if len(ARGS) > 1 else None)
