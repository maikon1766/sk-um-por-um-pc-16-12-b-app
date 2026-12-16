/* SK Um por Um — 70-terminal.js · ⌨️ TERMINAL para TESTAR o projeto (npm install, rodar, montar).
   Liga no Termux (celular) ou no SK Terminal do PC — os dois falam pelo endereço 127.0.0.1:7681. */
(function (U) {
  'use strict';
  let el, ws = null, saida = '', ehPC = false;
  const tok = () => { try { return localStorage.getItem('sk_term_token') || ''; } catch (e) { return ''; } };
  const ligado = () => !!(ws && ws.readyState === 1);
  function escrever(t) {
    t = String(t).replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/\x1b\][^\x07]*\x07/g, '').replace(/\r\n/g, '\n').replace(/\r/g, '').replace(/ ?SK-PC-TERMINAL os=\w+/, '');
    for (const ch of t) { if (ch === '\b') saida = saida.slice(0, -1); else saida += ch; }
    if (saida.length > 200000) saida = saida.slice(-150000);
    const o = U.$('#t-saida', el); if (o) { o.textContent = saida; o.scrollTop = o.scrollHeight; }
  }
  function status(t, ok) { const s = U.$('#t-st', el); if (s) { s.textContent = t; s.style.color = ok ? 'var(--ok)' : 'var(--m)'; } }
  function conectar() {
    try { ws && ws.close(); } catch (e) {}
    status('ligando…');
    try { ws = new WebSocket('ws://127.0.0.1:7681/ws', ['tty']); } catch (e) { status('❌ não ligou'); return; }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => { ws.send(JSON.stringify({ AuthToken: tok(), columns: 110, rows: 30 })); status('✅ ligado', true); };
    ws.onmessage = (e) => {
      const u8 = new Uint8Array(e.data instanceof ArrayBuffer ? e.data : new TextEncoder().encode(e.data)); if (u8[0] !== 48) return;
      const t = new TextDecoder().decode(u8.subarray(1));
      if (t.includes('SK-TOKEN-ERRADO')) { status('🔑 o terminal do PC pediu o CÓDIGO (está na janela preta)'); U.$('#t-cod-cx', el).hidden = false; return; }
      if (t.includes('SK-PC-TERMINAL')) { ehPC = /os=win32/.test(t); status('✅ ligado no computador', true); }
      escrever(t);
    };
    ws.onerror = () => { status('❌ não achei terminal ligado'); U.$('#t-ajuda', el).open = true; };
    ws.onclose = () => { if (!ligado() && U.$('#t-cod-cx', el).hidden) status('⚪ desligado'); };
  }
  const mandar = (t) => { if (!ligado()) return U.aviso('Ligue o terminal primeiro (🔌).', 'ruim'); ws.send('0' + t); };
  const cmd = (l) => mandar(l + '\r');
  async function levarProjeto(conv) {
    if (!window.JSZip) return U.aviso('Para montar o .zip precisa de internet na primeira vez.', 'ruim');
    if (!Object.keys(U.proj.arquivos).length) return U.aviso('Importe um projeto primeiro.', 'ruim');
    const nome = ((U.proj.nome || 'projeto') + (conv ? '-convertido' : '')).replace(/[^\w.-]+/g, '_'), z = new JSZip();
    const A = Object.assign({}, U.proj.arquivos);
    if (conv) for (const [k, c] of Object.entries(U.conv)) { delete A[k]; A[c.nome] = c.saida; }
    for (const [k, t] of Object.entries(A)) z.file(k, t);
    U.baixar(nome + '.zip', await z.generateAsync({ type: 'blob', compression: 'DEFLATE' }));
    const linha = ehPC ? 'cd /d "%USERPROFILE%\\Downloads" && mkdir "%USERPROFILE%\\sk-projetos\\' + nome + '" 2>nul & tar -xf "' + nome + '.zip" -C "%USERPROFILE%\\sk-projetos\\' + nome + '" && cd /d "%USERPROFILE%\\sk-projetos\\' + nome + '" && dir'
      : 'mkdir -p ~/sk-projetos/' + nome + ' && cd ~/sk-projetos/' + nome + ' && unzip -o ~/storage/downloads/' + nome + '.zip && ls';
    U.$('#t-linha', el).value = linha;
    U.aviso('⬇ Baixei ' + nome + '.zip. Quando terminar de baixar, toque em ▶ para abrir no terminal.', 'ok', 6000);
  }
  function desenhar() {
    el.innerHTML = '<div class="c"><h2>⌨️ Terminal (para testar)</h2><div class="lin"><span id="t-st" class="m">⚪ desligado</span><span class="cresce"></span><button class="bt f" id="t-ligar">🔌 Ligar</button></div>' +
      '<div id="t-cod-cx" class="lin" hidden style="margin-top:6px"><input id="t-cod" placeholder="código da janela preta do SK Terminal" style="flex:1;text-transform:uppercase"><button class="bt" id="t-cod-ok">🔑 Conectar</button></div>' +
      '<div class="lin" id="t-rapidos" style="margin-top:8px"><button class="bt mini" data-c="ls">📂 O que tem aqui</button><button class="bt mini" data-c="up">⬆ Pasta de cima</button><button class="bt mini" data-c="npmi">📦 npm install</button><button class="bt mini" data-c="dev">▶ npm run dev</button><button class="bt mini" data-c="build">🏗 montar (vite build)</button><button class="bt mini" data-c="c">⏹ Ctrl+C</button></div>' +
      '<div class="lin" style="margin-top:6px"><button class="bt mini" id="t-levar">📤 Levar o projeto ORIGINAL</button><button class="bt mini" id="t-levar2">📤 Levar o CONVERTIDO</button></div>' +
      '<pre id="t-saida"></pre>' +
      '<div class="lin" style="flex-wrap:nowrap"><input id="t-linha" placeholder="comando e Enter" autocomplete="off" autocapitalize="off" style="flex:1;font-family:Consolas,monospace"><button class="bt f" id="t-rodar">▶</button><button class="bt" id="t-limpar">🧽</button></div>' +
      '<details id="t-ajuda" style="margin-top:10px"><summary>❓ Como ligar o terminal</summary><div class="m">' +
      '<b>📱 Celular (Termux)</b>, uma vez: <code>pkg install ttyd unzip nodejs</code> e <code>termux-setup-storage</code>. Para ligar: <code>ttyd -W -p 7681 bash</code> (deixe o Termux aberto) → 🔌 Ligar.<br>' +
      '<b>💻 Computador</b>: abra o app pelo programa do PC (dois cliques no <code>SK-Um-por-Um-PC.py</code>, precisa do Python): o terminal já liga sozinho. Ou dois cliques no <code>LIGAR-TERMINAL-PC.py</code> e digite o CÓDIGO que ele mostra.</div></details></div>';
    const $ = (s) => U.$(s, el);
    $('#t-saida').textContent = saida;
    $('#t-ligar').onclick = conectar;
    $('#t-cod-ok').onclick = () => { try { localStorage.setItem('sk_term_token', $('#t-cod').value.trim().toUpperCase()); } catch (e) {} $('#t-cod-cx').hidden = true; conectar(); };
    $('#t-limpar').onclick = () => { saida = ''; $('#t-saida').textContent = ''; };
    const rodar = () => { const l = $('#t-linha').value; $('#t-linha').value = ''; cmd(l); };
    $('#t-rodar').onclick = rodar;
    $('#t-linha').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); rodar(); } });
    $('#t-rapidos').onclick = (e) => {
      const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c;
      if (c === 'c') return mandar('\x03');
      cmd({ ls: ehPC ? 'dir /o:gn' : 'ls -la', up: 'cd ..', npmi: 'npm install', dev: 'npm run dev', build: 'npx vite build' }[c]);
    };
    $('#t-levar').onclick = () => levarProjeto(false);
    $('#t-levar2').onclick = () => levarProjeto(true);
  }
  U.terminal = { montar(e) { el = e; desenhar(); if (U.noPC) { ehPC = true; setTimeout(conectar, 300); } }, desenhar: () => {} };
})(window.U);
