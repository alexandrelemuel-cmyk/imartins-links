#!/usr/bin/env python3
"""Gera as páginas de redirecionamento de link.imartins.imb.br a partir de links.json.

Campos de cada link: url (obrigatório), titulo e descricao (prévia do WhatsApp).
Links de seleção para cliente:
  cliente  primeiro nome (sem sobrenome). Liga a prévia com imagem da marca.
  criado   data AAAA-MM-DD. Link de cliente com mais de 30 dias é apagado sozinho
           da lista quando este script roda (regra do Lemuel, 04/12/2026).
  pagina   true = em vez de abrir a busca, o próprio link vira a página leve que cumprimenta
           o cliente e lista os imóveis da busca em "url" (desde 18/12/2026; antes levava a
           imartins.imb.br/selecao?c=<link>, que continua no ar como reserva).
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

# Página leve da seleção (18/12/2026): em vez de levar à /selecao do site (lenta no celular,
# carrega o Tecimob inteiro), a própria página do link mostra os cartões. A lista vem da mesma busca
# do site, lida direto pelo navegador (o Tecimob aceita leitura de outro domínio). Se falhar, o JS abre a /selecao antiga.
SELECAO_VERSAO = "2"
MARCA_SVG = '<a class="marca" href="https://imartins.imb.br/" aria-label="iMartins Negócios Imobiliários, página inicial"><svg xmlns="http://www.w3.org/2000/svg" viewBox="54 54 667.5 109" aria-hidden="true"><path fill="#F17100" d="M54,161.62V90.82H69.72v70.8ZM69.79,76.37H54.07V60.66H69.79Z"/><path fill="#fff" d="M185.12,55.42H202.4v106.2H186.25v-83L147,137.83l-38.8-59.19v83H92V55.42h17.41l37.81,56.21ZM300.24,161.62l-8.07-21.39H240.34l-8.21,21.39h-17.7l42.62-106.2h18.27l42.62,106.2Zm-54.8-35h41.49L266.26,72.12ZM378.26,114.18l26.34,47.44H386.33l-24.5-46.45H346.4v46.45H330.12V55.42H371a29.32,29.32,0,0,1,21.52,8.92,29.63,29.63,0,0,1,8.92,21.8,27.4,27.4,0,0,1-6.58,18.27A28.38,28.38,0,0,1,378.26,114.18ZM346.4,101.86h24.21a15.31,15.31,0,0,0,11.33-4.74,15.65,15.65,0,0,0,4.67-11.4,15.94,15.94,0,0,0-16-16H346.4ZM484,55.42v14.3H455.71v91.9H439.57V69.72H411.25V55.42ZM499,161.62V55.42h16.29v106.2ZM611.33,55.42h16.14v106.2H611.33l-59.9-80.86v80.86H535.15V55.42h16.14l60,80.85ZM683.83,163a52.18,52.18,0,0,1-24-5.66,43.63,43.63,0,0,1-17.2-15l11.75-11.75A25.17,25.17,0,0,0,665.91,143a37.43,37.43,0,0,0,18.48,4.61q9.21,0,14.66-3.54t5.59-10.77a17.23,17.23,0,0,0-1.84-8.07,17.5,17.5,0,0,0-5.95-6.3,52.43,52.43,0,0,0-7.57-4.32q-3.48-1.55-9.7-4-4.53-1.69-6.45-2.48t-5.94-2.62a39.7,39.7,0,0,1-6-3.18c-1.27-.9-2.86-2.13-4.74-3.69a17,17,0,0,1-4.11-4.6,31.69,31.69,0,0,1-2.34-5.45A21.32,21.32,0,0,1,649,81.89Q649,69,658.55,61.5T682.83,54q25.35,0,38.66,15.43l-10.9,10.91q-8.22-12.47-27.33-12.46-7.93,0-12.82,3.32a10.75,10.75,0,0,0-4.88,9.42,10.08,10.08,0,0,0,1.27,4.89,14.9,14.9,0,0,0,3,3.89,26.660,26.660,0,0,0,5,3.4,56.08,56.08,0,0,0,5.74,2.83l6.8,2.83c4.24,1.7,7.48,3.05,9.69,4a90.64,90.64,0,0,1,8.71,4.67,34.36,34.36,0,0,1,8.15,6.3,31.11,31.11,0,0,1,5,8.07,26.72,26.72,0,0,1,2.2,10.91q0,15.28-10.27,22.93T683.83,163Z"/></svg></a>'
WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.85L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.1 14.87l-.3-.17-2.85.75.76-2.78-.19-.3A8 8 0 0 1 12 4zm-3.3 3.9c-.2 0-.5.07-.76.36-.26.29-1 1-1 2.4s1.02 2.78 1.17 2.97c.14.19 2 3.2 4.95 4.36 2.45.97 2.95.78 3.48.73.53-.05 1.72-.7 1.96-1.38.24-.68.24-1.26.17-1.38-.07-.12-.26-.19-.55-.34-.29-.15-1.72-.85-1.98-.95-.27-.1-.46-.15-.65.15-.19.29-.75.95-.92 1.14-.17.19-.34.22-.63.07-.29-.15-1.23-.45-2.34-1.44-.86-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.59.13-.13.29-.34.44-.51.15-.17.19-.29.29-.48.1-.19.05-.36-.02-.51-.07-.15-.64-1.58-.89-2.16-.23-.56-.47-.48-.65-.49z"/></svg>'
SELECAO = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#120C09">
<meta property="og:type" content="website">
<meta property="og:site_name" content="iMartins Imobiliária">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{descricao}">
<meta property="og:url" content="https://{dominio}/{slug}">
{og_imagem}<link rel="preconnect" href="https://imartins.imb.br" crossorigin>
<link rel="preconnect" href="https://imagens.tecimob.com.br">
<script>window.IMS={config};(function(c){{try{{var u=new URL(c.busca,"https://imartins.imb.br");u.searchParams.set("offset","1");if(!u.searchParams.get("limit"))u.searchParams.set("limit","21");c.p1=fetch(u.href,{{credentials:"omit"}}).then(function(r){{if(!r.ok)throw new Error("http "+r.status);return r.text()}});c.p1.catch(function(){{}})}}catch(e){{}}}})(window.IMS);</script>
<link rel="stylesheet" href="/midia/selecao/selecao.css?v={versao}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" media="print" onload="this.media='all'">
</head>
<body>
<div id="ims"><div class="w">
<div class="top">
{marca}
<a class="nota glass" href="https://www.google.com/maps/search/?api=1&amp;query=iMartins+Neg%C3%B3cios+Imobili%C3%A1rios+Araguari" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFC233" d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg><span><b>4,9</b> no Google · mais de 500 avaliações</span></a>
</div>
<div class="hero">
<p class="rotulo">Seleção para você</p>
<h1 id="ims-t">Separei estes imóveis para você.</h1>
<i class="linha"></i>
<p class="sub" id="ims-s">Buscando os imóveis no nosso site…</p>
<p class="ass"><b>Lemuel Martins</b> · corretor de imóveis, CRECI/MG 41.128</p>
</div>
<div class="grade" id="ims-g" aria-live="polite">{esqueleto}</div>
<div class="mais"><button type="button" id="ims-m" hidden>Mostrar mais imóveis</button></div>
<div class="cta glass">
<div><h2>Não achou o que procurava?</h2><p>Me conte o que é importante para você. Eu procuro e envio só o que faz sentido.</p></div>
<div class="bt">
<a class="wa" id="ims-w" href="https://wa.me/553432490430" target="_blank" rel="noopener">{wa_svg}Falar no WhatsApp</a>
<a class="todos" href="https://imartins.imb.br/">Ver todos os imóveis da iMartins</a>
</div>
</div>
<p class="pe2">iMartins Negócios Imobiliários · CRECI PJ 8334 · Araguari/MG<span class="v">Viva o seu <b>melhor.</b></span></p>
</div></div>
<script src="/midia/selecao/selecao.js?v={versao}"></script>
<noscript><meta http-equiv="refresh" content="0; url={url_antiga}"></noscript>
</body>
</html>
"""


def pagina_selecao(slug, dados, cliente, og_imagem):
    busca = dados["url"][len(SITE):]
    if not re.match(r"^/(comprar|alugar)/", busca):
        raise ValueError(f"{slug}: com 'pagina', a url precisa ser uma busca de compra ou aluguel do site")
    config = json.dumps({"nome": cliente, "busca": busca, "slug": slug},
                        ensure_ascii=False).replace("</", "<\\/")
    sk = '<div class="sk"><i class="a"></i><i class="l"></i><i class="l s"></i><i class="l e"></i></div>' * 6
    return SELECAO.format(
        titulo=html.escape(dados.get("titulo") or "Sua seleção de imóveis · iMartins"),
        descricao=html.escape(dados.get("descricao") or "iMartins Imobiliária · Araguari/MG"),
        dominio=DOMINIO, slug=slug, og_imagem=og_imagem, config=config, versao=SELECAO_VERSAO,
        marca=MARCA_SVG, wa_svg=WA_SVG, esqueleto=sk,
        url_antiga=html.escape(PAGINA_SELECAO + slug, quote=True))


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
        return pagina_selecao(slug, dados, cliente, og_imagem)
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
<div><a class="w" href="https://wa.me/553432490430">WhatsApp iMartins</a>
<a class="s" href="{SITE}">Ver imóveis</a></div></body></html>
""", encoding="utf-8")

    print(f"{len(links)} links gerados:")
    for slug, dados in sorted(links.items()):
        destino = "página leve da seleção (" + dados["url"][len(SITE):][:60] + "…)" if dados.get("pagina") else dados["url"]
        print(f"  https://{DOMINIO}/{slug}  ->  {destino}")


if __name__ == "__main__":
    main()
