const $ = id => document.getElementById(id);

function aviso(texto) {
  $('status').textContent = texto;
  setTimeout(() => { $('status').textContent = ''; }, 2000);
}

function salvar(dados, texto) {
  chrome.storage.sync.set(dados, () => {
    if (chrome.runtime.lastError) aviso('Erro: ' + chrome.runtime.lastError.message);
    else if (texto) aviso(texto);
  });
}

$('versao').textContent = 'Versão ' + chrome.runtime.getManifest().version;
$('padrao').textContent = AFI_PALAVRAS_PADRAO;

chrome.storage.sync.get({ ativo: true, liberarPerfis: false, extras: '', ignoradas: '', canais: '' }, r => {
  $('ativo').checked = r.ativo !== false;
  $('perfis').checked = !!r.liberarPerfis;
  $('extras').value = r.extras;
  $('ignoradas').value = r.ignoradas;
  $('canais').value = r.canais;
});

$('ativo').onchange = () => salvar({ ativo: $('ativo').checked });
$('perfis').onchange = () => salvar({ liberarPerfis: $('perfis').checked });
$('salvar').onclick = () => salvar({
  extras: $('extras').value, ignoradas: $('ignoradas').value, canais: $('canais').value
}, 'Salvo!');
