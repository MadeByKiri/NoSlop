// NoSlop: esconde conteúdo sobre IA fora das páginas de pesquisa.
(() => {
  const OCULTO = 'data-afi-oculto';

  const reservadosIG = ['explore', 'reels', 'direct', 'accounts', 'stories', 'p', 'reel', 'tv', 'about', 'legal'];
  const reservadosFB = ['watch', 'reel', 'reels', 'groups', 'marketplace', 'gaming', 'friends', 'home.php',
    'notifications', 'messages', 'bookmarks', 'saved', 'events', 'pages'];
  const reservadosX = ['home', 'explore', 'notifications', 'messages', 'i', 'search', 'settings', 'compose',
    'jobs', 'communities', 'premium'];

  const SITES = [
    {
      hosts: ['youtube.com'],
      busca: p => p.startsWith('/results'),
      perfil: p => /^\/(@|channel\/|c\/|user\/)/.test(p),
      itens: [
        'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-compact-video-renderer', 'ytd-grid-video-renderer',
        'ytd-reel-item-renderer', 'ytd-reel-video-renderer', 'yt-lockup-view-model',
        'ytm-shorts-lockup-view-model', 'ytm-shorts-lockup-view-model-v2',
        'ytd-compact-radio-renderer', 'ytd-compact-playlist-renderer',
        'ytd-ad-slot-renderer', 'ytd-in-feed-ad-layout-renderer', 'ytd-promoted-sparkles-web-renderer',
        'ytd-compact-promoted-video-renderer', 'ytd-display-ad-renderer', 'ytd-banner-promo-renderer',
        'ytd-statement-banner-renderer', 'a.ytp-videowall-still', '.ytp-ce-element'
      ].map(sel => ({ sel })),
      // No Shorts, o primeiro vídeo (o que você abriu) nunca é escondido.
      excecao(el, estado) {
        if (!location.pathname.startsWith('/shorts/') || !el.matches('ytd-reel-video-renderer')) return false;
        if (!estado.shortsLiberado) estado.shortsLiberado = el;
        return el === estado.shortsLiberado;
      }
    },
    {
      hosts: ['instagram.com'],
      busca: p => /^\/explore\/(search|tags)(\/|$)/.test(p),
      aberto: p => p.startsWith('/p/'),
      perfil: p => {
        const m = p.match(/^\/([A-Za-z0-9._]+)(\/(reels|tagged))?\/?$/);
        return !!m && !reservadosIG.includes(m[1]);
      },
      itens: ['article', 'a[href*="/p/"]', 'a[href*="/reel/"]'].map(sel => ({ sel }))
    },
    {
      hosts: ['facebook.com'],
      busca: p => /^\/(search|hashtag)\//.test(p),
      aberto: p => /\/(posts|permalink|videos)\//.test(p) || p.startsWith('/permalink.php') || p.startsWith('/photo'),
      perfil: p => p.startsWith('/profile.php') ||
        (/^\/[A-Za-z0-9.]+\/?$/.test(p) && !reservadosFB.includes(p.replace(/\//g, ''))),
      itens: ['div[aria-posinset]', 'div[data-pagelet^="FeedUnit"]', 'div[data-pagelet="RightRail"] a[href]']
        .map(sel => ({ sel }))
    },
    {
      hosts: ['x.com', 'twitter.com'],
      busca: p => p.startsWith('/search') || p.startsWith('/hashtag/'),
      perfil: p => {
        const m = p.match(/^\/([A-Za-z0-9_]{1,15})(\/(with_replies|media|likes|highlights|articles))?\/?$/);
        return !!m && !reservadosX.includes(m[1].toLowerCase());
      },
      itens: [
        { sel: 'article[data-testid="tweet"]', up: '[data-testid="cellInnerDiv"]' },
        { sel: '[data-testid="UserCell"]', up: '[data-testid="cellInnerDiv"]' },
        { sel: '[data-testid="trend"]' }
      ],
      // Numa página de post, o post principal (o que você abriu) nunca é escondido.
      excecao(el) {
        const m = location.pathname.match(/\/status\/(\d+)/);
        return !!m && el.matches('article') && !!el.querySelector(`a[href*="/status/${m[1]}"] time`);
      }
    },
    {
      hosts: ['tiktok.com'],
      busca: p => p.startsWith('/search') || p.startsWith('/tag/'),
      aberto: p => /\/(video|photo)\/\d+/.test(p),
      perfil: p => /^\/@[^/]+\/?$/.test(p),
      itens: ['[data-e2e="recommend-list-item-container"]', '[data-e2e="explore-item"]',
        '[data-e2e="user-post-item"]', 'article'].map(sel => ({ sel }))
    },
    {
      hosts: ['linkedin.com'],
      busca: p => p.startsWith('/search/'),
      aberto: p => p.startsWith('/feed/update/') || p.startsWith('/posts/'),
      perfil: p => /^\/(in|company)\//.test(p),
      itens: ['div.feed-shared-update-v2', 'div[data-urn^="urn:li:activity"]', 'div[data-id^="urn:li:activity"]',
        'div[data-urn^="urn:li:aggregate"]'].map(sel => ({ sel }))
    }
  ];

  const host = location.hostname;
  const site = SITES.find(s => s.hosts.some(h => host === h || host.endsWith('.' + h)));
  if (!site) return;

  // Se a extensão se atualizar, a cópia nova assume e a antiga para.
  const instancia = {};
  window.__afiInstancia = instancia;
  const souAtual = () => window.__afiInstancia === instancia && !!(chrome.runtime && chrome.runtime.id);

  const todosSeletores = site.itens.map(i => i.sel).join(',');
  const PADRAO_CFG = { ativo: true, liberarPerfis: false, extras: '', ignoradas: '', canais: '' };
  let cfg = { ...PADRAO_CFG };
  let observador = null;
  let busca = { exata: null, solta: null };
  let geracao = 0;
  let vistos = new WeakMap();
  let ultimoCaminho = location.pathname + location.search;
  let ultimaContagem = -1;
  const estado = { shortsLiberado: null };

  const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const escapar = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function montarBusca(texto) {
    const exatas = [], soltas = [];
    for (let linha of String(texto || '').split('\n')) {
      linha = linha.trim();
      if (!linha || linha.startsWith('//')) continue;
      if (linha.startsWith('=')) { if (linha.length > 1) exatas.push(linha.slice(1)); }
      else soltas.push(normalizar(linha));
    }
    const antes = '(?<![\\p{L}\\p{N}])', depois = '(?![\\p{L}\\p{N}])';
    const criar = lista => lista.length
      ? new RegExp(antes + '(?:' + lista.map(escapar).join('|') + ')' + depois, 'u')
      : null;
    return { exata: criar(exatas), solta: criar(soltas) };
  }

  function textoDe(el) {
    let t = el.textContent || '';
    const comAtributo = [el, ...el.querySelectorAll('[alt],[aria-label],[title]')].slice(0, 80);
    for (const a of comAtributo) {
      for (const nome of ['alt', 'aria-label', 'title']) {
        const v = a.getAttribute && a.getAttribute(nome);
        if (v) t += ' ' + v;
      }
    }
    // Endereços dos links (pra pegar canais bloqueados, ex.: /@canal). Separados do texto
    // pras siglas exatas (IA, AI) não baterem em códigos aleatórios de URL.
    let links = '';
    for (const a of [...el.querySelectorAll('a[href]')].slice(0, 40)) links += ' ' + decodificar(a.getAttribute('href'));
    return t + SEP + links;
  }
  const SEP = '\u0000';

  const bate = t => {
    const texto = t.split(SEP)[0];
    return (busca.exata && busca.exata.test(texto)) || (busca.solta && busca.solta.test(normalizar(t)));
  };

  // Descobre o canal/perfil de um item (usado no botão direito "esconder este canal").
  function canalDe(item) {
    const href = sel => { const a = item.querySelector(sel); return a ? a.getAttribute('href') || '' : ''; };
    const h = location.hostname;
    let m;
    if (h.endsWith('youtube.com')) {
      m = href('a[href^="/@"], a[href^="/channel/"]').match(/^\/(@[^/?#]+|channel\/[^/?#]+)/);
      return m ? m[0] : null;
    }
    if (h.endsWith('tiktok.com')) {
      m = href('a[href*="/@"]').match(/\/@[^/?#]+/);
      return m ? m[0] : null;
    }
    if (h.endsWith('x.com') || h.endsWith('twitter.com')) {
      m = href('[data-testid="User-Name"] a[href^="/"]').match(/^\/[A-Za-z0-9_]+/);
      return m ? m[0] : null;
    }
    if (h.endsWith('instagram.com')) {
      const a = [...item.querySelectorAll('a[href^="/"]')].find(x => {
        const mm = (x.getAttribute('href') || '').match(/^\/([A-Za-z0-9._]+)\/$/);
        return mm && !reservadosIG.includes(mm[1]);
      });
      return a ? a.getAttribute('href') : null;
    }
    if (h.endsWith('linkedin.com')) {
      m = href('a[href*="/in/"], a[href*="/company/"]').match(/\/(in|company)\/[^/?#]+/);
      return m ? m[0] : null;
    }
    if (h.endsWith('facebook.com')) {
      const a = item.querySelector('h2 a, h3 a, h4 a, strong a');
      const nome = a && a.textContent.trim();
      return nome || null;
    }
    return null;
  }

  function decodificar(s) { try { return decodeURIComponent(s || ''); } catch (e) { return s || ''; } }

  // YouTube: Shorts e colaborações não têm link do canal no feed.
  // Pergunta ao YouTube (oEmbed) de quem é o vídeo. Resultado guardado pra não repetir.
  const ehYouTube = location.hostname.endsWith('youtube.com');
  const cacheCanal = new Map();
  function videoIdDe(item) {
    const a = item.querySelector('a[href*="/watch?v="], a[href^="/shorts/"], a[href*="youtube.com/shorts/"]');
    if (!a) return null;
    const h = a.getAttribute('href') || '';
    const m = h.match(/[?&]v=([\w-]{11})/) || h.match(/\/shorts\/([\w-]{11})/);
    return m ? m[1] : null;
  }
  function canalPorVideo(id) {
    if (cacheCanal.has(id)) return cacheCanal.get(id);
    const url = '/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id);
    const p = fetch(url).then(r => (r.ok ? r.json() : null)).then(j => {
      const m = j && j.author_url && decodificar(j.author_url).match(/\/(@[^/?#]+|channel\/[^/?#]+)/);
      return m ? '/' + m[1] : '';
    }).catch(() => '');
    cacheCanal.set(id, p);
    return p;
  }
  let canaisBloqueados = new Set();

  let ultimoClique = null;
  document.addEventListener('contextmenu', e => { ultimoClique = e.target; }, true);

  chrome.runtime.onMessage.addListener(msg => {
    if (!msg || !msg.afiEsconderCanal || !souAtual() || !ultimoClique) return;
    const el = ultimoClique.closest && ultimoClique.closest(todosSeletores);
    if (!el) { alert('NoSlop: clique com o botão direito em cima de um vídeo ou post.'); return; }
    const alvo = alvoDe(el, { sel: '' });
    (async () => {
      let canal = canalDe(alvo) || canalDe(el);
      if (!canal && ehYouTube) {
        const id = videoIdDe(alvo) || videoIdDe(el);
        if (id) canal = await canalPorVideo(id);
      }
      if (!canal) { alert('NoSlop: não consegui achar o canal/perfil desse item.'); return; }
      canal = decodificar(canal);
      esconder(alvo);
      contar();
      chrome.storage.sync.get({ canais: '' }, r => {
        const lista = String(r.canais || '').split('\n').map(l => l.trim()).filter(Boolean);
        if (!lista.includes(canal)) lista.push(canal);
        chrome.storage.sync.set({ canais: lista.join('\n') });
      });
    })();
  });

  function liberado() {
    const p = location.pathname;
    if (site.busca(p)) return true;
    if (site.aberto && site.aberto(p)) return true;
    if (cfg.liberarPerfis && site.perfil && site.perfil(p)) return true;
    return false;
  }

  function alvoDe(el, item) {
    let t = item.up ? (el.closest(item.up) || el) : el;
    let pai;
    while (t.parentElement && (pai = t.parentElement.closest(todosSeletores))) t = pai;
    return t;
  }

  function esconder(el) {
    if (el.hasAttribute(OCULTO)) return;
    el.setAttribute(OCULTO, '');
    el.style.setProperty('display', 'none', 'important');
  }

  function mostrarTudo() {
    document.querySelectorAll('[' + OCULTO + ']').forEach(el => {
      el.removeAttribute(OCULTO);
      el.style.removeProperty('display');
    });
  }

  function recomecar() {
    geracao++;
    vistos = new WeakMap();
    estado.shortsLiberado = null;
    mostrarTudo();
  }

  function contar() {
    const n = document.querySelectorAll('[' + OCULTO + ']').length;
    if (n === ultimaContagem) return;
    ultimaContagem = n;
    try {
      if (!chrome.runtime || !chrome.runtime.id) return;
      const r = chrome.runtime.sendMessage({ afiContagem: n });
      if (r && r.catch) r.catch(() => {});
    } catch (e) { /* extensão recarregada: ignora */ }
  }

  function varrer() {
    if (!souAtual()) { if (observador) observador.disconnect(); return; }
    const caminho = location.pathname + location.search;
    if (caminho !== ultimoCaminho) { ultimoCaminho = caminho; recomecar(); }

    if (!cfg.ativo || liberado()) { mostrarTudo(); contar(); return; }

    for (const item of site.itens) {
      for (const el of document.querySelectorAll(item.sel)) {
        if (el.closest('[' + OCULTO + ']')) continue;
        const txt = textoDe(el);
        const antes = vistos.get(el);
        if (antes && antes.g === geracao && antes.n === txt.length) continue;
        vistos.set(el, { g: geracao, n: txt.length });
        if (site.excecao && site.excecao(el, estado)) continue;
        if (bate(txt)) { esconder(alvoDe(el, item)); continue; }
        if (ehYouTube && canaisBloqueados.size && !el.querySelector('a[href^="/@"], a[href^="/channel/"]')) {
          const id = videoIdDe(el);
          if (id) canalPorVideo(id).then(c => {
            if (c && canaisBloqueados.has(normalizar(c)) && souAtual() && cfg.ativo && !liberado()) {
              esconder(alvoDe(el, item));
              contar();
            }
          });
        }
      }
    }
    contar();
  }

  let timer = null;
  function agendar() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; varrer(); }, 300);
  }

  // Lista final = lista padrão + palavras extras do usuário − palavras que ele mandou ignorar.
  function listaFinal() {
    const ign = new Set(String(cfg.ignoradas).split('\n').map(l => normalizar(l.trim())).filter(Boolean));
    return (AFI_PALAVRAS_PADRAO + '\n' + cfg.extras + '\n' + cfg.canais).split('\n')
      .filter(l => !ign.has(normalizar(l.trim()))).join('\n');
  }

  function aplicarConfig(r) {
    cfg = {
      ativo: r.ativo !== false,
      liberarPerfis: !!r.liberarPerfis,
      extras: r.extras || '',
      ignoradas: r.ignoradas || '',
      canais: r.canais || ''
    };
    canaisBloqueados = new Set(String(cfg.canais).split('\n').map(l => normalizar(decodificar(l.trim()))).filter(Boolean));
    try { busca = montarBusca(listaFinal()); } catch (e) { busca = montarBusca(AFI_PALAVRAS_PADRAO); }
  }

  chrome.storage.sync.get(PADRAO_CFG, r => {
    aplicarConfig(r);
    recomecar();
    varrer();
    observador = new MutationObserver(agendar);
    observador.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('popstate', agendar);
    document.addEventListener('yt-navigate-finish', agendar);
  });

  chrome.storage.onChanged.addListener(() => {
    if (!souAtual()) return;
    chrome.storage.sync.get(PADRAO_CFG, r => {
      aplicarConfig(r);
      recomecar();
      varrer();
    });
  });
})();
