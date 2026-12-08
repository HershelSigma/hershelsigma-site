// the Book a demo form in #contact: asks for an email first, then a name, phone and text consent,
// and posts them to the api, which emails the team; the thank-you offers a time when the calendar has one
(() => {
  const form = document.querySelector('[data-optin]');
  if (!form) return;
  const API = 'https://api.hershelsigma.ai/public';
  const ENDPOINT = `${API}/demo-request`;
  const button = form.querySelector('button[type="submit"]');
  const label = button.textContent;
  // a visitor who picked "Reserve your server" (assets/sale.js sets data-intent) sends the same form, marked as a reservation
  const reserving = () => form.dataset.intent === 'reserve';
  const labelNow = () => (reserving() ? 'Reserve my server' : label);
  const done = form.querySelector('[data-optin-done]');
  const head = done.querySelector('[data-done-head]');
  const next = done.querySelector('[data-done-next]');
  const oops = form.querySelector('[data-optin-oops]');
  const step = form.querySelector('[data-step]');
  const more = form.querySelector('[data-more]');
  const v = (name) => form.elements[name].value.trim();

  // the api's own rules (zod's email check, trimmed names): the browser lets "name@company" and a
  // name of spaces through, and the api then refuses the whole form
  const EMAIL = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9-]*\.)+[A-Z]{2,}$/i;
  const checks = {
    email: [(s) => EMAIL.test(s), 'Enter your full work email, like name@company.com.'],
    firstName: [(s) => s.length > 0, 'Enter your first name.'],
    lastName: [(s) => s.length > 0, 'Enter your last name.'],
  };
  const passes = (names) => names.every((name) => {
    const [ok, message] = checks[name];
    const field = form.elements[name];
    field.setCustomValidity(ok(v(name)) ? '' : message);
    return field.reportValidity();
  });
  Object.keys(checks).forEach((name) => {
    form.elements[name].addEventListener('input', () => form.elements[name].setCustomValidity(''));
  });

  // two steps: the email alone, then the name and phone. Without this script every field shows
  // at once. A disabled fieldset skips the browser's required checks, so Enter on the email moves on.
  const showStep = (n) => {
    more.disabled = n === 1;
    more.hidden = n === 1;
    step.textContent = n === 1 ? 'Step 1 of 2: your email' : 'Step 2 of 2: about you';
    step.hidden = false;
    button.textContent = n === 1 ? 'Continue' : labelNow();
  };
  let onStep = v('email') && v('firstName') ? 2 : 1;
  showStep(onStep);
  form.addEventListener('intentchange', () => { if (!button.disabled && done.hidden) showStep(onStep); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (onStep === 1) {
      if (!passes(['email'])) return;
      onStep = 2;
      showStep(2);
      form.elements.firstName.focus();
      return;
    }
    if (!passes(['email', 'firstName', 'lastName'])) return;
    const body = {
      firstName: v('firstName'),
      lastName: v('lastName'),
      email: v('email'),
      page: reserving() ? `${location.pathname} (reserve your server, founding sale)` : location.pathname,
      company_website: v('company_website'),
    };
    if (v('phone')) body.phone = v('phone');
    body.smsConsent = form.elements.smsConsent.checked;

    button.disabled = true;
    button.textContent = 'Sending...';
    oops.hidden = true;
    let res;
    try {
      res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`demo request failed: ${res.status}`);
      form.querySelectorAll('[data-optin-hide]').forEach((el) => { el.hidden = true; });
      head.textContent = reserving() ? `Thanks, ${body.firstName}. Your server reservation request is in.` : `Thanks, ${body.firstName}. Your demo request is in.`;
      done.hidden = false;
      head.focus();
    } catch (err) {
      oops.hidden = false;
      button.disabled = false;
      button.textContent = labelNow();
      return;
    }
    // booking is optional: no token or no open times leaves just the thank-you
    try {
      const { bookingToken } = await res.json();
      if (bookingToken) await offerTimes(bookingToken);
    } catch (err) {}
  });

  // the optional booking step, shown under the thank-you
  const book = form.querySelector('[data-book]');
  const pick = book.querySelector('[data-book-pick]');
  const days = book.querySelector('[data-book-days]');
  const times = book.querySelector('[data-book-times]');
  const note = book.querySelector('[data-book-note]');
  const go = book.querySelector('[data-book-go]');
  const bookOops = book.querySelector('[data-book-oops]');
  const booked = book.querySelector('[data-book-done]');
  const eastern = (opts) => new Intl.DateTimeFormat('en-US', { ...opts, timeZone: 'America/New_York' });
  const dayLabel = eastern({ weekday: 'short', month: 'short', day: 'numeric' });
  const timeLabel = eastern({ hour: 'numeric', minute: '2-digit' });
  // the visitor's own clock, so nobody books 11 ET thinking it is 11 where they are
  const localTime = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
  const localZone = (() => {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZoneName: 'longGeneric' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value || '';
    } catch {
      return '';
    }
  })();
  const yours = (start) => {
    const d = new Date(start);
    const mine = localTime.format(d);
    return mine === timeLabel.format(d) ? '' : `${mine} your time${localZone ? `, ${localZone}` : ''}`;
  };
  const withYours = (label, start) => {
    const mine = start ? yours(start) : '';
    return mine ? `${label} (${mine})` : label;
  };
  let token = null;
  let picked = null;

  const chip = (text, onPick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = text;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      b.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      onPick();
    });
    return b;
  };

  const showDay = (slots) => {
    picked = null;
    go.hidden = true;
    times.replaceChildren(...slots.map((s) => chip(`${timeLabel.format(new Date(s.start))} ET`, () => {
      picked = s;
      go.textContent = `Book ${s.label}`;
      go.hidden = false;
      const mine = yours(s.start);
      note.textContent = mine ? `That is ${mine}.` : '';
      note.hidden = !mine;
    })));
  };

  const finish = (when, start) => {
    book.querySelectorAll('h4, .sub').forEach((el) => { el.hidden = true; });
    pick.hidden = true;
    booked.textContent = `Booked: ${withYours(when, start)}. A calendar invite with a Google Meet link is on its way to ${v('email')}.`;
    booked.hidden = false;
    next.hidden = true;
  };

  async function offerTimes(bookingToken, message) {
    token = bookingToken;
    const res = await fetch(`${API}/website/demo-slots`);
    const { slots = [] } = res.ok ? await res.json() : {};
    if (!slots.length) {
      // a time just went and nothing else is open: point them at email instead
      if (!book.hidden) {
        times.replaceChildren();
        days.replaceChildren();
        go.hidden = true;
        note.hidden = true;
        bookOops.hidden = false;
      }
      return;
    }
    const byDay = new Map();
    for (const s of slots) {
      const day = dayLabel.format(new Date(s.start));
      byDay.set(day, [...(byDay.get(day) || []), s]);
    }
    days.replaceChildren(...[...byDay].map(([day, list]) => chip(day, () => showDay(list))));
    days.firstElementChild.click();
    note.textContent = message || '';
    note.hidden = !message;
    bookOops.hidden = true;
    book.hidden = false;
    next.textContent = "None of these work? Skip it, and someone from our team will reach out to set up a time.";
  }

  go.addEventListener('click', async () => {
    const slot = picked;
    go.disabled = true;
    go.textContent = 'Booking...';
    bookOops.hidden = true;
    try {
      const res = await fetch(`${API}/website/demo-book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingToken: token, start: slot.start }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok) return finish(out.label, slot.start);
      if (out.error === 'already_booked') return finish(out.label);
      if (out.error === 'slot_taken') return await offerTimes(token, 'That time just went. Pick another.');
      throw new Error(`demo booking failed: ${res.status}`);
    } catch (err) {
      bookOops.hidden = false;
      go.textContent = `Book ${slot.label}`;
    } finally {
      go.disabled = false;
    }
  });
})();
