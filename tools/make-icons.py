"""Genera le icone di Scala 40 (PNG) e il favicon.

Uso:  python tools/make-icons.py
Richiede Pillow. I font sono quelli di Windows (Georgia e Segoe UI Symbol).

Palette: inchiostro, carta, burro, arancio, salvia e malva.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

INCHIOSTRO = (8, 9, 8)
INCHIOSTRO_LUCE = (26, 38, 32)
CARTA = (251, 250, 244)
BURRO = (242, 230, 160)
ARANCIO = (253, 186, 92)
SALVIA = (167, 200, 181)
MALVA = (143, 110, 118)

FONT_SERIF = "C:/Windows/Fonts/georgiab.ttf"
FONT_SANS = "C:/Windows/Fonts/segoeuib.ttf"
FONT_SIMBOLI = "C:/Windows/Fonts/seguisym.ttf"

SCALA = 4
BASE = Path(__file__).resolve().parent.parent
USCITA = BASE / "icons"


def sfondo(lato: int) -> Image.Image:
    """Inchiostro pieno con due aloni appena percettibili."""
    img = Image.new("RGB", (lato, lato), INCHIOSTRO)

    alone = Image.new("L", (lato, lato), 0)
    d = ImageDraw.Draw(alone)
    d.ellipse(
        [-lato * 0.35, -lato * 0.45, lato * 0.75, lato * 0.55],
        fill=90,
    )
    alone = alone.filter(ImageFilter.GaussianBlur(lato * 0.13))
    img = Image.composite(Image.new("RGB", (lato, lato), INCHIOSTRO_LUCE), img, alone)

    caldo = Image.new("L", (lato, lato), 0)
    d = ImageDraw.Draw(caldo)
    d.ellipse(
        [lato * 0.35, lato * 0.6, lato * 1.3, lato * 1.3],
        fill=45,
    )
    caldo = caldo.filter(ImageFilter.GaussianBlur(lato * 0.12))
    img = Image.composite(Image.new("RGB", (lato, lato), (46, 34, 18)), img, caldo)

    return img


def scrivi_spaziato(d, centro_x, y, testo, font, riempimento, spaziatura):
    """Testo con lettere distanziate, centrato a mano."""
    larghezze = [d.textlength(c, font=font) for c in testo]
    totale = sum(larghezze) + spaziatura * (len(testo) - 1)
    x = centro_x - totale / 2
    for carattere, larghezza in zip(testo, larghezze):
        d.text((x, y), carattere, font=font, fill=riempimento, anchor="lm")
        x += larghezza + spaziatura


def disegna(lato: int, angoli: bool) -> Image.Image:
    grande = lato * SCALA
    img = sfondo(grande)

    if angoli:
        maschera = Image.new("L", (grande, grande), 0)
        ImageDraw.Draw(maschera).rounded_rectangle(
            [0, 0, grande - 1, grande - 1],
            radius=int(grande * 0.22),
            fill=255,
        )
    else:
        maschera = Image.new("L", (grande, grande), 255)

    d = ImageDraw.Draw(img)
    centro = grande / 2

    # Cornice sottile.
    cornice = grande * (0.058 if angoli else 0.085)
    d.rounded_rectangle(
        [cornice, cornice, grande - cornice, grande - cornice],
        radius=int(grande * 0.17),
        outline=ARANCIO,
        width=max(2, int(grande * 0.005)),
    )

    # Un seme per angolo.
    font_semi = ImageFont.truetype(FONT_SIMBOLI, int(grande * 0.075))
    margine = grande * 0.135
    semi = [
        ("\u2665", MALVA, (margine, grande * 0.175), "lm"),
        ("\u2660", CARTA, (grande - margine, grande * 0.175), "rm"),
        ("\u2663", SALVIA, (margine, grande * 0.835), "lm"),
        ("\u2666", ARANCIO, (grande - margine, grande * 0.835), "rm"),
    ]
    for seme, colore, posizione, ancora in semi:
        d.text(posizione, seme, font=font_semi, fill=colore, anchor=ancora)

    # "SCALA" sopra, in arancio.
    font_scala = ImageFont.truetype(FONT_SANS, int(grande * 0.066))
    scrivi_spaziato(
        d, centro, grande * 0.355, "SCALA",
        font_scala, ARANCIO, grande * 0.022,
    )

    # Il "40", grande e burro.
    font_40 = ImageFont.truetype(FONT_SERIF, int(grande * 0.33))
    d.text((centro, grande * 0.575), "40", font=font_40, fill=BURRO, anchor="mm")

    img = img.convert("RGBA")
    img.putalpha(maschera)
    return img.resize((lato, lato), Image.LANCZOS)


def salva(nome: str, lato: int, angoli: bool) -> None:
    percorso = USCITA / nome
    disegna(lato, angoli).save(percorso, "PNG", optimize=True)
    print(f"scritto {percorso.relative_to(BASE)}  {lato}x{lato}")


def main() -> None:
    USCITA.mkdir(exist_ok=True)
    salva("icon-192.png", 192, angoli=True)
    salva("icon-512.png", 512, angoli=True)
    salva("icon-maskable-512.png", 512, angoli=False)
    salva("apple-touch-icon.png", 180, angoli=False)


if __name__ == "__main__":
    main()
