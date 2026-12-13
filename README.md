# link.imartins.imb.br

Encurtador de links próprio da iMartins Imobiliária, hospedado no GitHub Pages.

- Os links ficam em `links.json`. Cada chave vira `https://link.imartins.imb.br/<chave>`.
- Depois de editar, rode `python3 gerar.py` e faça o commit.
- Link inexistente ou removido cai numa página com WhatsApp e site da iMartins.

**Repositório público:** não use nome de cliente, CPF ou telefone no nome do link nem no título.

## Página `studio/` (Studio iMartins)

`https://link.imartins.imb.br/studio/` é a página do Studio iMartins, que vende site pronto e artes (um HTML só, `studio/index.html`, com as imagens e fontes em `studio/a/`).
`premium/` é o endereço antigo e só leva para `/studio/`.
Não são links curtos: os nomes `studio` e `premium` estão em `RESERVADOS` no `gerar.py`, para o gerador não apagar as pastas nem aceitar um link com esses nomes.
As artes mostradas ali são só as que não têm nome de cliente.

## Pasta `painel-led/`

Ferramentas do painel de LED do escritório (modelo de vídeo de imóvel e cópia das páginas de clima e imóvel da semana). Não é link curto: `painel-led` está em `RESERVADOS` no `gerar.py`. Veja `painel-led/LEIA.md`.
