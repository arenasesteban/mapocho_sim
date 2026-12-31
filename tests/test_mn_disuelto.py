"""#183: desde el cese del 20-12 el Mn de laboratorio se compara con el disuelto de la misma muestra."""
from pathlib import Path

from riosim.evento import Evento, horas

RAIZ = Path(__file__).resolve().parents[1]


def test_antes_del_cese_total_y_despues_disuelto():
    ev = Evento(RAIZ)
    corte = horas(ev.t0, *ev.cfg["mn_disuelto"]["desde"].split("T"))
    obs = {(pu, round(t, 3)): v for pu, t, v, _ in ev.observaciones("mn") if pu == "RM-LA"}
    tot = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie("RM-LA", "mn")}
    dis = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie("RM-LA", "mn_dis")}
    antes = despues = 0
    for k, v in tot.items():
        if not k[1]:
            continue
        t = round(horas(ev.t0, *k), 3)
        if ("RM-LA", t) not in obs:
            continue
        if t < corte:
            assert obs[("RM-LA", t)] == v
            antes += 1
        elif k in dis:
            assert obs[("RM-LA", t)] == dis[k]
            despues += 1
    assert antes > 20 and despues >= 8
    # 20-12 10:06, con 34 % disuelto durante el derrame de PLS: se usa el total
    assert obs[("RM-LA", round(horas(ev.t0, "2026-12-20", "10:06"), 3))] == tot[("2026-12-20", "10:06")]


def test_sin_la_clave_todo_sigue_en_total():
    ev = Evento(RAIZ)
    con = ev.observaciones("mn")
    del ev.cfg["mn_disuelto"]
    sin = ev.observaciones("mn")
    assert len(con) == len(sin) and con != sin
    assert ev.observaciones("cu") == ev.observaciones("cu")
