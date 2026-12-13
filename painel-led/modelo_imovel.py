#!/usr/bin/env python3
"""Modelo de vídeo de imóvel para o painel de LED da iMartins (336x672, 8 s, 24 qps).

Uso:
  python3 modelo_imovel.py --fotos a.jpg b.jpg c.jpg --tag "À VENDA" \
     --bairro "CENTRO" --titulo "Casa 3 quartos com área gourmet" \
     --preco "R$ 550 mil" --saida imovel.mp4 [--selo "VENDIDO!"]

--selo "VENDIDO!" (ou "ALUGADO!"): selo inclinado sobre a foto, para comemorar fechamento.
Os últimos 36 px ficam livres: no painel a faixa com WhatsApp e CRECI fica por cima.
"""
import argparse, subprocess, tempfile, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 336, 672, 24, 8.0
FD = "/usr/share/fonts/truetype/google-fonts/"
B = lambda s: ImageFont.truetype(FD + "Poppins-Bold.ttf", s)
M = lambda s: ImageFont.truetype(FD + "Poppins-Medium.ttf", s)
LAR = (241, 113, 0)
PH = 440  # altura da área da foto


def cover(img, w, h):
    ih, iw = img.shape[:2]
    s = max(w / iw, h / ih)
    img = cv2.resize(img, (int(iw * s + .5), int(ih * s + .5)), interpolation=cv2.INTER_AREA)
    y = (img.shape[0] - h) // 2; x = (img.shape[1] - w) // 2
    return img[y:y + h, x:x + w]


def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = wd
    if cur: lines.append(cur)
    return lines[:2]


def overlay(a):
    """Camada fixa RGBA com textos, degradê e CTA."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # degradê sobre a foto e fundo escuro embaixo
    grad = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        if y < PH - 150: al = 0
        elif y < PH: al = int(255 * (y - (PH - 150)) / 150)
        else: al = 255
        grad[y, :, :3] = (17, 17, 17); grad[y, :, 3] = al
    im = Image.alpha_composite(im, Image.fromarray(grad, "RGBA")); d = ImageDraw.Draw(im)
    # selo
    f = B(13); tw = d.textlength(a.tag, font=f)
    d.rounded_rectangle([14, 14, 14 + tw + 24, 46], 12, fill=LAR)
    d.text((26, 20), a.tag, font=f, fill="white")
    # marca
    f = B(18); tw = d.textlength("iMARTINS", font=f); x = W - 14 - tw
    d.text((x + 1, 19), "iMARTINS", font=f, fill=(0, 0, 0, 120))
    d.text((x, 18), "i", font=f, fill=LAR); d.text((x + d.textlength("i", font=f), 18), "MARTINS", font=f, fill="white")
    # textos
    y = 418
    d.text((18, y), (a.bairro.upper() + " · ARAGUARI"), font=B(14), fill=LAR); y += 24
    for ln in wrap(d, a.titulo, B(21), W - 36):
        d.text((18, y), ln, font=B(21), fill="white"); y += 27
    y += 4
    pr = a.preco
    fp = B(46); sm = B(20)
    unit = ""
    for u in (" milhões", " milhão", " mil", "/mês"):
        if pr.endswith(u): unit = u.strip(); pr = pr[:-len(u)]; break
    sz = 46
    while sz > 22 and d.textlength(pr, font=B(sz)) + (d.textlength(unit, font=sm) + 10 if unit else 0) > W - 36:
        sz -= 2
    fp = B(sz)
    d.text((18, y + (46 - sz) * 0.6), pr, font=fp, fill="white")
    if unit:
        d.text((18 + d.textlength(pr, font=fp) + 8, y + 22), unit, font=sm, fill="white")
    # CTA
    d.rounded_rectangle([16, 566, W - 16, 624], 16, fill=(255, 255, 255, 22), outline=(255, 255, 255, 60))
    t = "Chame no WhatsApp"; f = M(13); d.text(((W - d.textlength(t, font=f)) / 2, 572), t, font=f, fill=(220, 220, 220))
    t = "(34) 98897-5948"; f = B(21); d.text(((W - d.textlength(t, font=f)) / 2, 590), t, font=f, fill="white")
    if a.selo:
        st = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
        f = B(48); t = a.selo; tw = sd.textlength(t, font=f)
        sd.rounded_rectangle([(W - tw) / 2 - 18, 170, (W + tw) / 2 + 18, 246], 16, fill=LAR)
        sd.text(((W - tw) / 2, 176), t, font=f, fill="white")
        st = st.rotate(-8, resample=Image.BICUBIC, center=(W / 2, 208))
        im = Image.alpha_composite(im, st)
    return np.array(im)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--fotos", nargs="+", required=True)
    p.add_argument("--tag", default="À VENDA")
    p.add_argument("--bairro", required=True)
    p.add_argument("--titulo", required=True)
    p.add_argument("--preco", required=True)
    p.add_argument("--saida", required=True)
    p.add_argument("--selo", default="")
    a = p.parse_args()
    fotos = [cover(cv2.imread(f), int(W * 1.12), int(PH * 1.12)) for f in a.fotos[:3]]
    ov = overlay(a); ova = ov[:, :, 3:4].astype(np.float32) / 255.0; ovc = ov[:, :, 2::-1].astype(np.float32)
    n = int(DUR * FPS); seg = n / len(fotos); fade = int(FPS * 0.5)
    tmp = tempfile.mkdtemp()
    proc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
                             "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-profile:v", "main", "-level", "3.1",
                             "-pix_fmt", "yuv420p", "-crf", "20", "-maxrate", "2M", "-bufsize", "4M", "-an",
                             "-movflags", "+faststart", a.saida], stdin=subprocess.PIPE)

    def photo_frame(i, t):  # t de 0 a 1 dentro do trecho
        src = fotos[i]; z = 1.0 + 0.10 * t
        cw, ch = int(src.shape[1] / 1.12 / z * 1.0), int(src.shape[0] / 1.12 / z)
        cw = min(cw, src.shape[1]); ch = min(ch, src.shape[0])
        x = int((src.shape[1] - cw) * (0.3 + 0.4 * t)); y = (src.shape[0] - ch) // 2
        return cv2.resize(src[y:y + ch, x:x + cw], (W, PH), interpolation=cv2.INTER_LINEAR)

    for k in range(n):
        i = min(int(k / seg), len(fotos) - 1); t = (k - i * seg) / seg
        img = photo_frame(i, t).astype(np.float32)
        nk = (i + 1) * seg - k
        if i + 1 < len(fotos) and nk < fade:
            al = 1 - nk / fade
            img = img * (1 - al) + photo_frame(i + 1, 0).astype(np.float32) * al
        fr = np.full((H, W, 3), 17, np.float32); fr[:PH] = img
        fr = fr * (1 - ova) + ovc * ova
        proc.stdin.write(fr.clip(0, 255).astype(np.uint8).tobytes())
    proc.stdin.close(); proc.wait()
    print(a.saida)


if __name__ == "__main__":
    main()
