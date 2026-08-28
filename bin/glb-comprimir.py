#!/usr/bin/env python3
"""Recomprime as texturas de um .glb de PNG para JPEG.

POR QUE. A lata preta chegava com 2,5 MB de PNG — e PNG é o formato
errado para arte fotográfica de rótulo: ele é sem perdas, então guarda
byte a byte um ruído que ninguém vê. O arquivo inteiro está no caminho
crítico do herói, antes de a lata aparecer.

O QUE NÃO É CONVERTIDO. Texturas com alfa (o JPEG não tem canal alfa) e
o mapa metallic-roughness, que é dado e não imagem: artefato de
compressão ali vira brilho sujo espalhado pela lata. O mapa de normais é
convertido em qualidade alta, porque artefato em normal vira relevo
falso.

Reempacota o pedaço binário inteiro, porque mudar o tamanho de uma
bufferView desloca todas as seguintes.

Uso: python3 bin/glb-comprimir.py arquivo.glb
"""
import json
import os
import struct
import subprocess
import sys
import tempfile


def recomprimir(caminho, qualidade_base=78, qualidade_normal=92):
    d = open(caminho, "rb").read()
    tam_json = struct.unpack("<I", d[12:16])[0]
    j = json.loads(d[20 : 20 + tam_json])
    # o segundo pedaço é o BIN: 4 bytes de tamanho, 4 de tipo, e o corpo
    p = 20 + tam_json
    tam_bin = struct.unpack("<I", d[p : p + 4])[0]
    binario = d[p + 8 : p + 8 + tam_bin]

    bvs = j["bufferViews"]
    # `byteOffset` é OPCIONAL no glTF e omitido quando vale zero
    pedacos = [
        binario[b.get("byteOffset", 0) : b.get("byteOffset", 0) + b["byteLength"]]
        for b in bvs
    ]

    # quais imagens são normal map: elas levam qualidade maior
    normais = {
        t["source"]
        for m in j.get("materials", [])
        if "normalTexture" in m
        for t in [j["textures"][m["normalTexture"]["index"]]]
    }
    # e quais são dado puro: não se toca
    dados = {
        t["source"]
        for m in j.get("materials", [])
        for chave in ("metallicRoughnessTexture", "occlusionTexture")
        for pbr in [m.get("pbrMetallicRoughness", {}), m]
        if chave in pbr
        for t in [j["textures"][pbr[chave]["index"]]]
    }

    trocadas = 0
    for i, img in enumerate(j.get("images", [])):
        if "bufferView" not in img or img.get("mimeType") != "image/png":
            continue
        if i in dados:
            print(f"  imagem {i}: mapa de dados, mantida em PNG")
            continue
        q = qualidade_normal if i in normais else qualidade_base
        bv = img["bufferView"]
        with tempfile.TemporaryDirectory() as tmp:
            src = os.path.join(tmp, "e.png")
            dst = os.path.join(tmp, "s.jpg")
            open(src, "wb").write(pedacos[bv])
            subprocess.run(
                ["sips", "-s", "format", "jpeg", "-s", "formatOptions", str(q), src, "--out", dst],
                check=True,
                capture_output=True,
            )
            novo = open(dst, "rb").read()
        antes, depois = len(pedacos[bv]), len(novo)
        if depois >= antes:
            print(f"  imagem {i}: JPEG não ficou menor, mantida")
            continue
        pedacos[bv] = novo
        img["mimeType"] = "image/jpeg"
        trocadas += 1
        print(f"  imagem {i}: {antes/1e6:.2f}MB → {depois/1e6:.2f}MB (q{q})")

    if not trocadas:
        raise SystemExit("nada a fazer")

    # reempacota: cada bufferView alinhada em 4 bytes, offsets recalculados
    saida = bytearray()
    for bv, pedaco in zip(bvs, pedacos):
        saida += b"\x00" * (-len(saida) % 4)
        bv["byteOffset"] = len(saida)
        bv["byteLength"] = len(pedaco)
        saida += pedaco
    saida += b"\x00" * (-len(saida) % 4)
    j["buffers"][0]["byteLength"] = len(saida)

    novo_json = json.dumps(j, separators=(",", ":")).encode()
    novo_json += b" " * (-len(novo_json) % 4)

    corpo = (
        b"glTF"
        + struct.pack("<II", 2, 12 + 8 + len(novo_json) + 8 + len(saida))
        + struct.pack("<I", len(novo_json))
        + b"JSON"
        + novo_json
        + struct.pack("<I", len(saida))
        + b"BIN\x00"
        + bytes(saida)
    )
    open(caminho, "wb").write(corpo)
    print(f"  {len(d)/1e6:.2f}MB → {len(corpo)/1e6:.2f}MB")


if __name__ == "__main__":
    for f in sys.argv[1:]:
        print(f)
        recomprimir(f)
