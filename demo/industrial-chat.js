'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };
  const state = { theme: store.get('nc-chat-theme') || 'dark', motion: store.get('nc-chat-motion') !== 'off' };

  const themeBtn = $('#themeToggle');
  const motionBtn = $('#motionToggle');
  const themeLabel = $('#themeLabel');
  const motionLabel = $('#motionLabel');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    themeBtn?.setAttribute('aria-pressed', String(theme === 'light'));
    if (themeLabel) themeLabel.textContent = theme === 'light' ? '☀ light' : '☾ dark';
  }
  function applyMotion(on) {
    body.classList.toggle('no-motion', !on);
    motionBtn?.setAttribute('aria-pressed', String(on));
    motionBtn?.setAttribute('aria-label', on ? 'Остановить анимации' : 'Включить анимации');
    if (motionLabel) motionLabel.textContent = on ? 'motion: on' : 'motion: off';
  }
  function setTheme(next) {
    const apply = () => { state.theme = next; applyTheme(next); store.set('nc-chat-theme', next); };
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply); else apply();
  }
  function setMotion(next) { state.motion = next; applyMotion(next); store.set('nc-chat-motion', next ? 'on' : 'off'); }

  themeBtn?.addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  motionBtn?.addEventListener('click', () => setMotion(!state.motion));

  let toastTimer = 0;
  function toast(text) {
    const el = $('#toast'); if (!el) return;
    el.textContent = text; el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
  }

  document.querySelectorAll('[data-approve]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const allow = btn.dataset.approve === 'allow';
      toast(allow ? 'Allow once: запрос ушёл в authority (demo)' : 'Reject: запрос ушёл в authority (demo)');
      const box = btn.closest('.approval');
      if (box) box.querySelector('.t').textContent = allow ? 'create_ticket · approved (demo)' : 'create_ticket · rejected (demo)';
      box?.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    });
  });

  const scroll = $('#scroll');
  const textarea = $('#message');
  const form = $('#composer');
  const typing = $('#typing');
  const send = $('#send');

  function makeMsg(role, text) {
    const article = document.createElement('article');
    article.className = `msg ${role}`;
    const ava = document.createElement('div');
    ava.className = 'ava'; ava.setAttribute('aria-hidden', 'true');
    ava.textContent = role === 'user' ? 'ИА' : 'A';
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    const p = document.createElement('p');
    p.textContent = text;
    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    const who = document.createElement('span');
    who.textContent = role === 'user' ? 'Иванов А.' : 'Ангелина';
    const time = document.createElement('span');
    time.textContent = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    meta.append(who, time);
    bubble.append(p, meta);
    article.append(ava, bubble);
    return article;
  }

  function appendAssistant(text) {
    const msg = makeMsg('assistant', text);
    scroll.append(msg);
    scroll.scrollTop = scroll.scrollHeight;
  }

  function sendMessage() {
    const value = textarea.value.trim();
    if (!value) return;
    scroll.append(makeMsg('user', value));
    textarea.value = '';
    textarea.style.height = '';
    scroll.scrollTop = scroll.scrollHeight;
    if (typing) { typing.hidden = false; scroll.append(typing); scroll.scrollTop = scroll.scrollHeight; }
    window.setTimeout(() => {
      if (typing) typing.hidden = true;
      appendAssistant('Принял. Проверяю по инструментам read-only и приложу evidence с digest. Если понадобится запись — подготовлю approval, без выполнения.');
    }, state.motion ? 900 : 0);
  }

  form?.addEventListener('submit', (e) => { e.preventDefault(); sendMessage(); });
  textarea?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
  textarea?.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
  });

  // init
  applyTheme(state.theme);
  applyMotion(state.motion);
  if (reduce.matches) applyMotion(false);
})();
