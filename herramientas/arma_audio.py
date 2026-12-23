#!/usr/bin/env python3
"""arma_audio.py - arma la carpeta audio/ de la version web con los audios que el juego ya usa en esta computadora.

No baja ni sube nada: lee la base, la voz y las voces de la carpeta del juego (FAH) y deja en audio/ tres MP3 y un indice.
"""
import json, os, sys, time
import numpy as np
import soundfile as sf

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(AQUI)
SAL = os.path.join(WEB, "audio")
SR = 44100
GUIA, PULSO = 8820, 4410        # cada archivo empieza con 0.2 s de guia y un pulso justo en el medio: asi la pagina sabe
                                # cuanto corre el sonido cada navegador al abrir un MP3
FINGERS = ["thumb", "index", "middle", "ring", "pinky"]
ALIAS = {"pulgar": "thumb", "indice": "index", "medio": "middle", "anular": "ring", "menique": "pinky", "me\u00f1ique": "pinky"}


def carpeta_del_juego():
    if len(sys.argv) > 1:
        return sys.argv[1]
    d = WEB
    for _ in range(4):
        if os.path.exists(os.path.join(d, "separated", "htdemucs", "daft", "no_vocals.wav")):
            return d
        d = os.path.dirname(d)
    casa = os.path.join(os.path.expanduser("~"), "Documents", "FAH")
    if os.path.exists(os.path.join(casa, "separated")):
        return casa
    raise SystemExit("No encuentro la carpeta del juego (FAH). Pone la carpeta de la web adentro de Documents\\FAH y proba de nuevo.")


def lee(*ruta):
    x, sr = sf.read(os.path.join(*ruta), dtype="float32", always_2d=True)
    if sr != SR:
        raise SystemExit("%s esta a %d Hz y tiene que estar a %d" % (ruta[-1], sr, SR))
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]


def fundir(x):
    n = min(int(0.008 * SR), max(1, len(x) // 4))
    if len(x) > 2 * n:
        x = x.copy()
        x[:n] *= np.linspace(0.0, 1.0, n, dtype=np.float32)[:, None]
        x[-n:] *= np.linspace(1.0, 0.0, n, dtype=np.float32)[:, None]
    return x


def clave_archivo(nombre):
    if nombre.lower() == "l_dorso_index":
        return "L", "dorso", ["thumb"], "sube"
    p = nombre.split("_")
    if len(p) < 2 or p[0].upper() not in ("R", "L") or p[1].lower() not in ("palma", "dorso"):
        return None
    lado, cara, resto = p[0].upper(), p[1].lower(), [q.lower() for q in p[2:]]
    baja = bool(resto) and resto[-1] in ("small", "baja", "abajo")
    dedos = [ALIAS.get(q, q) for q in (resto[:-1] if baja else resto)]
    if any(f not in FINGERS for f in dedos):
        return None
    if not dedos:
        return lado, cara, [], "giro"
    return lado, cara, sorted(set(dedos)), "baja" if baja or (lado, cara, dedos) == ("L", "dorso", ["thumb"]) else "sube"


def guarda(nombre, x):
    g = np.zeros((GUIA, 2), np.float32)
    t = (np.arange(GUIA) - PULSO) / SR
    g += (0.9 * np.exp(-0.5 * (t / 0.0004) ** 2) * np.cos(2 * np.pi * 1500 * t)).astype(np.float32)[:, None]
    y = np.clip(np.concatenate([g, x, np.zeros((4410, 2), np.float32)]), -1.0, 1.0)
    ruta = os.path.join(SAL, nombre + ".mp3")
    if "MP3" in sf.available_formats():
        try:
            sf.write(ruta, y, SR, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="CONSTANT", compression_level=0.52)
        except TypeError:                       # (soundfile viejo: con la calidad que trae)
            sf.write(ruta, y, SR, format="MP3", subtype="MPEG_LAYER_III")
    else:
        ruta = os.path.join(SAL, nombre + ".flac")
        sf.write(ruta, y, SR, format="FLAC", subtype="PCM_16")
    print("   %-10s %6.1f s   %5.2f MB" % (os.path.basename(ruta), len(x) / SR, os.path.getsize(ruta) / 1e6))
    return os.path.basename(ruta)


def main():
    J = carpeta_del_juego()
    print("juego:", J)
    os.makedirs(SAL, exist_ok=True)
    poses = json.load(open(os.path.join(J, "poses_harder.json"), encoding="utf-8"))
    ra = poses.get("rapida")
    base = lee(J, "separated", "htdemucs", "daft", "no_vocals.wav")
    ind = dict(v=int(time.time()), sr=SR, n=len(base), guia=GUIA, pulso=PULSO)
    if ra:
        b, i = lee(J, ra["base"]), int(round(ra["base_desde"] * SR))
        k = min(len(b), len(base) - i)
        base[i:i + k] = b[:k]
    ind["base"] = guarda("base", base)
    if ra:
        ind["voz"] = [guarda("voz", lee(J, ra["voz"])), int(round(ra["voz_desde"] * SR))]
    # las voces sueltas, una atras de la otra en un solo archivo
    M, junto, largo = {}, [], 0

    def suma(x):
        nonlocal largo
        a = largo
        junto.extend([x, np.zeros((4410, 2), np.float32)])
        largo += len(x) + 4410
        return [a, a + len(x)]
    for nom in sorted(os.listdir(os.path.join(J, "voces"))):
        k = clave_archivo(nom[:-4]) if nom.lower().endswith(".wav") else None
        if k is None:
            continue
        x = lee(J, "voces", nom)
        if len(x) <= 1.6 * SR:
            M[(k[0], k[1], tuple(k[2]), k[3])] = suma(fundir(x))
    vx = lee(J, "separated", "htdemucs", "daft", "vocals.wav")
    tab = json.load(open(os.path.join(J, "muestras.json"), encoding="utf-8"))
    for origen, suelto in ((tab["muestras"], False), (tab.get("sueltos", {}), True)):
        for nk, v in origen.items():
            lado, cara, resto = nk.split("|")
            dedos = [resto] if suelto else [f for f, c in zip(FINGERS, resto) if c != "."]
            k = (lado, cara, tuple(sorted(dedos)), "sube")
            if not dedos or k in M or (lado, cara, dedos) == ("R", "palma", ["thumb"]):
                continue
            x = vx[int(v["t0"] * SR):int(v["t1"] * SR)]
            if len(x) >= 64:
                M[k] = suma(fundir(x))
    clips = []
    for g in poses["gestos"].values():
        if g.get("clip"):
            clips.append(list(g["clip"]) + suma(fundir(vx[int(g["clip"][0] * SR):int(g["clip"][1] * SR)])))
    ind["voces"] = guarda("voces", np.concatenate(junto))
    ind["muestras"] = [[k[0], k[1], list(k[2]), k[3]] + v for k, v in M.items()]
    ind["clips"] = clips
    json.dump(ind, open(os.path.join(SAL, "audio.json"), "w", encoding="utf-8"), indent=0)
    print("listo: %d voces y %d recortes en %s" % (len(M), len(clips), SAL))


if __name__ == "__main__":
    main()
