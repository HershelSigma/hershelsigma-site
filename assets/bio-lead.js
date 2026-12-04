// the bio-link forms (preston.html: email and message, start.html: floor size), posted to the api,
// which files the contact in the Hershel Sigma HighLevel and emails the team
(() => {
  const form = document.querySelector('[data-bio-lead]');
  if (!form) return;
  const ENDPOINT = 'https://api.hershelsigma.ai/public/bio-lead';
  const button = form.querySelector('button[type="submit"]');
  const label = button.textContent;
  const oops = form.querySelector('[data-oops]');
  const done = document.querySelector('[data-done]');
  const phone = form.elements.phone;

  // (XXX) XXX-XXXX as they type; a leading US 1 is dropped
  const format = (raw) => {
    let d = raw.replace(/\D/g, '');
    if (d.length === 11 && d[0] === '1') d = d.slice(1);
    d = d.slice(0, 10);
    if (d.length < 4) return d.length ? `(${d}` : '';
    if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  };
  phone.addEventListener('input', () => { phone.value = format(phone.value); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const digits = phone.value.replace(/\D/g, '');
    if (digits.length !== 10) {
      phone.setCustomValidity('Enter a 10-digit phone number');
      phone.reportValidity();
      phone.addEventListener('input', () => phone.setCustomValidity(''), { once: true });
      return;
    }
    const body = {
      name: form.elements.name.value.trim(),
      phone: digits,
      // a field the page does not have stays undefined, so it is left out of the JSON
      email: form.elements.email?.value.trim(),
      message: form.elements.message?.value.trim(),
      size: form.querySelector('input[name="size"]:checked')?.value,
      page: location.pathname + location.search,
      company_website: form.elements.company_website.value.trim(),
    };
    button.disabled = true;
    button.textContent = 'Sending...';
    oops.hidden = true;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`bio lead failed: ${res.status}`);
      form.hidden = true;
      done.hidden = false;
      done.querySelector('[tabindex]').focus();
    } catch (err) {
      oops.hidden = false;
      button.disabled = false;
      button.textContent = label;
    }
  });
})();
