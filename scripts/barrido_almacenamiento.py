"""Barrido del almacenamiento aguas abajo de Los Almendros (#162), con el mejor miembro de data/calibracion.json.

    python scripts/barrido_almacenamiento.py [--salida data/experimentos/barrido_almacenamiento.json]

Dos modos de la zona lenta en los tramos bajo Los Almendros (riosim/red.py, `almacenamiento`):
- agua: retiene todas las especies por igual (zona de agua lenta).
- metales: retiene solo el Mn y el Cu (sorción reversible en el lecho); el SO₄ pasa sin retención.
  Con --separados, el Mn y el Cu llevan su propio As/A.

Se compara con las muestras de aguas abajo que no entran en la calibración: laboratorio de la DGA desde el 18-12
(COL, CAB, MAR; data/dga_laboratorio/muestras.csv) y la bocatoma Las Mercedes del 21 al 23-12 (ANAM/ACHIPIA,
data/achipia/canales_21_23dic.csv). Medida: factor de error típico por especie, 10^rms(log10 modelo/medido).
"""
from __future__ import annotations

import argparse
import csv
import itertools
import json
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ))

from riosim.evento import Evento, horas   # noqa: E402
from riosim.red import ESPECIES, Red       # noqa: E402

DGA_PUNTO = (("JUNTA ESTERO COLINA", "COL"), ("CABIMBAO", "CAB"), ("DESEMBOCADURA RIO MAIPO", "MAR"))
MERCEDES = "Canal Las Mercedes, bocatoma (BC7)"


def _num(x):
    x = (x or "").strip()
    if not x or x.startswith("<") or "*" in x:
        return None
    return float(x.replace(".", "").replace(",", ".")) if x.count(",") == 1 else float(x)


def observaciones():
    out = []
    for r in csv.DictReader(open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8")):
        u = r["lugar"].upper().replace("Á", "A").replace("Í", "I").replace("Ó", "O")
        pid = next((p for k, p in DGA_PUNTO if k in u), None)
        if r["ambito"] != "rio" or pid is None or r["fecha"] < "2026-12-18" or not r["hora"]:
            continue
        for esp in ("mn", "cu", "so4"):
            v = _num(r[esp])
            if v:
                out.append(dict(fuente="DGA", punto=pid, especie=esp, fecha=r["fecha"], hora=r["hora"], medido=v))
    for r in csv.DictReader(open(RAIZ / "data/achipia/canales_21_23dic.csv", encoding="utf-8")):
        if r["lugar"] == MERCEDES and r["parametro"] in ("mn", "cu", "so4") and r["valor"] and r["hora"] \
                and r.get("fraccion", "total") in ("total", ""):
            out.append(dict(fuente="ANAM", punto="MERC", especie=r["parametro"], fecha=r["fecha"], hora=r["hora"],
                            medido=float(r["valor"])))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--salida", default=str(RAIZ / "data/experimentos/barrido_almacenamiento.json"))
    ap.add_argument("--separados", action="store_true", help="en el modo metales, As/A distinto para Mn y Cu")
    a = ap.parse_args()
    t_ini = time.time()
    ev = Evento(RAIZ)
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    p0 = {k: np.asarray([v], float) for k, v in cal["mejor"].items() if isinstance(v, (int, float))}
    obs = observaciones()
    puntos = ev.cfg["puntos_control"] + ev.cfg["puntos_sin_datos"]
    nombres = [q.get("punto_sma") or q.get("id") for q in puntos]
    obs = [o for o in obs if o["punto"] in nombres]
    ev.cfg["horas"] = max(int(ev.cfg["horas"]), int(max(horas(ev.t0, o["fecha"], o["hora"]) for o in obs)) + 3)

    def correr(extra):
        p = dict(p0, **{k: np.asarray([v], float) for k, v in extra.items()})
        m = ev.modelo(p, lote=1)
        m["observar"], _ = ev.celdas_observadas(m, puntos)
        m["paso"] = "miembro"
        t, y, _ = Red(m).simular()
        y = y[:, :, 0, :]
        return np.array([float(y[int(np.argmin(np.abs(t - horas(ev.t0, o["fecha"], o["hora"])))),
                                   nombres.index(o["punto"]), ESPECIES.index(o["especie"])]) / o["medido"] for o in obs])

    alfas, razones = (0.02, 0.05, 0.1, 0.2, 0.5, 1.0), (0.25, 0.5, 1.0, 2.0, 4.0)
    casos = [("E7", "sin zona", {})]
    casos += [(f"agua α={x:g} As/A={r:g}", "agua", dict(alm_alfa_abajo=x, alm_As_A_abajo=r))
              for x, r in itertools.product(alfas, razones)]
    if a.separados:
        casos += [(f"metales α={x:g} Mn={rm:g} Cu={rc:g}", "metales",
                   dict(alm_alfa_abajo=x, alm_As_A_mn_abajo=rm, alm_As_A_cu_abajo=rc))
                  for x, rm, rc in itertools.product(alfas, razones, razones)]
    else:
        casos += [(f"metales α={x:g} As/A={r:g}", "metales",
                   dict(alm_alfa_abajo=x, alm_As_A_mn_abajo=r, alm_As_A_cu_abajo=r))
                  for x, r in itertools.product(alfas, razones)]

    esp = np.array([o["especie"] for o in obs])
    filas = []
    for i, (nombre, modo, extra) in enumerate(casos):
        q = correr(extra)
        fac = {e: float(10 ** np.sqrt(np.mean(np.log10(q[esp == e]) ** 2))) for e in ("mn", "cu", "so4") if np.any(esp == e)}
        filas.append(dict(nombre=nombre, modo=modo, parametros=extra, factor=fac, cociente=q.tolist()))
        print(f"{i + 1:3d}/{len(casos)} {nombre:34} " + "  ".join(f"{e} {v:.2f}" for e, v in fac.items()), flush=True)

    print("\nmejores por modo (Mn y Cu juntos, SO₄ aparte):")
    for modo in ("agua", "metales"):
        f = sorted((x for x in filas if x["modo"] == modo),
                   key=lambda x: np.log10(x["factor"]["mn"]) ** 2 + np.log10(x["factor"]["cu"]) ** 2)
        for x in f[:3]:
            print(f"  {x['nombre']:34} " + "  ".join(f"{e} {v:.2f}" for e, v in x["factor"].items()))
    out = dict(observaciones=obs, casos=filas, segundos=round(time.time() - t_ini))
    Path(a.salida).write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"listo en {out['segundos']} s -> {a.salida}")


if __name__ == "__main__":
    main()
