// hershelsigma.ai/book-preston: open times off Preston's own Google Calendar, booked onto it.
// The api emails the guest Google's invite and files them in the Hershel Sigma HighLevel.
(() => {
  const root = document.querySelector('[data-book]');
  if (!root) return;
  const API = 'https://api.hershelsigma.ai/public/website';
  const $ = (name) => root.querySelector(`[data-${name}]`);
  const form = $('form');
  const button = form.querySelector('button[type="submit"]');
  const oops = $('oops');
  const phone = form.elements.phone;
  const format = (opts, timeZone) => new Intl.DateTimeFormat('en-US', { ...opts, timeZone });
  const ET = 'America/New_York';
  const dayOf = format({ weekday: 'short', month: 'short', day: 'numeric' }, ET);
  const timeOf = format({ hour: 'numeric', minute: '2-digit' }, ET);
  const localOf = format({ weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  let picked = null;

  // (XXX) XXX-XXXX as they type; a leading US 1 is dropped
  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '');
    if (d.length === 11 && d[0] === '1') d = d.slice(1);
    d = d.slice(0, 10);
    phone.value = d.length < 4 ? (d && `(${d}`) : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
    phone.setCustomValidity('');
  });

  const say = (text) => { oops.textContent = text; oops.hidden = !text; };
  const pick = (slot) => {
    picked = slot;
    button.disabled = !slot;
    button.textContent = slot ? `Book ${slot.label}` : 'Pick a time';
    // a guest outside Eastern time also sees the time on their own clock
    const at = slot && new Date(slot.start);
    const elsewhere = at && timeOf.format(at) !== format({ hour: 'numeric', minute: '2-digit' }).format(at);
    $('local').hidden = !elsewhere;
    $('local').textContent = elsewhere ? `That's ${localOf.format(at)} for you.` : '';
  };
  const chip = (text, onPick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = text;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      for (const c of b.parentElement.children) c.setAttribute('aria-pressed', String(c === b));
      onPick();
    });
    return b;
  };

  async function load(message = '') {
    let slots = [];
    try {
      const res = await fetch(`${API}/preston-slots`);
      if (res.ok) ({ slots = [] } = await res.json());
    } catch (err) {}
    $('loading').hidden = true;
    form.hidden = !slots.length;
    $('none').hidden = !!slots.length;
    if (!slots.length) return;
    const byDay = Map.groupBy ? Map.groupBy(slots, (s) => dayOf.format(new Date(s.start))) : slots.reduce((m, s) => {
      const day = dayOf.format(new Date(s.start));
      return m.set(day, [...(m.get(day) || []), s]);
    }, new Map());
    $('days').replaceChildren(...[...byDay].map(([day, list]) => chip(day, () => {
      pick(null);
      $('times').replaceChildren(...list.map((s) => chip(timeOf.format(new Date(s.start)), () => pick(s))));
    })));
    $('days').firstElementChild.click();
    say(message);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!picked || button.disabled) return;
    const digits = phone.value.replace(/\D/g, '');
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) {
      phone.setCustomValidity('Enter a 10-digit US or Canada phone number');
      phone.reportValidity();
      return;
    }
    const slot = picked;
    const email = form.elements.email.value.trim();
    button.disabled = true;
    button.textContent = 'Booking...';
    say('');
    try {
      const res = await fetch(`${API}/preston-book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.elements.name.value.trim(), email, phone: digits, start: slot.start, company_website: form.elements.company_website.value.trim() }),
      });
      const out = await res.json().catch(() => ({}));
      if (out.error === 'slot_taken') return await load('That time just went. Pick another.');
      if (!res.ok) throw new Error(`preston booking failed: ${res.status}`);
      form.hidden = true;
      $('done-when').textContent = `${out.label}. A calendar invite with a Google Meet link is on its way to ${email}.`;
      $('done').hidden = false;
      $('done').querySelector('h3').focus();
    } catch (err) {
      say("That didn't go through. Try again.");
      pick(slot);
    }
  });

  load();
})();
