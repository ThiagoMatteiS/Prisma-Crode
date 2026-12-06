# Site PRISMA

## Estrutura

```
prisma-site/
├── index.html            → página inicial, pronta para abrir/publicar
├── privacidade.html       → Política de Privacidade, pronta para abrir/publicar
├── robots.txt             → indica aos buscadores que o site pode ser indexado
├── sitemap.xml            → mapa do site para o Google
├── build.py               → junta as partes abaixo e gera todas as páginas + robots.txt + sitemap.xml
├── css/
│   └── style.css          → todo o estilo do site
├── js/
│   └── script.js          → menu mobile, animações de rolagem, roda do processo e o cristal 3D
├── assets/
│   ├── logo.png            → logotipo completo da PRISMA (com texto)
│   ├── logo-icon.png       → só o símbolo (usado no menu, rodapé, tela de boas-vindas)
│   ├── maninho-logo.png    → logo do case real (Maninho Imóveis)
│   ├── favicon.ico / favicon-*.png → ícone do site (aba do navegador, atalho no celular)
│   └── og-image.jpg        → imagem que aparece ao compartilhar o link (WhatsApp, Instagram, etc.)
├── partials/
│   ├── header.html         → tela de boas-vindas + fundo com facetas + menu + botão do WhatsApp no topo
│   └── footer.html         → rodapé + botão flutuante do WhatsApp
└── pages/
    ├── home.html            → conteúdo da página inicial
    └── privacidade.html     → conteúdo da Política de Privacidade
```

## Como editar

1. Abra `index.html` no navegador para ver o site.
2. Para mudar **texto ou seções da home**, edite `pages/home.html`.
3. Para mudar **menu, topo ou rodapé** (aparece em todas as páginas), edite `partials/header.html` ou `partials/footer.html`.
4. Para mudar **cores, espaçamentos, fontes**, edite `css/style.css` (as cores da marca estão logo no topo, em `:root`).
5. Para mudar **comportamento** (menu mobile, roda do processo, cristal 3D), edite `js/script.js`.
6. Depois de editar qualquer arquivo dentro de `partials/`, `pages/`, `css/` ou `js/`, rode no terminal:

   ```
   python3 build.py
   ```

   Isso regenera `index.html`, `privacidade.html`, `robots.txt` e `sitemap.xml` com as mudanças. Sem esse passo, os arquivos finais não vão refletir suas edições.

## Pendências antes de publicar

Estas são as únicas coisas com valor de exemplo que precisam ser trocadas por informação real:

- **Domínio real**: abra `build.py` e troque `SITE_URL = "https://prisma.com.br"` pelo domínio definitivo. Isso corrige automaticamente o link canônico, o sitemap, o robots.txt e a imagem de compartilhamento em todas as páginas — depois rode `python3 build.py` de novo.
- **E-mail de contato real**: no mesmo `build.py`, troque `CONTACT_EMAIL = "contato@prisma.com.br"` pelo e-mail real. Ele já está espalhado pelo rodapé, pelo CTA final e pela Política de Privacidade.
- **Instagram real**: troque `instagram.com/prisma.web` pelo perfil de verdade — aparece em `partials/footer.html` e `pages/home.html`.
- **Portfólio e depoimentos**: hoje só tem o case real da Maninho Imóveis; os depoimentos em `pages/home.html` são propositalmente de exemplo (você pediu pra manter esse espaço preenchido até ter depoimentos reais).
- **Analytics (opcional)**: em `build.py`, dentro da função `head()`, tem um bloco comentado do Google Analytics (GA4). Se quiser medir visitas, crie uma conta no Google Analytics, descomente o bloco e troque `G-XXXXXXXXXX` pelo ID de medição.
- **Hospedagem**: hoje isso é só um conjunto de arquivos estáticos. Precisa subir para algum serviço de hospedagem (Vercel, Netlify, hospedagem tradicional com FTP, etc.) e apontar o domínio para lá.

## Quando criar novas páginas

Para uma nova página (ex.: portfólio completo com mais cases), crie um arquivo em `pages/` (ex. `pages/portfolio.html`) só com o conteúdo dela, e adicione uma chamada `build_page(...)` no final de `build.py`, parecida com as que já existem. O mesmo `header.html` e `footer.html` são reaproveitados automaticamente — assim o menu e o rodapé ficam sempre iguais em todas as páginas.
