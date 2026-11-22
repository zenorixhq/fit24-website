const pages = ['overview', 'schedule', 'members', 'plans'];
const sessions = [
  { name: 'Strength & conditioning', time: '9:00 AM', place: 'Gym floor', coach: 'Rahul Menon', complete: true },
  { name: 'Boxing fundamentals', time: '11:00 AM', place: 'Boxing ring', coach: 'Vikram Das', complete: false },
  { name: 'Group conditioning', time: '5:30 PM', place: 'Group studio', coach: 'Anjali Nair', complete: false }
];
const members = [
  ['Rahul Nambiar', 'Elite', 'Active · Pass FIT24-001'],
  ['Kavya Suresh', 'Prime', 'Renewal due 25 Nov'],
  ['Fahad Rahman', 'Pro', 'Renewal due 27 Nov'],
  ['Vishnu Prasad', 'Elite', 'Active · VIP Pass'],
  ['Dr. Priya Nair', 'Prime', 'Active']
];
const dialog = document.querySelector('#details');
const finish = document.querySelector('#finish');
let selectedSession;

function navigate() {
  const hash = location.hash.slice(1);
  const current = pages.includes(hash) ? hash : 'overview';
  for (const page of pages) {
    const el = document.getElementById(page);
    if (el) el.hidden = page !== current;
    const link = document.querySelector(`nav a[href="#${page}"]`);
    if (link) {
      if (page === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }
  const pageTitle = document.querySelector('#page-title');
  if (pageTitle) pageTitle.textContent = current[0].toUpperCase() + current.slice(1);
  const titleBtn = document.querySelector('.desk-title a');
  if (titleBtn) titleBtn.hidden = current === 'schedule';
}

function renderSessions() {
  const sessionList = document.querySelector('#sessions');
  if (sessionList) {
    sessionList.innerHTML = sessions.map((session, index) =>
      `<div class="desk-row">
        <strong>${session.name}</strong>
        <span>${session.time} · ${session.place} · ${session.coach}</span>
        <span style="color: ${session.complete ? '#10b981' : '#f59e0b'}; font-weight: 600;">${session.complete ? 'Completed' : 'Scheduled'}</span>
        <button class="desk-button" data-session="${index}">Details</button>
      </div>`
    ).join('');
  }
  const completedEl = document.querySelector('#completed');
  if (completedEl) {
    completedEl.textContent = sessions.filter(session => session.complete).length;
  }
  const next = sessions.findIndex(session => !session.complete);
  const card = document.querySelector('.session');
  if (card) {
    card.hidden = next === -1;
    if (next !== -1) {
      const session = sessions[next];
      card.querySelector('h2').textContent = session.name;
      card.querySelector('h2 + p').textContent = `${session.time} · ${session.place} · ${session.coach}`;
      card.querySelector('button').dataset.session = next;
    }
  }
}

function renderMembers(query = '') {
  const list = document.querySelector('#member-list');
  if (!list) return;
  const matches = members.filter(member => member.slice(0, 2).join(' ').toLowerCase().includes(query));
  list.innerHTML = matches.map(member =>
    `<div class="desk-row">
      <strong>${member[0]}</strong>
      <span>${member[1]} Tier</span>
      <span>${member[2]}</span>
    </div>`
  ).join('') || '<p style="padding: 16px 0; color: #888;">No matching members found.</p>';
}

function showDetails(title, body) {
  if (!dialog) return;
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-body').textContent = body;
  dialog.showModal();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-session]');
  if (!button) return;
  selectedSession = sessions[Number(button.dataset.session)];
  if (finish) finish.hidden = selectedSession.complete;
  showDetails(selectedSession.name, `${selectedSession.time} · ${selectedSession.place} · Coach: ${selectedSession.coach} · Status: ${selectedSession.complete ? 'Completed' : 'Scheduled'}`);
});

if (finish) {
  finish.addEventListener('click', () => {
    if (selectedSession) selectedSession.complete = true;
    dialog.close();
    renderSessions();
  });
}

const revBtn = document.querySelector('#revenue');
if (revBtn) {
  revBtn.addEventListener('click', () => {
    if (finish) finish.hidden = true;
    showDetails('Membership Revenue Breakdown', 'Pro (Gym Floor): ₹18,500 · Prime (Gym + Sauna): ₹20,000 · Elite (VIP Recovery + PT): ₹10,000. Total collections: ₹48,500 across 11 payments.');
  });
}

const searchInput = document.querySelector('#member-search');
if (searchInput) {
  searchInput.addEventListener('input', event => renderMembers(event.target.value.trim().toLowerCase()));
}

window.addEventListener('hashchange', navigate);
renderSessions();
renderMembers();
navigate();
