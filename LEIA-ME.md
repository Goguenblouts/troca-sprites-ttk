# Troca de Sprites - TTK

**Já está tudo no ar.** Configurei o backend e publiquei o site pra você:

- Site (manda esse link no chat da live): https://goguenblouts.github.io/troca-sprites-ttk/
- Painel admin (senha: `ttk-sprites-2026`): https://goguenblouts.github.io/troca-sprites-ttk/admin.html
- Planilha com os pedidos: sua Google Sheet "Pedidos TTK", aba "Pedidos"
- Repositório no GitHub: https://github.com/Goguenblouts/troca-sprites-ttk

O resto deste arquivo é a documentação de como tudo funciona, caso você queira mexer em algo depois (trocar a senha, adicionar sprites, editar o backend etc).

Arquivos:
- `index.html` — página que os inscritos preenchem
- `admin.html` — painel onde você vê os pedidos
- `style.css`, `app.js`, `admin.js`, `config.js` — código do site
- `sprites.json` — lista dos 18 sprites (edite aqui se quiser adicionar/remover)
- `Code.gs` — backend, vai dentro do Google Sheets

Faltam 2 passos de configuração (10 minutos, só uma vez): criar a planilha e publicar o site.

## Passo 1 — Criar a planilha que vai receber os pedidos

1. Acesse [sheets.google.com](https://sheets.google.com) e crie uma planilha nova (pode chamar "Pedidos TTK").
2. No menu, vá em **Extensões > Apps Script**.
3. Apague o código de exemplo que aparece e cole todo o conteúdo do arquivo `Code.gs` (está aqui na pasta).
4. Clique no ícone de salvar (💾).
5. Clique em **Implantar > Nova implantação**.
6. No ícone de engrenagem, escolha o tipo **App da Web**.
7. Configure:
   - **Executar como:** Eu (seu e-mail)
   - **Quem pode acessar:** Qualquer pessoa
8. Clique em **Implantar**. O Google vai pedir autorização — aceite (é o seu próprio script acessando sua própria planilha).
9. Copie a **URL do app da Web** que aparece (termina em `/exec`).

## Passo 2 — Colar a URL no site

1. Abra o arquivo `config.js`.
2. Troque `"COLE_AQUI_A_URL_DO_SEU_APPS_SCRIPT"` pela URL que você copiou.
3. Aproveite e troque também a senha do admin (`ADMIN_PASSWORD`) — é ela que protege o `/admin`.

```js
const CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycb.../exec",
  ADMIN_PASSWORD: "minha-senha-nova",
  CANAL_NOME: "TTK"
};
```

## Passo 3 — Colocar o site no ar (link público pro chat)

Você precisa de um link público (não adianta abrir o `index.html` só no seu PC, porque os inscritos não vão conseguir preencher). Forma mais rápida e gratuita:

**Opção A — Netlify Drop (mais fácil, sem criar conta)**
1. Acesse [app.netlify.com/drop](https://app.netlify.com/drop)
2. Arraste a pasta inteira do site (todos os arquivos juntos) pra dentro da página
3. Em segundos você recebe um link tipo `https://nome-aleatorio.netlify.app`
4. Esse é o link que você manda no chat da live

**Opção B — GitHub Pages (link fixo, permanente)**
1. Crie um repositório no GitHub e suba todos os arquivos
2. Em **Settings > Pages**, ative o GitHub Pages na branch principal
3. Seu link fica tipo `https://seu-usuario.github.io/nome-do-repo`

Qualquer uma das duas funciona. A Netlify Drop é mais rápida pra testar hoje mesmo; o GitHub Pages é melhor se quiser um link fixo pra sempre.

## Como usar no dia a dia

- Manda o link do `index.html` (a raiz do site) no chat da live.
- Cada inscrito preenche nick + sprites e clica em Enviar.
- Você acessa `seu-link.com/admin.html`, entra com a senha, e vê todos os pedidos.
- No admin dá pra: pesquisar por nick, filtrar por sprite, marcar como concluído e excluir.
- Os dados ficam guardados direto na sua planilha do Google — dá pra abrir ela também a qualquer momento.

## Sobre as imagens dos sprites

O `sprites.json` está usando os links de imagem direto do fortnite.gg pra já vir funcionando sem trabalho nenhum. Isso tem um risco: se o fortnite.gg mudar o link ou tirar do ar, as imagens somem do seu site.

Se quiser deixar 100% independente:
1. Baixe as imagens que quiser usar
2. Coloque numa pasta `img/` dentro do site
3. No `sprites.json`, troque o campo `"image"` de cada sprite pelo caminho local, tipo `"img/fire.png"`

## Editar a lista de sprites

Abra `sprites.json` — é só uma lista. Pra adicionar um novo, copie um bloco existente e mude `id`, `name`, `rarity` (`rare`, `epic`, `legendary` ou `mythic`) e `image`. Pra remover, apague o bloco. Não precisa mexer em mais nada.
