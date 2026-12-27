"""Build the downloadable two-page CV directly from the published HTML."""
from io import BytesIO
from os import environ
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.sax.saxutils import escape, quoteattr

from lxml import html
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
site = html.parse(str(ROOT / "index.html")).find(".//link[@rel='canonical']").get("href")
cv = html.parse(str(ROOT / "cv.html"))
output = ROOT / cv.xpath("//a[@download]/@href")[0]
main = cv.find(".//main")
name = main.findtext("header/h1")
width, height = A4
margin = 43
fonts = Path(environ.get("CV_FONT_DIR", "/usr/share/fonts/truetype/liberation"))
for weight in ("Regular", "Bold"):
    pdfmetrics.registerFont(TTFont(weight, str(fonts / f"LiberationSans-{weight}.ttf")))
pdfmetrics.registerFontFamily("Regular", normal="Regular", bold="Bold")
accent = "#155C51"
ink = "#14212A"
muted = "#485763"


def inline(node):
    """Retain emphasis and convert every anchor to a public destination."""
    text = escape(node.text or "")
    for child in node:
        body = inline(child)
        if child.tag == "strong":
            body = f"<b>{body}</b>"
        elif child.tag == "a":
            url = urljoin(site, child.get("href"))
            if urlsplit(url).scheme not in ("https", "mailto"):
                raise ValueError(f"Invalid link in CV: {url}")
            body = f'<link href={quoteattr(url)} color="{accent}"><u>{body}</u></link>'
        else:
            raise ValueError(f"Unsupported inline element: {child.tag}")
        text += body + escape(child.tail or "")
    return text.replace(" → ", " to ")


def render(doc, node, y):
    if "data-pdf-break" in node.attrib:
        finish_page(doc)
        y = height - margin
    if node.tag in ("article", "header", "section", "ul", "main"):
        for child in node:
            y = render(doc, child, y)
        return y
    bold = node.tag in ("h1", "h2", "h3")
    kind = node.get("class", node.tag)
    size, leading, before, after, color = {
        "h1": (25, 29, 0, 4, ink),
        "lead": (13, 16, 0, 4, accent),
        "h2": (11, 14, 11, 8, accent),
        "h3": (12.1, 15, 11, 3, ink),
        "meta": (9.9, 12.5, 0, 5, muted),
        "context-links": (10.1, 13.5, 1, 5, muted),
        "li": (11.1, 14.9, 0, 4, ink),
        "p": (11.1, 14.9, 0, 5, ink),
    }[kind]
    bullet = node.tag == "li"
    text = inline(node)
    if kind == "h2":
        text = text.upper()
    style = ParagraphStyle(kind, fontName="Bold" if bold else "Regular",
                           fontSize=size, leading=leading, textColor=HexColor(color),
                           leftIndent=15 if bullet else 0, bulletIndent=3, bulletFontName="Regular", bulletFontSize=10)
    block = Paragraph(text, style, bulletText="•" if bullet else None)
    _, h = block.wrap(width - 2 * margin, height)
    y -= before + h
    if y < 52:
        raise ValueError(f"Page {doc.getPageNumber()} overflow at {text[:38]}")
    block.drawOn(doc, margin, y)
    if kind == "h2":
        doc.setStrokeColor(HexColor(accent))
        doc.line(margin, y - 2, width - margin, y - 2)
    return y - after


def finish_page(doc):
    doc.setStrokeColor(HexColor("#BCC9CB"))
    doc.line(margin, 42, width - margin, 42)
    doc.setFont("Regular", 9)
    doc.setFillColor(HexColor(muted))
    doc.drawString(margin, 26, name)
    doc.drawRightString(width - margin, 26, f"{doc.getPageNumber()} / 2")
    doc.showPage()


def build():
    buf = BytesIO()
    doc = Canvas(buf, pagesize=A4, invariant=True, pageCompression=1)
    doc.setTitle(cv.findtext(".//title"))
    doc.setAuthor(name)
    doc.setSubject(cv.find(".//meta[@name='description']").get("content"))
    render(doc, main, height - margin)
    if doc.getPageNumber() != 2:
        raise ValueError("Check the page break in cv.html")
    finish_page(doc)
    doc.save()
    output.write_bytes(buf.getvalue())


if __name__ == "__main__":
    build()
