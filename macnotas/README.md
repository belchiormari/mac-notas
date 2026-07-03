# mac-notas

Um bloco de notas simples, no estilo do app **Notas** do macOS, feito em
HTML/CSS/JS puro (sem dependências, sem build). Roda no navegador e pode
ser instalado como um app no Mac.

## Funcionalidades

- Criar, editar e excluir notas
- Organizar notas em pastas
- Tags e busca por texto
- Formatação rica: negrito, itálico, títulos, listas com marcadores e numeradas
- Tudo salvo localmente no navegador (`localStorage`), sem servidor
- Instalável como app (PWA), com suporte a uso offline

## Como rodar localmente

Qualquer servidor estático funciona. Por exemplo:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

## Como instalar como app no Mac

1. Abra o site no **Google Chrome** (ou outro navegador baseado em Chromium).
2. Clique no menu do navegador (⋮) e escolha **"Instalar mac-notas..."**
   (ou o ícone de instalação que aparece na barra de endereço).
3. O app abrirá em sua própria janela e ganhará um ícone no Dock, como um
   app nativo.

## Estrutura do projeto

```
index.html          shell da aplicação (sidebar, lista de notas, editor)
css/style.css        estilo visual inspirado no macOS Notes (claro/escuro)
js/storage.js         persistência em localStorage
js/app.js             estado, renderização e interações da UI
manifest.json         metadados do PWA
service-worker.js     cache offline dos assets estáticos
icons/                ícones do app
```
