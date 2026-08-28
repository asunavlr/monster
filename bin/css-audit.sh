#!/bin/sh
# Auditoria da folha, nos dois sentidos.
#
# A primeira versão só checava classe declarada duas vezes, e passava limpa
# quando eu apagava DEMAIS — foi assim que a seção de sabores ficou sem CSS
# nenhuma sem ninguém perceber. Daí a segunda checagem.
#
# A checagem cruza cada pasta com a folha que a serve: v2 e v3 têm folhas
# próprias, e comparar tudo contra app.css acusava as duas páginas inteiras.
#
# A duplicata usa awk em vez de grep porque `.a,\n.b { }` fazia a segunda
# linha contar como declaração nova, e isso gerava alarme falso toda vez.
# Aqui só conta a linha que ABRE o bloco.
set -e
cd "$(dirname "$0")/.."
# cada página tem a própria folha; v2 e v3 não usam a do site
# components/ui fica de fora: são portes do shadcn, escritos em Tailwind
PARES="src/styles/app.css:src/sections src/styles/v2.css:src/v2 src/styles/v3.css:src/v3"
CSS=src/styles/app.css

echo "— classes declaradas mais de uma vez:"
awk '
  # continuação: a linha anterior terminou em vírgula, então esta não abre
  # regra nova — é o segundo seletor da mesma declaração
  { cont = (prev ~ /,[[:space:]]*$/) }
  /^\./ && /\{[[:space:]]*$/ && !cont {
    linha = $0
    sub(/[[:space:]]*\{.*$/, "", linha)
    if (linha !~ /,/) print linha
  }
  { prev = $0 }
' "$CSS" | sort | uniq -c | awk '$1>1'

echo "— classes usadas no JSX sem regra na folha:"
for par in $PARES; do
  folha=${par%%:*}
  dir=${par#*:}
  [ -d "$dir" ] || continue
  find "$dir" -name '*.jsx' | while read -r f; do
    grep -o 'className="[a-z0-9 _-]*"' "$f" \
      | sed 's/className="//;s/"//' | tr ' ' '\n' | sort -u \
      | while read -r c; do
          [ -n "$c" ] || continue
          grep -q "\.$c\b" "$folha" || echo "  $f  .$c  (falta em $folha)"
        done
  done
done

echo "— pronto."

echo "— imagens referenciadas no JSX que não existem em public/:"
grep -rhoE '"/[a-z0-9/_-]+\.(png|jpg|jpeg|webp|svg|mp4)"' src --include='*.jsx' \
  | tr -d '"' | sort -u | while read -r a; do
      [ -f "public$a" ] || echo "  FALTA public$a"
    done

echo "— pronto (2)."

echo "— regras na folha que nenhum JSX usa (fora utilitários e libs):"
awk '/\{[[:space:]]*$/ && /^\./ { linha=$0; sub(/[[:space:]]*\{.*$/,"",linha); print linha }' src/styles/app.css \
  | tr ',' '\n' | grep -oE '^\.[a-z][a-z0-9-]*' | sed 's/^\.//' | sort -u \
  | while read -r c; do
      grep -rq "$c" src --include='*.jsx' || echo "  .$c"
    done

echo "— pronto (3)."
