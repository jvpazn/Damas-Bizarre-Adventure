/* Patch mobile + modo 2 jogadores (jogador das pretas no topo da tela, girado 180°). */
(function () {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), ctl = document.querySelector('.ctl');

  // Mobile: sem zoom / seleção / toque azul
  const vp = document.querySelector('meta[name=viewport]');
  if (vp) vp.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';

  const st = document.createElement('style');
  st.textContent = `
    html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
    #stt2{display:none}
    body.p2 h1{display:none}
    body.p2 #stage{padding:6px 8px 12px}
    body.p2 #sp{display:contents}
    body.p2 #pb{order:-20;transform:rotate(180deg);margin:0 0 6px}
    body.p2 #stt2{display:block;order:-19;transform:rotate(180deg);min-height:34px;max-width:620px;text-align:center;font-weight:700;font-size:14px;margin:0 0 6px}
    body.p2 #tc{order:-18;font-size:12px}
    body.p2 #stt{order:1;min-height:34px;font-size:14px;margin:6px 0}
    body.p2 #pw{order:2;margin:0}
    body.p2 .ctl{order:3}
    body.p2 #logbox{order:4}
    body.p2 #mn{order:5}
    body.p2 .ft{order:6}
    body.p2 .pn{padding:6px 10px}
    body.p2 .pn span{font-size:11px}
    .pn button{margin:6px 6px 0 0;padding:8px 12px;font-size:13px}
    .pn #ask{margin-top:6px;max-width:100%}
  `;
  document.head.appendChild(st);

  // Espelho do status para o jogador do topo
  const s2 = document.createElement('div');
  s2.id = 'stt2';
  stage.insertBefore(s2, $('bw'));
  const mirror = () => { s2.textContent = $('stt').textContent; };
  new MutationObserver(mirror).observe($('stt'), { childList: true, characterData: true, subtree: true });
  mirror();

  // Move botões/pop-ups para o painel do jogador certo (ou devolve ao lugar original)
  function mv(ids, side) {
    const host = M.p2 ? (side === 'b' ? $('pb') : $('pw')) : null;
    if (host) {
      ids.forEach(id => { const e = $(id); if (e.parentNode !== host) host.appendChild(e); });
    } else {
      if (ids.includes('ask') && $('ask').parentNode !== stage) stage.insertBefore($('ask'), ctl);
      if (['ub', 'ub2', 'cb'].some(i => $(i).parentNode !== ctl)) {
        ['ub', 'ub2', 'cb'].forEach(i => ctl.appendChild($(i)));
      }
    }
  }

  // Botões de Stand seguem o jogador do turno
  const ob = window.btn;
  window.btn = function () {
    document.body.classList.toggle('p2', !!M.p2);
    const r = ob.apply(this, arguments);
    mv(['ub', 'ub2'], turn);
    return r;
  };

  // Pop-ups e seleção de alvo seguem quem precisa responder (1º argumento = lado)
  ['want', 'ch', 'pickOpt', 'initStandsDynamically'].forEach(name => {
    const o = window[name];
    if (typeof o !== 'function') return;
    window[name] = function (me) { mv(['ask', 'cb'], me); return o.apply(this, arguments); };
  });

  $('ap').addEventListener('click', () => {
    document.body.classList.toggle('p2', !!M.p2);
    mv(['ub', 'ub2', 'cb', 'ask'], 'w');
  });
  document.body.classList.toggle('p2', !!M.p2);

  // ===== Tema (Automático / Escuro / Claro) =====
  (function () {
    const root = document.documentElement;
    const modes = ['auto', 'dark', 'light'];
    const labels = { auto: '🌓 Tema: Auto', dark: '🌙 Tema: Escuro', light: '☀️ Tema: Claro' };
    let mode = 'auto';
    try { mode = localStorage.getItem('dbaTheme') || 'auto'; } catch (e) {}
    if (!modes.includes(mode)) mode = 'auto';
    const b = document.createElement('button');
    b.id = 'thb';
    b.type = 'button';
    b.style.background = '#455a64';
    ctl.insertBefore(b, $('ng').nextSibling);
    function apply() {
      if (mode === 'auto') { root.removeAttribute('data-theme'); root.style.colorScheme = ''; }
      else { root.setAttribute('data-theme', mode); root.style.colorScheme = mode; }
      b.textContent = labels[mode];
      try { localStorage.setItem('dbaTheme', mode); } catch (e) {}
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ theme: mode }));
    }
    b.addEventListener('click', () => { mode = modes[(modes.indexOf(mode) + 1) % modes.length]; apply(); });
    apply();
  })();
})();