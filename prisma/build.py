#!/usr/bin/env python3
"""
Build script do site da PRISMA.

Junta as partes separadas (partials/header.html + pages/*.html +
partials/footer.html + css/style.css + js/script.js) em páginas HTML
prontas para publicar (index.html, privacidade.html).

Uso:
    python3 build.py

Sempre que editar algo em partials/, pages/ ou css/js, rode este
comando de novo para atualizar as páginas finais.

IMPORTANTE: troque SITE_URL e CONTACT_EMAIL abaixo pelos valores reais
antes de publicar (domínio definitivo e e-mail de contato).
"""
import pathlib

ROOT = pathlib.Path(__file__).parent

# ---- troque estes valores pelos reais antes de publicar ----
SITE_URL = "https://prisma.com.br"
CONTACT_EMAIL = "prismacode039@gmail.com"
# --------------------------------------------------------------

header = (ROOT / "partials" / "header.html").read_text(encoding="utf-8").strip()
footer = (ROOT / "partials" / "footer.html").read_text(encoding="utf-8").strip()


def head(title, description, path=""):
    canonical = SITE_URL.rstrip("/") + "/" + path
    og_image = SITE_URL.rstrip("/") + "/assets/og-image.jpg"
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#070B12">

<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/favicon-180.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png">

<meta property="og:type" content="website">
<meta property="og:site_name" content="PRISMA Code">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="{canonical}">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{og_image}">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">

<!-- Google Analytics (GA4): descomente e troque G-XXXXXXXXXX pelo ID real
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
-->
</head>
<body>
"""


def build_page(name, page_file, title, description):
    content = (ROOT / "pages" / page_file).read_text(encoding="utf-8").strip()
    html = (
        head(title, description, "" if name == "index" else name + ".html")
        + header
        + "\n\n<main id=\"home\">\n"
        + content
        + "\n</main>\n\n"
        + footer
        + "\n\n<script src=\"https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js\"></script>\n"
        + "<script src=\"js/script.js\"></script>\n</body>\n</html>\n"
    )
    html = html.replace("{{CONTACT_EMAIL}}", CONTACT_EMAIL)
    out = ROOT / f"{name}.html"
    out.write_text(html, encoding="utf-8")
    print(f"OK — {out} gerado ({len(html)} caracteres).")


build_page(
    "index", "home.html",
    "PRISMA Code — Inovação que transforma",
    "PRISMA Code cria sites que revelam o valor real do seu negócio e transformam visita em cliente."
)
build_page(
    "privacidade", "privacidade.html",
    "Política de Privacidade — PRISMA Code",
    "Como a PRISMA Code coleta, usa e protege os dados de quem visita o site e entra em contato."
)

# ---- robots.txt e sitemap.xml ----
(ROOT / "robots.txt").write_text(
    f"User-agent: *\nAllow: /\nSitemap: {SITE_URL.rstrip('/')}/sitemap.xml\n",
    encoding="utf-8"
)
(ROOT / "sitemap.xml").write_text(
    f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>{SITE_URL.rstrip('/')}/</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>
  <url><loc>{SITE_URL.rstrip('/')}/privacidade.html</loc><changefreq>yearly</changefreq><priority>0.3</priority></url>
</urlset>
""",
    encoding="utf-8"
)
print("OK — robots.txt e sitemap.xml gerados.")
