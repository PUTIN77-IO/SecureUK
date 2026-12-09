'use strict';

const toolNames = {
  phone: 'Phone Number Security Check',
  lottery: 'Lottery Ticket Verification',
  email: 'Email Security Check',
  friend: "Friend's Phone Security Check",
  finance: 'Financial Identity Security Check',
};

const countryCodes = [
  ['United States (+1)', '+1'],
  ['United Kingdom (+44)', '+44'],
  ['Canada (+1)', '+1'],
  ['Australia (+61)', '+61'],
  ['India (+91)', '+91'],
  ['Germany (+49)', '+49'],
];

const recommendations = {
  phone: [
    'Use a carrier account PIN and port-out lock.',
    'Use app-based or passkey MFA instead of SMS where available.',
    'Be cautious of unexpected verification-code requests.',
  ],
  friend: [
    'Ask the phone owner to use their carrier’s account PIN and port-out lock.',
    'Prefer passkeys or app-based MFA to SMS.',
    'Do not share one-time verification codes.',
  ],
  email: [
    'Change reused passwords on the affected accounts.',
    'Enable multifactor authentication or passkeys.',
    'Review account recovery options and recent sign-ins.',
  ],
  lottery: [
    'Check the ticket only through the lottery provider’s official website or retailer.',
    'Do not share barcodes or redemption codes with anyone.',
    'Follow the provider’s in-person validation and claim process.',
  ],
  finance: [
    'Turn on transaction and login alerts with your bank.',
    'Use a unique password and multifactor authentication.',
    'Contact your bank using the number on your card or its official website if you spot suspicious activity.',
  ],
};

const resultDetails = {
  phone: {
    findings: 'No exposure lookup was performed.',
    risk: 'Unknown — no live data source is connected.',
    source: 'Local security guidance; no external source.',
    limitations: 'Phone format validation cannot establish whether a number appears in exposure records.',
  },
  friend: {
    findings: 'No exposure lookup was performed. Consent confirmation was provided.',
    risk: 'Unknown — no live data source is connected.',
    source: 'Local security guidance; no external source.',
    limitations: 'No identity or exposure data was accessed. The phone owner should run any future live check themselves.',
  },
  email: {
    findings: 'No breach lookup was performed.',
    risk: 'Unknown — no live data source is connected.',
    source: 'Local security guidance; no external source.',
    limitations: 'Email format validation does not indicate whether an address appears in a breach.',
  },
  lottery: {
    findings: 'Not verified. SecureCheck has no authorized lottery data connection.',
    risk: 'Requires confirmation by the official lottery provider.',
    source: 'No lottery provider contacted; local interface only.',
    limitations: 'Ticket authenticity or winnings cannot be determined here. Never share redemption codes.',
  },
  finance: {
    findings: 'Guidance assessment only; no financial accounts were accessed.',
    risk: 'Review your selected security practices; this is not a fraud determination.',
    source: 'General security guidance; no bank or bureau data.',
    limitations: 'This questionnaire cannot guarantee an account is safe or detect financial fraud.',
  },
};

const icons = {
  arrowRight: '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>',
  arrowUpRight: '<path d="M7 17 17 7"></path><path d="M7 7h10v10"></path>',
  check: '<path d="m5 12 4 4L19 6"></path>',
  close: '<path d="m18 6-12 12"></path><path d="m6 6 12 12"></path>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path><path d="M12 15V3"></path>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>',
  menu: '<path d="M4 6h16"></path><path d="M4 12h16"></path><path d="M4 18h16"></path>',
  shieldAlert: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11"></path><path d="M12 8v4"></path><path d="M12 16h.01"></path>',
};

function icon(name, size, className = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true">${icons[name]}</svg>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

const header = document.querySelector('header');
const home = document.querySelector('#home');
const headerAction = header?.querySelector('button:not([aria-label])');
const menuButton = header?.querySelector('button[aria-label="Toggle navigation"]');

function closeMobileMenu() {
  const menu = document.querySelector('[data-mobile-menu]');
  if (menu) menu.remove();
  if (menuButton) {
    menuButton.innerHTML = icon('menu', 24);
    menuButton.setAttribute('aria-expanded', 'false');
  }
}

function toggleMobileMenu() {
  if (!header || !menuButton) return;
  const currentMenu = document.querySelector('[data-mobile-menu]');
  if (currentMenu) {
    closeMobileMenu();
    return;
  }

  const menu = document.createElement('nav');
  menu.dataset.mobileMenu = '';
  menu.className = 'grid gap-1 border-t border-slate-100 bg-white px-5 py-3 text-sm font-medium md:hidden';
  menu.innerHTML = [
    ['Security tools', '#tools'],
    ['How it works', '#how-it-works'],
    ['Privacy', '#privacy'],
    ['FAQ', '#faq'],
  ].map(([label, href]) => `<a class="rounded-lg p-3" href="${href}">${label}</a>`).join('');
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMobileMenu();
  });
  header.append(menu);
  menuButton.innerHTML = icon('close', 24);
  menuButton.setAttribute('aria-expanded', 'true');
}

const modalState = {
  tool: null,
  storageConsent: false,
  friendConsent: false,
  country: '+1',
  phone: '',
  email: '',
  ticket: '',
  provider: '',
  drawDate: '',
  answers: { mfa: '', alerts: '', freeze: '' },
};

function rememberFormValues(form) {
  const value = (name) => form.querySelector(`[name="${name}"]`)?.value ?? '';
  modalState.storageConsent = form.elements.storageConsent.checked;
  modalState.friendConsent = form.elements.friendConsent?.checked ?? modalState.friendConsent;
  modalState.country = value('country');
  modalState.phone = value('phone');
  modalState.email = value('email');
  modalState.ticket = value('ticket');
  modalState.provider = value('provider');
  modalState.drawDate = value('drawDate');
  for (const field of ['mfa', 'alerts', 'freeze']) {
    modalState.answers[field] = value(field);
  }
}

function fieldValue(name, value) {
  return `value="${escapeHtml(value)}"`;
}

function fieldMarkup(tool) {
  if (tool === 'phone' || tool === 'friend') {
    const countries = countryCodes.map(([label, code]) =>
      `<option value="${code}"${modalState.country === code ? ' selected' : ''}>${label}</option>`
    ).join('');
    return `${tool === 'friend' ? '<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950">Only continue with the phone owner’s permission. This check will not search for or reveal someone’s identity.</div>' : ''}
      <label class="block text-sm font-semibold text-ink">Phone number
        <div class="mt-2 grid grid-cols-[minmax(150px,.8fr)_1.2fr] gap-2">
          <select name="country" aria-label="Country calling code" class="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">${countries}</select>
          <input name="phone" ${fieldValue('phone', modalState.phone)} inputmode="tel" autocomplete="tel-national" placeholder="Phone number" class="min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-sm">
        </div>
      </label>
      ${tool === 'friend' ? `<label class="flex items-start gap-3 text-sm leading-6 text-slate-600"><input name="friendConsent" type="checkbox" ${modalState.friendConsent ? 'checked' : ''} class="mt-1 h-4 w-4 accent-brand">I have my friend’s permission to use this tool on their behalf.</label>` : ''}`;
  }

  if (tool === 'email') {
    return `<label class="block text-sm font-semibold text-ink">Email address<input name="email" type="email" autocomplete="email" ${fieldValue('email', modalState.email)} placeholder="you@example.com" class="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"></label>`;
  }

  if (tool === 'lottery') {
    return `<label class="block text-sm font-semibold text-ink">Lottery provider
        <select name="provider" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <option value="">Select a provider</option>
          <option value="Powerball"${modalState.provider === 'Powerball' ? ' selected' : ''}>Powerball (official site)</option>
          <option value="Mega Millions"${modalState.provider === 'Mega Millions' ? ' selected' : ''}>Mega Millions (official site)</option>
          <option value="Other"${modalState.provider === 'Other' ? ' selected' : ''}>Other / local lottery</option>
        </select>
      </label>
      <label class="block text-sm font-semibold text-ink">Draw date<input name="drawDate" type="date" ${fieldValue('drawDate', modalState.drawDate)} class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"></label>
      <label class="block text-sm font-semibold text-ink">Ticket numbers (not barcode or claim code)<input name="ticket" ${fieldValue('ticket', modalState.ticket)} placeholder="Enter draw numbers only" class="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"></label>
      <p class="text-xs leading-5 text-slate-500">This check does not contact a lottery. Keep ticket barcodes and redemption codes private; verify through the provider’s official site.</p>`;
  }

  if (tool === 'finance') {
    const questions = [
      ['mfa', 'Do you use multifactor authentication for banking?'],
      ['alerts', 'Are transaction alerts enabled?'],
      ['freeze', 'Do you know how to contact your bank using an official channel?'],
    ];
    return `<div class="space-y-4">${questions.map(([name, prompt]) => `
      <label class="block text-sm font-semibold text-ink">${prompt}
        <select name="${name}" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <option value="">Choose an answer</option>
          <option value="yes"${modalState.answers[name] === 'yes' ? ' selected' : ''}>Yes</option>
          <option value="no"${modalState.answers[name] === 'no' ? ' selected' : ''}>No</option>
          <option value="unsure"${modalState.answers[name] === 'unsure' ? ' selected' : ''}>Not sure</option>
        </select>
      </label>`).join('')}
      <p class="text-xs leading-5 text-slate-500">Never enter account/card numbers, PINs, CVVs, passwords, or banking credentials.</p>
    </div>`;
  }

  return '';
}

function modalShell(tool) {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-sm';
  overlay.dataset.securecheckModal = '';
  overlay.setAttribute('role', 'presentation');
  overlay.innerHTML = `<section role="dialog" aria-modal="true" aria-labelledby="tool-title" class="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
    <div class="mb-6 flex items-start justify-between gap-4">
      <div><p class="text-xs font-bold uppercase tracking-[.16em] text-brand">SecureCheck tool</p><h2 id="tool-title" class="mt-2 text-2xl font-bold tracking-tight text-ink">${toolNames[tool]}</h2></div>
      <button type="button" data-close-modal class="rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Close tool">${icon('close', 20)}</button>
    </div>
    <div data-modal-content></div>
  </section>`;
  overlay.addEventListener('mousedown', (event) => {
    if (event.target === overlay) overlay.remove();
  });
  overlay.querySelector('[data-close-modal]').addEventListener('click', () => overlay.remove());
  document.body.append(overlay);
  return overlay;
}

function openTool(tool) {
  if (!toolNames[tool]) return;
  document.querySelector('[data-securecheck-modal]')?.remove();
  modalState.tool = tool;
  modalState.storageConsent = false;
  modalState.friendConsent = false;
  modalState.country = '+1';
  modalState.phone = '';
  modalState.email = '';
  modalState.ticket = '';
  modalState.provider = '';
  modalState.drawDate = '';
  modalState.answers = { mfa: '', alerts: '', freeze: '' };
  const overlay = modalShell(tool);
  renderForm(overlay, tool);
}

function renderForm(overlay, tool, error = '') {
  const content = overlay.querySelector('[data-modal-content]');
  content.innerHTML = `<form data-tool-form class="space-y-5">
    ${fieldMarkup(tool)}
    ${error ? `<p role="alert" class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">${escapeHtml(error)}</p>` : ''}
    <label class="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm leading-6 text-slate-600">
      <input name="storageConsent" type="checkbox" ${modalState.storageConsent ? 'checked' : ''} class="mt-1 h-4 w-4 accent-brand">
      I consent to securely storing the information entered in this check for the future security
    </label>
    <button type="submit" class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60">
      <span data-submit-label>${tool === 'finance' ? 'Get my guidance' : tool === 'lottery' ? 'View verification guidance' : 'Run security check'}</span>${icon('arrowRight', 17)}
    </button>
  </form>`;

  const form = content.querySelector('[data-tool-form]');
  form.addEventListener('input', () => rememberFormValues(form));
  form.addEventListener('change', () => rememberFormValues(form));
  form.addEventListener('submit', (event) => submitToolForm(event, overlay, tool));
}

function validateToolForm(tool, form) {
  const phone = form.elements.phone?.value ?? '';
  const email = form.elements.email?.value ?? '';
  if ((tool === 'phone' || tool === 'friend') && phone.replace(/\D/g, '').length < 7) {
    return 'Enter a valid phone number with at least 7 digits.';
  }
  if (tool === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Enter a valid email address.';
  }
  if (tool === 'friend' && !form.elements.friendConsent.checked) {
    return 'Please confirm you have your friend’s permission before continuing.';
  }
  if (tool === 'lottery' && (!form.elements.provider.value || !form.elements.drawDate.value || form.elements.ticket.value.trim().length < 3)) {
    return 'Choose a provider and draw date, then enter the ticket details needed by its official checker.';
  }
  return '';
}

function buildSubmission(tool, reference, form) {
  return {
    reference,
    checkedAt: new Date().toISOString(),
    tool,
    phone: tool === 'phone' || tool === 'friend' ? `${form.elements.country.value} ${form.elements.phone.value}` : '',
    email: tool === 'email' ? form.elements.email.value : '',
    lottery: tool === 'lottery' ? {
      provider: form.elements.provider.value,
      drawDate: form.elements.drawDate.value,
      ticket: form.elements.ticket.value,
    } : null,
    finance: tool === 'finance' ? {
      mfa: form.elements.mfa.value,
      alerts: form.elements.alerts.value,
      freeze: form.elements.freeze.value,
    } : null,
    consent: form.elements.storageConsent.checked,
  };
}

async function submitToolForm(event, overlay, tool) {
  event.preventDefault();
  const form = event.currentTarget;
  rememberFormValues(form);
  const validationError = validateToolForm(tool, form);
  if (validationError) {
    renderForm(overlay, tool, validationError);
    return;
  }

  const reference = `SC-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const submission = buildSubmission(tool, reference, form);
  if (submission.consent) {
    const submitButton = form.querySelector('button[type="submit"]');
    const submitLabel = form.querySelector('[data-submit-label]');
    submitButton.disabled = true;
    submitLabel.textContent = 'Saving securely...';
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || 'Private storage is unavailable.');
      }
    } catch (error) {
      renderForm(overlay, tool, error instanceof Error ? error.message : 'Unable to save your submission.');
      return;
    }
  }

  renderResult(overlay, tool, reference, submission.consent);
}

function renderResult(overlay, tool, reference, storageConsent) {
  const result = {
    reference,
    checkedAt: new Date().toLocaleString(),
    type: toolNames[tool],
    ...resultDetails[tool],
    actions: recommendations[tool],
  };
  const content = overlay.querySelector('[data-modal-content]');
  content.innerHTML = `<div class="space-y-5">
    <div class="rounded-2xl border border-blue-200 bg-blue-50 p-4">
      <div class="flex items-center gap-2 font-semibold text-blue-950">${icon('shieldAlert', 18)}${tool === 'lottery' ? 'Official confirmation required' : 'No live check performed'}</div>
      <p class="mt-2 text-sm leading-6 text-blue-900">${result.findings}</p>
    </div>
    <div class="grid gap-3 text-sm sm:grid-cols-2">
      <div class="rounded-xl bg-slate-50 p-3"><span class="text-xs font-semibold uppercase tracking-wide text-slate-500">Risk indicator</span><p class="mt-1 leading-5 text-ink">${result.risk}</p></div>
      <div class="rounded-xl bg-slate-50 p-3"><span class="text-xs font-semibold uppercase tracking-wide text-slate-500">Reference</span><p class="mt-1 font-mono text-ink">${result.reference}</p></div>
    </div>
    <div><h3 class="font-semibold text-ink">Recommended next steps</h3><ul class="mt-2 space-y-2">${result.actions.map((action) => `<li class="flex gap-2 text-sm leading-6 text-slate-600">${icon('check', 17, 'mt-1 shrink-0 text-emerald-600')}${action}</li>`).join('')}</ul></div>
    <details class="rounded-xl border border-slate-200 p-4 text-sm">
      <summary class="cursor-pointer font-semibold text-ink">Report details &amp; limitations</summary>
      <p class="mt-3 leading-6 text-slate-600">${result.limitations}</p>
      <p class="mt-2 text-slate-500">Data source: ${result.source}<br>Checked: ${escapeHtml(result.checkedAt)}</p>
    </details>
    ${tool === 'lottery' ? `<a class="inline-flex items-center gap-1 text-sm font-semibold text-brand underline" href="${resultLotteryUrl()}" target="_blank" rel="noreferrer">Visit the official lottery source ${icon('arrowUpRight', 14)}</a>` : ''}
    <div class="flex flex-wrap gap-3">
      <button type="button" data-download-report class="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-dark">${icon('download', 16)}Download report</button>
      <button type="button" data-start-another class="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-ink hover:bg-slate-50">Start another check</button>
    </div>
    <p class="text-xs leading-5 text-slate-500">This report is generated locally. Do not treat this guidance as a live verification. Information is saved only if you explicitly gave storage consent.</p>
  </div>`;

  content.querySelector('[data-download-report]').addEventListener('click', () => downloadReport(result, storageConsent));
  content.querySelector('[data-start-another]').addEventListener('click', () => renderForm(overlay, tool));
}

function resultLotteryUrl() {
  if (modalState.provider === 'Powerball') return 'https://www.powerball.com/';
  if (modalState.provider === 'Mega Millions') return 'https://www.megamillions.com/';
  return 'https://www.usa.gov/state-lottery';
}

function downloadReport(result, storageConsent) {
  const report = [
    'SECURECHECK SECURITY REPORT',
    `Reference: ${result.reference}`,
    `Date and time: ${result.checkedAt}`,
    `Check type: ${result.type}`,
    `Findings: ${result.findings}`,
    `Risk indicators: ${result.risk}`,
    `Recommended actions: ${result.actions.join('; ')}`,
    `Data source: ${result.source}`,
    `Verification limitations: ${result.limitations}`,
    `Privacy: This report was generated in your browser. ${storageConsent ? 'You consented to sending the submitted check data to the configured private storage destination.' : 'Submitted values were not sent to private storage.'}`,
  ].join('\n');
  const link = document.createElement('a');
  const objectUrl = URL.createObjectURL(new Blob([report], { type: 'text/plain' }));
  link.href = objectUrl;
  link.download = `${result.reference}.txt`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

headerAction?.addEventListener('click', () => openTool('email'));
menuButton?.addEventListener('click', toggleMobileMenu);

home?.addEventListener('click', (event) => {
  const button = event.target.closest('article button');
  if (!button || button.textContent.trim() !== 'Check now') return;

  const title = button.closest('article')?.querySelector('h3')?.textContent.trim();
  const tool = Object.keys(toolNames).find((key) => toolNames[key] === title);
  if (tool) openTool(tool);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    document.querySelector('[data-securecheck-modal]')?.remove();
    closeMobileMenu();
  }
});
