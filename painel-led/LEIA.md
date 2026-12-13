# Painel de LED da iMartins — ferramentas

Não é link curto: pasta reservada no `gerar.py`.

- `modelo_imovel.py`: gera o vídeo de imóvel no formato do painel (336x672, 8 s, 24 qps).
  Precisa de Python 3 com numpy, opencv-python e Pillow, ffmpeg e a fonte Poppins
  (`/usr/share/fonts/truetype/google-fonts/`).
  Exemplo: `python3 modelo_imovel.py --fotos a.jpg b.jpg c.jpg --tag "À VENDA" --bairro "Centro" --titulo "Casa 3 quartos com área gourmet" --preco "R$ 550 mil" --saida imovel.mp4`
  Fechamento: acrescente `--selo "VENDIDO!"` ou `--selo "ALUGADO!"`.
  Os últimos 36 px ficam livres para a faixa com WhatsApp e CRECI que o painel põe por cima.
- `paginas/`: cópia das páginas publicadas em https://clima-imartins.pages.dev (tela de clima com mensagem do dia e Imóvel da semana).
  A versão no ar é a que vale; esta cópia é referência.
