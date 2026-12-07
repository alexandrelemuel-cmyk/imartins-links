# link.imartins.imb.br

Encurtador de links próprio da iMartins Imobiliária, hospedado no GitHub Pages.

- Os links ficam em `links.json`. Cada chave vira `https://link.imartins.imb.br/<chave>`.
- Depois de editar, rode `python3 gerar.py` e faça o commit.
- Link inexistente ou removido cai numa página com WhatsApp e site da iMartins.

**Repositório público:** não use nome de cliente, CPF ou telefone no nome do link nem no título.

## Página `premium/`

`https://link.imartins.imb.br/premium/` é a página de sites e artes premium (um HTML só, `premium/index.html`, com as imagens e fontes em `premium/a/`).
Não é link curto: o nome `premium` está em `RESERVADOS` no `gerar.py`, para o gerador não apagar a pasta nem aceitar um link com esse nome.
As artes mostradas ali são só as que não têm nome de cliente.
