#!/usr/bin/env python3
"""Genera el sitio de ProTech a partir de src/.

Salidas:
  wordpress/<pagina>.html  bloque listo para pegar en un bloque "HTML personalizado" de WordPress
  wordpress/_cabecera.html y _pie.html  (se usan como patrones sincronizados)
  vista-previa.html        todas las páginas en un solo archivo para revisar (navegación por #)

Uso: python3 build.py [--img-base /wp-content/uploads/protech/]
"""
import base64, json, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
IMG_BASE = "/wp-content/uploads/protech/"
if "--img-base" in sys.argv:
    IMG_BASE = sys.argv[sys.argv.index("--img-base") + 1]

WA_ICON = ('<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3Z"/></svg>')

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">\n')

# ---------- precios (una sola fuente para todas las páginas) ----------
PLANS = {
    "zwcad": [
        ("ZWCAD Standard", 17980, "Dibujo 2D y visualización de modelos 3D en DWG.",
         ["Herramientas completas de dibujo 2D", "Visualización de modelos 3D*", "Extensión LISP"], False),
        ("ZWCAD Professional", 23980, "CAD 2D/3D completo con modelado.",
         ["Todo lo de Standard", "Modelado 3D", "Importa modelos RVT, IFC y STEP*", "Herramientas de IA para selección, edición y cuantificación", "Nube de puntos y GIS", "Vectorización de imágenes", "APIs completas (VBA, ZRX, .NET)"], True),
        ("ZWCAD MFG (Mecánico)", 27980, "Professional con módulo mecánico.",
         ["Todo lo de Professional", "Biblioteca de piezas estándar", "Compatible con AutoCAD® Mechanical", "Generación de BOM",
          "Cotas, anotaciones y cálculo mecánico"], False),
    ],
    "zw3d": [
        ("ZW3D Lite", 45000, "Modelado básico de sólidos.", ["Modelado de sólidos", "Ensambles", "Planos 2D", "1 año de mantenimiento incluido"], False),
        ("ZW3D Standard", 75000, "Sólidos y superficies para producto real.",
         ["Modelado de superficies", "Ensambles y biblioteca de piezas", "Lámina (chapa metálica)", "Ingeniería inversa",
          "Soldadura y estructuras", "Análisis estático de piezas", "1 año de mantenimiento incluido"], True),
        ("ZW3D Professional", 112500, "Standard más moldes y electrodos.",
         ["Todo lo de Standard", "Diseño de moldes", "Electrodos", "Análisis estático de piezas", "1 año de mantenimiento incluido"], False),
        ("ZW3D Advanced", 125000, "Standard más tuberías, arneses y ECAD.",
         ["Todo lo de Standard", "Tuberías (Piping)", "Arneses (Harness)", "ECAD / MCAD", "Colaboración",
          "Análisis estático de pieza y ensamble", "1 año de mantenimiento incluido"], False),
        ("ZW3D Ultimate", 180000, "La suite completa de diseño a fabricación.",
         ["Todo lo de Standard", "Moldes y electrodos", "CAM 2X y 3X", "Análisis estático de pieza y ensamble", "1 año de mantenimiento incluido"], False),
        ("ZW3D Add-on Structural (STD)", 50000, "Complemento de simulación estructural.",
         ["Se agrega a tu licencia de ZW3D", "1 año de mantenimiento incluido"], False),
        ("ZW3D Add-on Structural (PRO)", 125000, "Complemento de simulación estructural, nivel PRO.",
         ["Se agrega a tu licencia de ZW3D", "1 año de mantenimiento incluido"], False),
    ],
    "cam": [
        ("ZW3D CAM-2X", 62500, "Maquinado 2 ejes.", ["Fresado 2X", "Torneado 2X", "Edición de trayectorias", "1 año de mantenimiento incluido"], False),
        ("ZW3D CAM-3X", 112500, "Maquinado 2 y 3 ejes.", ["Fresado 2X", "Torneado 2X", "Fresado 3X (Quick Mill)", "Edición de trayectorias", "1 año de mantenimiento incluido"], False),
        ("ZW3D Add-on 4-5X", 125000, "Complemento para maquinado de 4 y 5 ejes.",
         ["Maquinado de 4 y 5 ejes", "Se agrega a tu licencia de ZW3D con CAM", "1 año de mantenimiento incluido"], False),
    ],
}


# Precio de licencia de red (flotante). None = se cotiza aparte. Fuente: sitio anterior.
NETWORK = {"ZWCAD Standard": 18980, "ZWCAD Professional": 24980, "ZWCAD MFG (Mecánico)": 28980}

PRODUCTS = [  # orden y textos del cotizador
    ("zwcad", "ZWCAD", "CAD 2D/3D compatible con DWG", "logo-zwcad.webp"),
    ("zw3d", "ZW3D CAD", "CAD/CAE 3D todo en uno", "logo-zw3d.webp"),
    ("cam", "ZW3D CAM", "Maquinado de 2 a 5 ejes", "logo-zw3d.webp"),
]


def cotizador_html(img_of, start=None):
    data = []
    only3d = start in ("zw3d", "cam")
    for key, label, sub, logo in PRODUCTS:
        if only3d and key == "zwcad":
            continue
        data.append({"id": key, "label": label, "sub": sub, "logo": img_of(logo), "plans": [
            {"name": n, "price": p, "net": NETWORK.get(n), "desc": d, "feats": f, "hot": h}
            for n, p, d, f, h in PLANS[key]]})
    js = json.dumps(data, ensure_ascii=False).replace("'", "&#39;")
    st = f' data-start="{start}"' if start else ""
    if only3d:
        st += " data-iva"
    return (f"<div class=\"cz\"{st} data-cz='{js}'><noscript><p>Activa JavaScript para usar el cotizador, "
            "o consulta la lista de precios más abajo.</p></noscript></div>")


def z3cards_html():
    """Tarjetas de precio de ZW3D con el estilo de las de ZWCAD."""
    MANT = "1 año de mantenimiento incluido"

    def card(name, price, desc, feats, hot, addon=False):
        short = name.replace("ZW3D ", "")
        lis = "".join(f"<li>{f}</li>" for f in feats if f != MANT)
        msg = f"Hola ProTech, quiero una cotización de {name} (${price:,} MXN + IVA)."
        cls = "z3p" + (" hot" if hot else "") + (" add" if addon else "")
        badge = '<span class="z3p-badge">Recomendado</span>' if hot else ""
        tag = '<span class="z3p-tag">Complemento</span>' if addon else ""
        btn = "btn-p" if hot else "btn-o"
        return (f'<article class="{cls}">{badge}{tag}<h3>{name}</h3><p class="z3p-d">{desc}</p>'
                f'<div class="z3p-pr"><b>${price:,}</b><small>MXN + IVA</small></div>'
                f'<p class="z3p-ym">✓ {MANT}</p>'
                f'<details class="z3p-inc"><summary>Qué incluye</summary><ul>{lis}</ul></details>'
                f'<a class="btn {btn} wa" data-msg="{msg}" href="#">Cotizar {short}</a></article>')

    cad = [x for x in PLANS["zw3d"] if "Add-on" not in x[0]]
    cad_add = [x for x in PLANS["zw3d"] if "Add-on" in x[0]]
    cam = [x for x in PLANS["cam"] if "Add-on" not in x[0]]
    cam_add = [x for x in PLANS["cam"] if "Add-on" in x[0]]
    tabs = ('<div class="z3p-tabs" role="tablist" aria-label="Tipo de software">'
            '<button type="button" role="tab" aria-selected="true" class="on" data-z3p="cad">Diseño 3D (CAD)</button>'
            '<button type="button" role="tab" aria-selected="false" data-z3p="cam">Maquinado (CAM)</button></div>')
    cadp = (f'<div class="z3p-panel" data-z3p-panel="cad"><div class="z3p-grid z3p-5">{"".join(card(*x) for x in cad)}</div>'
            f'<h4 class="z3p-sub">Complementos de simulación</h4><div class="z3p-grid z3p-2">{"".join(card(*x, addon=True) for x in cad_add)}</div></div>')
    camp = (f'<div class="z3p-panel" data-z3p-panel="cam"><div class="z3p-grid z3p-3">'
            f'{"".join(card(*x) for x in cam)}{"".join(card(*x, addon=True) for x in cam_add)}</div></div>')
    return f'<div class="z3p-wrap" data-z3p-wrap>{tabs}{cadp}{camp}</div>'


def plans_html(key, limit=None):
    items = PLANS[key][:limit] if limit else PLANS[key]
    out = []
    for name, price, desc, feats, hot in items:
        msg = f"Hola ProTech, quiero {name} (${price:,} MXN)."
        cls = "plan hot" if hot else "plan"
        badge = '<span class="badge">Recomendado</span>' if hot else ""
        btn = "btn-p"
        lis = "".join(f"<li>{f}</li>" for f in feats)
        net = f'<div class="net">Licencia de red: <b>${NETWORK[name]:,}</b></div>' if NETWORK.get(name) else ""
        out.append(
            f'<div class="{cls}">{badge}<h3>{name}</h3><div class="pr">${price:,} <small>MXN · perpetua</small></div>{net}'
            f'<p>{desc}</p><ul>{lis}</ul><a class="btn {btn} wa" data-msg="{msg}" href="#">Cotizar este plan</a>'
            f'<a class="trial wa" data-msg="Hola ProTech, quiero la prueba gratis de 30 días de {name}." href="#">o pruébalo gratis 30 días</a></div>')
    n = len(items)
    grid = {2: "plans two", 3: "plans", 4: "plans four"}.get(n, "plans")
    return f'<div class="{grid}">' + "".join(out) + "</div>"


def plans_lic_html(key):
    """Planes con selector Standalone / Red (solo productos con precio de red)."""
    items = PLANS[key]
    cards = []
    for name, price, desc, feats, hot in items:
        net = NETWORK.get(name)
        cls = "plan hot" if hot else "plan"
        badge = '<span class="badge">Recomendado</span>' if hot else ""
        lis = "".join(f"<li>{f}</li>" for f in feats)
        cards.append(
            f'<div class="{cls}" data-name="{name}" data-sa="{price}" data-net="{net or ""}">{badge}<h3>{name}</h3>'
            f'<div class="pr"><span class="lic-amt">${price:,}</span> <small>MXN + IVA</small></div>'
            f'<div class="lic-type">Licencia perpetua <b class="lic-lbl">Standalone</b></div>'
            f'<p>{desc}</p><ul>{lis}</ul>'
            f'<a class="btn btn-p wa lic-go" data-msg="Hola ProTech, quiero {name} con licencia Standalone (${price:,} MXN + IVA)." href="#">Cotizar este plan</a>'
            f'<a class="trial wa" data-msg="Hola ProTech, quiero la prueba gratis de 30 días de {name}." href="#">o pruébalo gratis 30 días</a></div>')
    sw = ('<div class="lic-sw lic-opts" role="radiogroup" aria-label="Tipo de licencia">'
          '<button type="button" class="on" data-lic="sa" role="radio" aria-checked="true"><span class="lo-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></span><span class="lo-t"><b>Individual</b><small>Una licencia por computadora.</small></span><span class="lo-r"></span></button>'
          '<button type="button" data-lic="net" role="radio" aria-checked="false"><span class="lo-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/></svg></span><span class="lo-t"><b>Red (flotante)</b><small>Varios equipos, licencias compartidas.</small></span><span class="lo-r"></span></button>'
          '</div>')
    info = ''
    n = len(items)
    grid = {2: "plans two", 3: "plans", 4: "plans four"}.get(n, "plans")
    note = ('<p class="lic-note">* ZWCAD Standard permite visualizar modelos 3D solo en formato DWG. La importación de modelos RVT, IFC y STEP está disponible a partir de ZWCAD Professional.</p>' if key == "zwcad" else "")
    return f'<div class="lic" data-lic-wrap>{sw}{info}<div class="{grid}">' + "".join(cards) + "</div>" + note + "</div>"


def ahorro_html(key):
    import json as _j
    data = [{"name": n, "sa": p, "net": NETWORK.get(n) or p} for n, p, d, f, h in PLANS[key]]
    js = _j.dumps(data, ensure_ascii=False).replace("'", "&#39;")
    return f"<div class=\"sv\" data-sv='{js}'></div>"


def terms_html():
    rows = [l.split("\t", 1) for l in (SRC / "terminos.txt").read_text(encoding="utf-8").splitlines()]
    out = []
    for tag, text in rows:
        if tag == "li":
            continue
        text = text.replace("PROECH", "PROTECH")
        if tag == "h2":
            out.append(f"<h2>{text.capitalize()}</h2>")
        else:
            for part in re.split(r"(?=\([a-z]\) )", text):
                if part.strip():
                    out.append(f"<p>{part.strip()}</p>")
    return "\n".join(out)


# ---------- páginas ----------
def load_pages():
    pages = []
    for f in sorted((SRC / "pages").glob("*.html")):
        if f.name.startswith("_"):
            continue
        raw = f.read_text(encoding="utf-8")
        m = re.match(r"<!--(\{.*?\})-->\n", raw, re.S)
        meta = json.loads(m.group(1))
        meta["body"] = raw[m.end():]
        pages.append(meta)
    pages.sort(key=lambda p: p.get("order", 99))
    return pages


def lead_html(origen, url_of):
    # vista previa: sin servidor, el formulario corre en modo demostración (action vacío)
    endpoint = "" if url_of("inicio").startswith("#") else "/cotizacion.php"
    return (SRC / "lead.html").read_text(encoding="utf-8").replace("%ENDPOINT%", endpoint).replace("%ORIGEN%", origen)


def render(text, url_of, img_of):
    text = re.sub(r"\{\{lead:([^}]+)\}\}", lambda m: lead_html(m.group(1), url_of), text)
    text = text.replace("{{lead-endpoint}}", "" if url_of("inicio").startswith("#") else "/cotizacion.php")
    text = text.replace("{{soporte-endpoint}}", "" if url_of("inicio").startswith("#") else "/soporte.php")
    text = text.replace("{{wa-icon}}", WA_ICON)
    text = re.sub(r"\{\{ahorro:(\w+)\}\}", lambda m: ahorro_html(m.group(1)), text)
    text = re.sub(r"\{\{plans-lic:(\w+)\}\}", lambda m: plans_lic_html(m.group(1)), text)
    text = re.sub(r"\{\{plans:(\w+)(?::(\d+))?\}\}", lambda m: plans_html(m.group(1), int(m.group(2)) if m.group(2) else None), text)
    text = text.replace("{{terminos}}", terms_html())
    text = text.replace("{{z3cards}}", z3cards_html())
    text = re.sub(r"\{\{cotizador(?::(\w+))?\}\}", lambda m: cotizador_html(img_of, m.group(1)), text)
    text = re.sub(r"\{\{u:([\w-]+)\}\}", lambda m: url_of(m.group(1)), text)
    text = re.sub(r"\{\{img:([\w.-]+)\}\}", lambda m: img_of(m.group(1)), text)
    return text


def main():
    pages = load_pages()
    by_id = {p["id"]: p for p in pages}
    css = (SRC / "base.css").read_text(encoding="utf-8") + (SRC / "cotizador.css").read_text(encoding="utf-8") + (SRC / "zw3d.css").read_text(encoding="utf-8") + (SRC / "about.css").read_text(encoding="utf-8") + (SRC / "zwcad-promo.css").read_text(encoding="utf-8") + (SRC / "partners.css").read_text(encoding="utf-8")
    js = (SRC / "site.js").read_text(encoding="utf-8")
    marker = "  // single-file preview: hash router"
    js = js.replace(marker, (SRC / "cotizador.js").read_text(encoding="utf-8") + (SRC / "ahorro.js").read_text(encoding="utf-8") + marker, 1)
    header = (SRC / "header.html").read_text(encoding="utf-8")
    footer = (SRC / "footer.html").read_text(encoding="utf-8")

    def check(pid):
        if pid not in by_id:
            sys.exit(f"Enlace a página inexistente: {pid}")

    # WordPress blocks
    def wp_url(pid):
        check(pid)
        return by_id[pid]["path"]

    def wp_img(name):
        return IMG_BASE + name

    out = ROOT / "wordpress"
    out.mkdir(exist_ok=True)
    for old in out.glob("*.html"):
        old.unlink()
    (out / "_cabecera.html").write_text(
        FONTS + f'<style>{render(css, wp_url, wp_img)}</style>\n<div class="pt">' + render(header, wp_url, wp_img) + "</div>", encoding="utf-8")
    (out / "_pie.html").write_text(
        '<div class="pt">' + render(footer, wp_url, wp_img) + f"</div>\n<script>{js}</script>", encoding="utf-8")
    for p in pages:
        (out / f'{p["id"]}.html').write_text('<div class="pt">' + render(p["body"], wp_url, wp_img) + "</div>", encoding="utf-8")
    index = ["| Página | URL | Título SEO | Descripción SEO |", "|---|---|---|---|"]
    index += [f'| {p["menu"]} | `{p["path"]}` | {p["title"]} | {p["desc"]} |' for p in pages]
    (out / "PAGINAS.md").write_text("# Páginas del sitio\n\n" + "\n".join(index) + "\n", encoding="utf-8")

    # Single-file preview (artifact page: no doctype/html/head/body)
    def pv_url(pid):
        check(pid)
        return "#" + pid

    cache = {}

    def pv_img(name):
        if name.endswith(".mp4"):
            return "img/" + name  # se publica como archivo aparte
        if name not in cache:
            mime = "image/svg+xml" if name.endswith(".svg") else ("video/mp4" if name.endswith(".mp4") else ("image/png" if name.endswith(".png") else "image/webp"))
            cache[name] = f"data:{mime};base64," + base64.b64encode((ROOT / "img" / name).read_bytes()).decode()
        return cache[name]

    sections = "\n".join(
        f'<div data-page="{p["id"]}" data-title="{p["title"]}"' + ("" if p["id"] == "inicio" else " hidden") + ">"
        + render(p["body"], pv_url, pv_img) + "</div>" for p in pages)
    preview = (
        '<title>Sitio ProTech México</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
        '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
        '<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">\n'
        f"<style>:root{{color-scheme:light}}body{{background:#fff;color:#33415c}}body::before{{content:\"\";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:70;background:#fff}}{render(css, pv_url, pv_img)}</style>\n"
        '<div class="pt">' + render(header, pv_url, pv_img) + "<main>" + sections + "</main>"
        + render(footer, pv_url, pv_img) + f"</div>\n<script>{js}</script>\n")
    preview = re.sub(r'href="#[\w-]+#([\w-]+)"', r'href="#\1"', preview)
    (ROOT / "vista-previa.html").write_text(preview, encoding="utf-8")
    print(f"{len(pages)} páginas generadas; vista previa {len(preview)//1024} KB")


if __name__ == "__main__":
    main()
