"""OG image + touch icon for The Flyer: flyers stapled to a pole, drawn in code. No brand marks."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("FLYER_OUT", "/home/claude/flyer")
T = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", s)
W, Hh = 1200, 630
BG, INK, HI, BLUE, MUTED, PAPER = (18, 16, 17), (246, 239, 225), (255, 61, 139), (29, 79, 216), (166, 157, 146), (246, 239, 225)


def flyer(base, x, y, w, h, ang, top, bars):
    f = Image.new("RGBA", (w, h), PAPER + (255,)); d = ImageDraw.Draw(f)
    d.rectangle([w * .1, h * .12, w * .9, h * .34], fill=top)
    for k, (bw, col) in enumerate(bars):
        d.rectangle([w * .1, h * (.44 + k * .1), w * (.1 + bw), h * (.44 + k * .1) + h * .05], fill=col)
    d.rectangle([w * .25, 6, w * .25 + 22, 11], fill=(170, 170, 170)); d.rectangle([w * .75 - 22, 6, w * .75, 11], fill=(170, 170, 170))
    f = f.rotate(ang, expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", f.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, 110), mask=f.split()[3])
    base.alpha_composite(sh, (x + 10, y + 14)); base.alpha_composite(f, (x, y))


im = Image.new("RGBA", (W, Hh), BG + (255,)); d = ImageDraw.Draw(im)
for i in range(0, 220, 11):
    d.rectangle([850 + i, 0, 850 + i + 6, Hh], fill=(90 - i % 3 * 8, 61, 40))
flyer(im, 790, 40, 230, 300, 6, BLUE, [(.8, HI), (.6, (22, 19, 20)), (.7, (22, 19, 20))])
flyer(im, 900, 230, 230, 300, -5, HI, [(.7, BLUE), (.8, BLUE), (.5, (22, 19, 20))])
d = ImageDraw.Draw(im)
n_src = sys.argv[1] if len(sys.argv) > 1 else ""
d.text((60, 92), "COLD.FYI DEEP DIVE NO. 17", font=T("ibm-plex-mono-latin-600-normal", 20), fill=MUTED)
d.text((56, 122), "THE", font=T("bowlby-one-latin-400-normal", 110), fill=INK)
d.text((56, 242), "FLYER", font=T("bowlby-one-latin-400-normal", 110), fill=HI)
d.text((60, 412), "Gig posters and party flyers: who made them,", font=T("source-serif-4-latin-400-italic", 30), fill=INK)
d.text((60, 452), "how they were printed and where they got stapled.", font=T("source-serif-4-latin-400-italic", 30), fill=INK)
d.text((60, 530), "FLYER.COLD.FYI" + (f"  ·  {n_src} SOURCES" if n_src else ""), font=T("ibm-plex-mono-latin-600-normal", 20), fill=MUTED)
d.rectangle([0, Hh - 6, W, Hh], fill=HI)
im.convert("RGB").save(f"{OUT}/og.png", optimize=True)
ic = Image.new("RGBA", (180, 180), BG + (255,))
flyer(ic, 30, 14, 110, 140, -5, HI, [(.7, BLUE), (.5, BLUE)])
ic.convert("RGB").save(f"{OUT}/apple-touch-icon.png")
print("og ok")
