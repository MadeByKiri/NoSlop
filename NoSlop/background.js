// NoSlop — serviço de fundo.
// 1) Mostra no ícone quantos itens de IA foram escondidos na aba.
// 2) A cada 1 minuto confere se os arquivos da pasta mudaram (versão no manifest.json).
//    Se mudaram, a extensão se recarrega sozinha.
// 3) Ao instalar/recarregar, coloca o filtro de novo nas abas já abertas (sem precisar de F5).

const SITES = chrome.runtime.getManifest().host_permissions;

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (typeof msg.afiContagem !== 'number' || !sender.tab) return;
  const tabId = sender.tab.id;
  chrome.action.setBadgeText({ tabId, text: msg.afiContagem ? String(msg.afiContagem) : '' });
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#555555' });
});

async function versaoNaPasta() {
  const r = await fetch(chrome.runtime.getURL('manifest.json'), { cache: 'no-store' });
  return (await r.json()).version;
}

chrome.alarms.create('afi-atualizar', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async alarme => {
  if (alarme.name !== 'afi-atualizar') return;
  try {
    if (await versaoNaPasta() !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch (e) { /* arquivo sendo trocado no momento: tenta no próximo minuto */ }
});

// Botão direito: "esconder este canal/perfil".
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'afi-canal' || !tab) return;
  chrome.tabs.sendMessage(tab.id, { afiEsconderCanal: true }).catch(() => {});
});

chrome.runtime.onInstalled.addListener(async () => {
  // Lista antiga salva inteira (versão 1.0.x) não é mais usada.
  chrome.storage.sync.remove('palavras');
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'afi-canal',
      title: 'NoSlop: esconder este canal/perfil',
      contexts: ['all'],
      documentUrlPatterns: SITES
    });
  });
  const abas = await chrome.tabs.query({ url: SITES });
  for (const aba of abas) {
    chrome.scripting.executeScript({ target: { tabId: aba.id }, files: ['palavras.js', 'content.js'] })
      .catch(() => {});
  }
});
