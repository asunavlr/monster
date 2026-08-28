#!/usr/bin/env python3
"""Converte materiais KHR_materials_pbrSpecularGlossiness para metallic-roughness.

POR QUE ISTO EXISTE. O three.js REMOVEU o suporte a specular-glossiness do
GLTFLoader (a extensão foi depreciada pelo Khronos). O loader não falha:
ele ignora a extensão e devolve um material branco liso. Foi exatamente
isso que aconteceu com a lata Ultra vinda do scan — chegou branca, sem
textura, e sem nenhum erro no console.

A conversão é direta para o caso comum de um scan fotogramétrico, que é
dielétrico puro: a textura difusa vira baseColor, metallic vai a zero e
roughness é o complemento da glossiness.

Uso: python3 bin/glb-specgloss.py entrada.glb [saida.glb]
"""
import json
import struct
import sys


def converter(caminho, saida):
    d = open(caminho, "rb").read()
    if d[:4] != b"glTF":
        raise SystemExit("não é um .glb")

    tam_json = struct.unpack("<I", d[12:16])[0]
    inicio = 20
    j = json.loads(d[inicio : inicio + tam_json])
    resto = d[inicio + tam_json :]

    mudou = 0
    for m in j.get("materials", []):
        sg = m.get("extensions", {}).pop("KHR_materials_pbrSpecularGlossiness", None)
        if not sg:
            continue
        pbr = m.setdefault("pbrMetallicRoughness", {})
        if "diffuseTexture" in sg:
            pbr["baseColorTexture"] = sg["diffuseTexture"]
        if "diffuseFactor" in sg:
            pbr["baseColorFactor"] = sg["diffuseFactor"]
        # scan é dielétrico: sem metal, e a aspereza é o oposto do brilho
        pbr["metallicFactor"] = 0.0
        pbr["roughnessFactor"] = round(1.0 - float(sg.get("glossinessFactor", 0.5)), 4)
        if not m["extensions"]:
            del m["extensions"]
        mudou += 1

    for chave in ("extensionsUsed", "extensionsRequired"):
        if chave in j:
            j[chave] = [e for e in j[chave] if e != "KHR_materials_pbrSpecularGlossiness"]
            if not j[chave]:
                del j[chave]

    if not mudou:
        raise SystemExit("nenhum material specular-glossiness encontrado")

    novo = json.dumps(j, separators=(",", ":")).encode()
    # o pedaço JSON tem de terminar alinhado em 4 bytes, preenchido com espaço
    novo += b" " * (-len(novo) % 4)

    cabeca = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(novo) + len(resto))
    corpo = cabeca + struct.pack("<I", len(novo)) + b"JSON" + novo + resto
    open(saida, "wb").write(corpo)
    print(f"convertidos {mudou} material(is) → {saida}")


if __name__ == "__main__":
    entrada = sys.argv[1]
    converter(entrada, sys.argv[2] if len(sys.argv) > 2 else entrada)
