/* SK Um por Um — 10-projeto.js · 📁 importar o projeto (.zip, arquivos ou pasta) e ver todos os arquivos. */
(function (U) {
  'use strict';
  const PULAR = /(^|\/)(node_modules|\.git|\.cache|\.next|dist|build|coverage|\.replit|replit\.nix|\.upm|\.local|\.config)(\/|$)|(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/i;
  const BIN = /\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf|eot|mp3|mp4|wav|pdf|zip|gz|wasm|map)$/i;
  let el;
  async function lerZip(f) {
    if (!window.JSZip) throw new Error('para abrir .zip precisa de internet na primeira vez');
    const z = await JSZip.loadAsync(f), arq = {};
    for (const n of Object.keys(z.files)) { const e = z.files[n]; if (e.dir || PULAR.test(n) || BIN.test(n)) continue; arq[n] = await e.async('string'); }
    // tira a pasta de cima comum (projeto/…)
    const ks = Object.keys(arq), raiz = ks.length && ks.every((k) => k.split('/')[0] === ks[0].split('/')[0] && k.includes('/')) ? ks[0].split('/')[0] + '/' : '';
    if (!raiz) return arq; const o = {}; for (const k of ks) o[k.slice(raiz.length)] = arq[k]; return o;
  }
  async function importar(files, nome) {
    const arq = {};
    for (const f of files) {
      if (/\.zip$/i.test(f.name)) { Object.assign(arq, await lerZip(f)); nome = nome || f.name.replace(/\.zip$/i, ''); continue; }
      const cam = (f.webkitRelativePath || f.name).replace(/^[^/]+\/(?=.)/, (m) => (f.webkitRelativePath ? '' : m));
      if (PULAR.test(cam) || BIN.test(cam)) continue;
      arq[cam] = await f.text();
    }
    const n = Object.keys(arq).length; if (!n) return U.aviso('Não achei arquivo de código nisso.', 'ruim');
    U.proj = { nome: nome || 'Projeto', arquivos: arq }; U.conv = {}; U.salvar();
    U.aviso('📁 ' + n + ' arquivo(s) importados. Veja o 🧭 Mapa.', 'ok', 4500); U.emit('projeto'); desenhar();
  }
  function grupo(c) { if (/(^|\/)(server|api|backend)\//i.test(c)) return '🖥 servidor'; if (/(^|\/)shared\//i.test(c)) return '🔗 compartilhado'; if (/\.(md|txt)$/i.test(c)) return '📄 manual'; if (/(^|\/)(client|src|pages|components|app)\//i.test(c) || /\.(tsx|jsx)$/i.test(c)) return '📱 telas'; return '⚙️ outros'; }
  function desenhar() {
    const a = U.proj.arquivos, ks = Object.keys(a).sort();
    const tot = ks.reduce((s, k) => s + a[k].length, 0);
    const g = {}; ks.forEach((k) => (g[grupo(k)] = g[grupo(k)] || []).push(k));
    el.innerHTML = '<div class="c"><h2>📁 Projeto</h2>' +
      '<div class="zona" id="pj-zona">📂 <b>Importar projeto</b><br><span class="m">.zip do projeto (da Replit, GitHub…), ou escolha os arquivos. Ele reconhece todos os arquivos e deixa de fora node_modules, .git, imagens e lixo da Replit.</span></div>' +
      '<input type="file" id="pj-f" multiple hidden><input type="file" id="pj-pasta" webkitdirectory hidden>' +
      '<div class="lin" style="margin-top:8px"><button class="bt" id="pj-bpasta">📂 Escolher uma pasta</button><button class="bt" id="pj-novo">✏️ Arquivo novo</button>' + (ks.length ? '<button class="bt" id="pj-limpar">🗑 Tirar o projeto</button>' : '') + '</div></div>' +
      (ks.length ? '<div class="c"><h2>' + U.esc(U.proj.nome) + '</h2><div class="m">' + ks.length + ' arquivos · ' + U.tam(tot) + '</div>' +
        Object.keys(g).sort().map((n) => '<h3>' + n + ' (' + g[n].length + ')</h3><div class="lista">' + g[n].map((k) => '<div class="it" data-ver="' + U.esc(k) + '"><code>' + U.esc(k) + '</code><span class="tag">' + U.tam(a[k].length) + '</span>' + (U.conv[k] ? '<span class="tag ok">✅ convertido</span>' : '') + '</div>').join('') + '</div>').join('') +
        '<div id="pj-ver"></div></div>' : '');
    U.$('#pj-zona', el).onclick = () => U.$('#pj-f', el).click();
    U.$('#pj-f', el).onchange = (e) => { importar([...e.target.files]).catch((x) => U.aviso(x.message, 'ruim')); e.target.value = ''; };
    U.$('#pj-bpasta', el).onclick = () => U.$('#pj-pasta', el).click();
    U.$('#pj-pasta', el).onchange = (e) => { const fs = [...e.target.files]; const nome = fs[0] && fs[0].webkitRelativePath.split('/')[0]; importar(fs, nome).catch((x) => U.aviso(x.message, 'ruim')); e.target.value = ''; };
    U.$('#pj-novo', el).onclick = () => { const c = prompt('Caminho do arquivo novo (ex.: js/app.js):'); if (!c) return; U.proj.arquivos[c.trim()] = ''; if (!U.proj.nome) U.proj.nome = 'Projeto'; U.salvar(); U.emit('projeto'); desenhar(); };
    const lp = U.$('#pj-limpar', el); if (lp) lp.onclick = () => { if (!confirm('Tirar o projeto e as conversões deste aparelho? (o seu arquivo original não é mexido)')) return; U.proj = { nome: '', arquivos: {} }; U.conv = {}; U.salvar(); U.emit('projeto'); desenhar(); };
    el.onclick = (e) => { const it = e.target.closest('[data-ver]'); if (!it) return; const k = it.dataset.ver; U.$$('.it.on', el).forEach((x) => x.classList.remove('on')); it.classList.add('on');
      U.$('#pj-ver', el).innerHTML = '<h3>' + U.esc(k) + '</h3><div class="lin"><button class="bt mini" id="pj-ir-conv">🔁 Converter este</button><button class="bt mini" id="pj-copiar">📋 Copiar</button></div><pre class="cod">' + U.esc(U.proj.arquivos[k].slice(0, 200000)) + '</pre>';
      U.$('#pj-ir-conv', el).onclick = () => { U.emit('escolher', k); U.abrirAba('converter'); };
      U.$('#pj-copiar', el).onclick = async () => U.aviso((await U.copiar(U.proj.arquivos[k])) ? '📋 Copiado.' : 'Não deixou copiar.'); };
  }
  U.projeto = { montar(e) { el = e; desenhar(); }, desenhar, importar };
})(window.U);
