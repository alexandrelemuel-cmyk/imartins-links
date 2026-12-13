#!/usr/bin/env python3
"""Gera as páginas de redirecionamento de link.imartins.imb.br a partir de links.json.

Campos de cada link: url (obrigatório), titulo e descricao (prévia do WhatsApp).
Links de seleção para cliente:
  cliente  primeiro nome (sem sobrenome). Liga a prévia com imagem da marca.
  criado   data AAAA-MM-DD. Link de cliente com mais de 30 dias é apagado sozinho
           da lista quando este script roda (regra do Lemuel, 04/12/2026).
  pagina   true = em vez de abrir a busca, abre imartins.imb.br/selecao?c=<link>,
           a página que cumprimenta o cliente e lista os imóveis da busca em "url".
"""
import datetime
import html
import json
import re
import shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
DOMINIO = "link.imartins.imb.br"
SITE = "https://imartins.imb.br"
PAGINA_SELECAO = SITE + "/selecao?c="
IMAGEM_SELECAO = f"https://{DOMINIO}/midia/selecao/previa.jpg"
RESERVADOS = {".git", ".github", "CNAME", ".nojekyll", "links.json", "gerar.py",
              "README.md", "index.html", "404.html", "midia",
              "studio", "premium", "documentos", "painel-led"}  # studio = página do Studio iMartins; premium = endereço antigo, que leva a ela (não são links curtos; não apagar)
VALIDADE_DIAS = 30
SLUG_OK = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")

PAGINA = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer-when-downgrade">
<meta property="og:type" content="website">
<meta property="og:site_name" content="iMartins Imobiliária">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{descricao}">
<meta property="og:url" content="https://{dominio}/{slug}">
{og_imagem}<meta http-equiv="refresh" content="0; url={url}">
<link rel="canonical" href="{url}">
<script>location.replace({url_js});</script>
<style>body{{font-family:system-ui,sans-serif;background:#fff;color:#222;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center}}a{{color:#e8641b;font-weight:600}}</style>
</head>
<body>
<p>Abrindo… <a href="{url}">toque aqui se não abrir</a>.</p>
</body>
</html>
"""


def pagina(slug, dados):
    url = dados["url"]
    if not url.startswith(("https://", "http://")):
        raise ValueError(f"{slug}: url precisa começar com https://")
    cliente = (dados.get("cliente") or "").strip()
    og_imagem = ""
    if cliente:
        if " " in cliente:
            raise ValueError(f"{slug}: em 'cliente' vai só o primeiro nome")
        og_imagem = (f'<meta property="og:image" content="{IMAGEM_SELECAO}">\n'
                     '<meta property="og:image:width" content="1200">\n'
                     '<meta property="og:image:height" content="630">\n'
                     '<meta name="twitter:card" content="summary_large_image">\n')
        dados = dict(dados, titulo=dados.get("titulo") or f"{cliente}, sua seleção de imóveis · iMartins")
    if dados.get("pagina"):
        if not url.startswith(SITE + "/"):
            raise ValueError(f"{slug}: com 'pagina', a url precisa ser uma busca do site")
        url = PAGINA_SELECAO + slug
    return PAGINA.format(
        titulo=html.escape(dados.get("titulo") or "iMartins Imobiliária"),
        descricao=html.escape(dados.get("descricao") or "iMartins Imobiliária · Araguari/MG"),
        dominio=DOMINIO,
        slug=slug,
        og_imagem=og_imagem,
        url=html.escape(url, quote=True),
        url_js=json.dumps(url),
    )


def main():
    bruto = json.loads((RAIZ / "links.json").read_text(encoding="utf-8"))
    hoje = datetime.date.today()
    vencidos = [k for k, v in bruto.items()
                if isinstance(v, dict) and v.get("cliente") and v.get("criado")
                and (hoje - datetime.date.fromisoformat(v["criado"])).days > VALIDADE_DIAS]
    for k in vencidos:
        del bruto[k]
    if vencidos:
        (RAIZ / "links.json").write_text(json.dumps(bruto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Links de cliente vencidos, apagados:", ", ".join(vencidos))
    links = {k: v for k, v in bruto.items() if not k.startswith("_")}

    for slug in links:
        if not SLUG_OK.match(slug):
            raise SystemExit(f"Nome inválido: '{slug}'. Use só letras minúsculas, números e hífen.")
        if slug in RESERVADOS:
            raise SystemExit(f"Nome reservado: '{slug}'. Escolha outro nome para o link.")

    # Remove pastas de links que saíram da lista
    for item in RAIZ.iterdir():
        if item.is_dir() and item.name not in RESERVADOS and item.name not in links:
            if (item / "index.html").exists():
                shutil.rmtree(item)

    for slug, dados in links.items():
        pasta = RAIZ / slug
        pasta.mkdir(exist_ok=True)
        (pasta / "index.html").write_text(pagina(slug, dados), encoding="utf-8")

    # Raiz do domínio leva ao site
    (RAIZ / "index.html").write_text(
        pagina("", {"url": SITE, "titulo": "iMartins Imobiliária",
                    "descricao": "Imóveis à venda e para alugar em Araguari/MG"}),
        encoding="utf-8")

    # Link inexistente: avisa e leva ao site
    (RAIZ / "404.html").write_text(f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Link não encontrado · iMartins</title>
<style>body{{font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;color:#222}}
a{{display:inline-block;margin:8px;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:600}}
.w{{background:#25d366;color:#fff}}.s{{background:#e8641b;color:#fff}}</style></head>
<body><h2>Este link expirou ou não existe</h2>
<p>O imóvel pode já ter sido vendido ou alugado. Fale com a gente:</p>
<div><a class="w" href="https://wa.me/5534988975948">WhatsApp iMartins</a>
<a class="s" href="{SITE}">Ver imóveis</a></div></body></html>
""", encoding="utf-8")

    print(f"{len(links)} links gerados:")
    for slug, dados in sorted(links.items()):
        destino = PAGINA_SELECAO + slug if dados.get("pagina") else dados["url"]
        print(f"  https://{DOMINIO}/{slug}  ->  {destino}")


if __name__ == "__main__":
    main()
