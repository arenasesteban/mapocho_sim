"""scripts/revisar_sma.py: avisa cuando la descarga informada sigue, cambia de tasa o para (#114)."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import revisar_sma as R  # noqa: E402


def balance(doc, tasas, desde=22):
    return [dict(inicio=f"2026-12-{d:02d}T14:00", fin=f"2026-12-{d + 1:02d}T14:00", resumen="0", documento=str(doc),
                 descarga_sf=str(q), descarga_pls="", comentario="") for d, q in zip(range(desde, desde + len(tasas)), tasas)]


def muestra(fecha, punto="RM-LA", v="1.2"):
    return dict(punto=punto, fecha=fecha, parametro="mn", grupo="laboratorio", valor=v)


CFG = {"continuar_descarga": {"nota": "supuesto"}}
DOCS = {64: dict(fecha="27-12-2026", nombre="balance")}


@pytest.mark.parametrize("nuevas, codigo, texto", [
    ([1, 1], 2, "sigue a 1 L/s"),
    ([1, 0], 3, "PARÓ"),
    ([1, 2], 3, "cambió de 1 a 2"),
])
def test_avisa_si_la_descarga_sigue_cambia_o_para(capsys, nuevas, codigo, texto):
    antes = balance(64, [1] * 5)
    ahora = balance(65, [1] * 5 + nuevas)
    docs = {**DOCS, 65: dict(fecha="29-12-2026", nombre="balance")}
    assert R.resumen(antes, ahora, [], [], DOCS, docs, CFG) == codigo
    salida = capsys.readouterr().out
    assert texto in salida and "65" in salida
    assert "2026-12-27T14:00 → 2026-12-28T14:00" in salida      # solo los intervalos después del balance anterior
    assert "2026-12-26T14:00 → 2026-12-27T14:00" not in salida


def test_sin_nada_nuevo_sale_con_cero(capsys):
    b, m = balance(64, [1] * 5), [muestra("2026-12-27")]
    assert R.resumen(b, b, m, m, DOCS, DOCS, CFG) == 0
    assert "Sin documentos nuevos" in capsys.readouterr().out


def test_informa_los_dias_nuevos_de_muestras(capsys):
    b = balance(64, [1] * 5)
    assert R.resumen(b, b, [muestra("2026-12-27")], [muestra("2026-12-27"), muestra("2026-12-28", v="1.31"),
                                                    muestra("2026-12-28", "SF-VTO", "2.2")], DOCS, DOCS, CFG) == 2
    salida = capsys.readouterr().out
    assert "2026-12-28: SF-VTO 2.2, RM-LA 1.31" in salida and "llega al 2026-12-27" in salida
