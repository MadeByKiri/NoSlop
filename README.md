<p align="center">
  <img src="docs/icon.png" width="110" alt="Ícone do NoSlop">
</p>

<h1 align="center">NoSlop</h1>

<p align="center">
  <b>Chega de IA no seu feed.</b><br>
  Extensão gratuita e de código aberto que esconde conteúdo de inteligência artificial das suas redes sociais.<br>
  Quando você <b>pesquisa</b> sobre IA, aparece tudo normal.
</p>

<p align="center">
  <a href="https://github.com/MadeByKiri/NoSlop/raw/main/NoSlop.zip"><b>⬇ Baixar o NoSlop</b></a>
  &nbsp;·&nbsp;
  <a href="https://levyfernandes.carrd.co/">Criador</a>
</p>

## 💬 Antes de tudo: eu não sou dev

> Sou editor de vídeo, não programador.
>
> Cansei de abrir o YouTube, o Instagram ou qualquer outra rede e dar de cara com vídeo feito por IA, anúncio de curso de IA, canal de IA, post sobre IA... em todo lugar.
>
> Então fiz o óbvio (ou nem tanto): **usei a própria IA pra fazer a IA sumir.** O NoSlop foi todo feito no *vibe coding*: eu explicava o que queria e a IA escrevia o código.
>
> Funciona muito bem pra mim, mas pode ter bugs. Se achar algum, [me avisa por aqui](https://github.com/MadeByKiri/NoSlop/issues). 🙂
>
> — **Levy**

---

## O que ele faz

- **Esconde conteúdo de IA** do feed, dos recomendados, dos vídeos sugeridos, dos Shorts/Reels e dos assuntos do momento.
- **Esconde anúncios de IA e sobre IA** (ferramentas, cursos, "ganhe dinheiro com ChatGPT"...). Anúncios de outros assuntos continuam normais.
- **Esconde conteúdo marcado como feito com IA** pelas próprias redes ("Conteúdo alterado ou sintético", "AI info", "gerado por IA").
- **Bloqueia canais de IA com o botão direito:** clique com o botão direito em qualquer vídeo/post → **"NoSlop: esconder este canal/perfil"**. Funciona até em Shorts do feed.
- **Não mexe na pesquisa:** se você procurar algo sobre IA, os resultados aparecem.
- **Mostra quantos itens escondeu** no ícone da extensão.

Funciona em: **YouTube, Instagram, Facebook, X (Twitter), TikTok e LinkedIn**.

## Privacidade

- 100% grátis, sem conta, sem cadastro, sem anúncios.
- Não coleta nada e não manda seus dados pra lugar nenhum. Tudo roda no seu navegador.
- A única conexão que ele faz é com o próprio YouTube, pra descobrir de qual canal é um Short quando você manda bloquear.
- Código aberto: está tudo aqui no repositório pra quem quiser conferir.

## Como instalar

Funciona no **Edge, Chrome, Brave, Opera** e outros navegadores baseados em Chromium (no computador).

1. [Baixe o NoSlop.zip](https://github.com/MadeByKiri/NoSlop/raw/main/NoSlop.zip) e **extraia** numa pasta que você não vai apagar (ex.: `Documentos\NoSlop`).
2. Abra a página de extensões:
   - Edge: `edge://extensions`
   - Chrome / Brave / Opera: `chrome://extensions`
3. Ligue o **Modo de desenvolvedor** (*Developer mode*).
4. Clique em **Carregar sem pacote** (*Load unpacked*) e escolha a pasta **NoSlop** (a que tem o `manifest.json` dentro).
5. Pronto. Fixe o ícone na barra pra ver quantos itens ele escondeu.

> Não está na loja do Edge/Chrome ainda, por isso a instalação é pelo modo de desenvolvedor.

## Como usar

Clique no ícone do NoSlop pra:

- ligar/desligar o filtro;
- **Palavras a mais:** acrescentar palavras suas (uma por linha);
- **Palavras pra ignorar:** se algo que não é IA estiver sumindo, coloque aqui a palavra culpada;
- **Canais/perfis bloqueados:** ver e desbloquear canais (apague a linha e salve);
- mostrar tudo também em perfis e canais que você abrir (opcional).

Dica: palavras com `=` na frente só contam escritas exatamente assim, em maiúsculas. Ex.: `=IA` pega "IA", mas não pega "eu ia".

## Limitações

- O NoSlop lê **texto** (título, descrição, nome do canal, etiquetas). Ele não "olha" a imagem. Vídeo feito com IA que não fala de IA, não tem etiqueta e é de um canal que você ainda não bloqueou pode passar. Pra esses, use o botão direito.
- As redes mudam o código das páginas de vez em quando. Se algo parar de funcionar, abra uma [issue](https://github.com/MadeByKiri/NoSlop/issues).
- Só no navegador do computador (não nos apps de celular).

## Licença

[MIT](LICENSE): pode usar, copiar e modificar à vontade.

---

Feito por **Levy Fernandes**, editor de vídeo. Portfólio: https://levyfernandes.carrd.co/
