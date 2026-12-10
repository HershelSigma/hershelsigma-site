// corner contact bubble, a copy of the one on sigmavoice.ai; both sites text the same number,
// so the text prefill names Hershel Sigma and Nathan can tell which site it came from
(() => {
  const css = `
.hs-chat { position: fixed; right: 24px; bottom: 24px; z-index: 50; display: flex; flex-direction: column; align-items: flex-end; gap: 12px; font-family: 'Mona Sans', ui-sans-serif, -apple-system, 'Segoe UI', sans-serif; }
.hs-chat-btn { width: 60px; height: 60px; border-radius: 50%; border: 0; padding: 0; cursor: pointer; background: #E4002B; display: grid; place-items: center; box-shadow: 0 10px 28px rgba(228,0,43,.45); transition: transform .15s; }
.hs-chat-btn:hover { transform: scale(1.06); }
.hs-chat-btn:focus-visible { outline: 3px solid #161616; outline-offset: 3px; }
.hs-chat-panel { width: 300px; background: #fff; color: #161616; border-radius: 18px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.05); transform-origin: bottom right; animation: hs-chat-pop .18s ease-out; }
@keyframes hs-chat-pop { from { opacity: 0; transform: translateY(8px) scale(.96); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .hs-chat-panel { animation: none; } .hs-chat-btn { transition: none; } }
.hs-chat-panel[hidden], .hs-chat-row[hidden] { display: none; }
.hs-chat-head { display: flex; align-items: center; gap: 12px; padding: 16px 18px; background: #161616; color: #fff; }
.hs-chat-head img { border-radius: 9px; }
.hs-chat-title { margin: 0; font-weight: 800; line-height: 1.2; }
.hs-chat-sub { margin: 0; font-size: 13px; line-height: 1.4; color: #a8a8a8; }
.hs-chat-list { padding: 8px; }
.hs-chat-row { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 12px; text-decoration: none; color: inherit; }
.hs-chat-row:hover { background: #f6f6f4; }
.hs-chat-row b { display: block; font-size: 15px; }
.hs-chat-ico { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; flex: none; }
.hs-chat-ico svg { width: 20px; height: 20px; }
.hs-chat-mail { background: #E4002B; }
.hs-chat-wa { background: #25D366; }
.hs-chat-sms { background: #161616; }
.hs-chat-tg { background: #229ED9; }
:root[data-theme="dark"] .hs-chat-panel { background: #16171A; color: #F4F5F6; box-shadow: 0 24px 60px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.1); }
:root[data-theme="dark"] .hs-chat-head { background: #000; }
:root[data-theme="dark"] .hs-chat-row:hover { background: #222327; }
:root[data-theme="dark"] .hs-chat-sms { background: #3a3b40; }
:root[data-theme="dark"] .hs-chat-btn:focus-visible { outline-color: #F4F5F6; }
@media (max-width: 860px) { .hs-chat { right: 16px; bottom: 16px; } }
@media print { .hs-chat { display: none; } }`;

  const html = `
<div class="hs-chat-panel" id="hs-chat-panel" role="dialog" aria-label="Contact Hershel Sigma" hidden>
  <div class="hs-chat-head">
    <img src="/favicon.svg" alt="" width="36" height="36">
    <div><p class="hs-chat-title">Hershel Sigma</p><p class="hs-chat-sub">Pick how to reach us</p></div>
  </div>
  <div class="hs-chat-list">
    <a class="hs-chat-row" data-channel="email" href="mailto:info@hershelsigma.ai?subject=Hershel%20Sigma%20website">
      <span class="hs-chat-ico hs-chat-mail"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 2v.4l8 5.1 8-5.1V7H4Zm16 2.8-7.5 4.8a1 1 0 0 1-1 0L4 9.8V17h16V9.8Z"/></svg></span>
      <span><b>Email</b></span>
    </a>
    <a class="hs-chat-row" data-channel="whatsapp" href="https://wa.me/17869634340" target="_blank" rel="noopener" hidden>
      <span class="hs-chat-ico hs-chat-wa"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.7-.3Z"/></svg></span>
      <span><b>WhatsApp</b></span>
    </a>
    <a class="hs-chat-row" data-channel="text" href="sms:+17869634340?&body=Hi%20Hershel%20Sigma%2C%20">
      <span class="hs-chat-ico hs-chat-sms"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4.3 3.4A.6.6 0 0 1 2.7 21V5a2 2 0 0 1 1.3-2Zm3 6.3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/></svg></span>
      <span><b>Text</b></span>
    </a>
    <a class="hs-chat-row" data-channel="telegram" href="https://t.me/" target="_blank" rel="noopener" hidden>
      <span class="hs-chat-ico hs-chat-tg"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M21.6 4.2 18.4 19.3c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6 13l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.2 2.8c.9-.3 1.6.2 1.4 1.4Z"/></svg></span>
      <span><b>Telegram</b></span>
    </a>
  </div>
</div>
<button class="hs-chat-btn" id="hs-chat-btn" type="button" aria-label="Contact us" aria-expanded="false" aria-controls="hs-chat-panel">
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="#fff" d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.3 21.4a.6.6 0 0 0 .8.7l4-1.8c.9.2 1.9.3 2.9.3 5.5 0 10-3.9 10-8.9S17.5 3 12 3Z"/><circle cx="8" cy="11.8" r="1.3" fill="#E4002B"/><circle cx="12" cy="11.8" r="1.3" fill="#E4002B"/><circle cx="16" cy="11.8" r="1.3" fill="#E4002B"/></svg>
</button>`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  const box = document.createElement('div');
  box.className = 'hs-chat';
  box.innerHTML = html;
  document.body.appendChild(box);

  const btn = box.querySelector('#hs-chat-btn');
  const panel = box.querySelector('#hs-chat-panel');
  const setOpen = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); }
  });
})();
