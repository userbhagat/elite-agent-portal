import { tournaments, leaderboard } from './data.js';

// --- State Management ---
let currentState = {
  view: 'home',
  isLoggedIn: false,
  user: JSON.parse(localStorage.getItem('user')) || null,
  selectedTournament: null
};

if (currentState.user) {
  currentState.isLoggedIn = true;
}

const API_BASE = 'http://localhost:3000/api';

// --- DOM Elements ---
const views = {
  home: document.getElementById('home-view'),
  tournaments: document.getElementById('tournaments-view'),
  detail: document.getElementById('detail-view'),
  profile: document.getElementById('profile-view'),
  leaderboard: document.getElementById('leaderboard-view'),
  editProfile: document.getElementById('edit-profile-view'),
  login: document.getElementById('login-view'),
  signup: document.getElementById('signup-view'),
  registration: document.getElementById('registration-view')
};

const navLinks = document.querySelectorAll('.nav-link');
const tournamentGrid = document.getElementById('tournament-grid');
const authButtons = document.getElementById('auth-buttons');
const leaderboardBody = document.getElementById('leaderboard-body');

// --- Navigation ---
function switchView(viewName, params = {}) {
  Object.values(views).forEach(v => {
    if (v) v.classList.add('hidden');
  });

  if (views[viewName]) {
    views[viewName].classList.remove('hidden');
    views[viewName].classList.add('fade-in');
  }

  navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });

  if (viewName === 'tournaments') renderTournaments();
  if (viewName === 'profile') renderProfile();
  if (viewName === 'leaderboard') renderLeaderboard();
  if (viewName === 'editProfile') renderEditProfile();
  if (viewName === 'detail') renderTournamentDetail(params.id);

  currentState.view = viewName;
  window.scrollTo(0, 0);
}

window.switchView = switchView;

// --- Rendering Logic ---
function renderTournaments() {
  tournamentGrid.innerHTML = tournaments.map(t => {
    const progress = Math.round((t.slotsFilled / t.slotsTotal) * 100);
    return `
        <div class="card" onclick="switchView('detail', {id: '${t.id}'})">
            <div class="card-img" style="background-image: url('${t.image}')"></div>
            <div class="card-content">
                <div class="card-header">
                    <h3 class="card-title">${t.title}</h3>
                    <span class="card-badge" style="background: var(${t.color || '--neon-green'})">${t.badge}</span>
                </div>
                
                <div class="match-stats">
                    <div class="stat-item">
                        <span>Prize Pool</span>
                        <span>${t.prizepool}</span>
                    </div>
                    <div class="stat-item">
                        <span>Entry Fee</span>
                        <span style="color: ${t.entry === 'Free' ? 'var(--neon-green)' : 'var(--text-primary)'}">${t.entry}</span>
                    </div>
                </div>

                <div class="progress-container">
                    <div class="progress-info">
                        <span>Slots Filled</span>
                        <span>${t.slotsFilled}/${t.slotsTotal}</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>

                <button class="btn btn-primary" style="width: 100%;" ${t.status === 'closed' ? 'disabled' : ''}>
                    ${t.status === 'closed' ? 'Sold Out' : 'Register Now'}
                </button>
            </div>
        </div>
        `;
  }).join('');
}

function renderLeaderboard() {
  leaderboardBody.innerHTML = leaderboard.map(l => `
        <tr style="border-bottom: 1px solid var(--border);">
            <td style="padding: 1.5rem; font-weight: 900; color: var(--neon-green);">#${l.rank}</td>
            <td style="padding: 1.5rem; font-weight: 600;">${l.name}</td>
            <td style="padding: 1.5rem;">${l.wins} Missions</td>
            <td style="padding: 1.5rem; font-family: 'Orbitron';">${l.earnings}</td>
        </tr>
    `).join('');
}

function renderProfile() {
  if (!currentState.isLoggedIn) {
    switchView('login');
    return;
  }

  const user = currentState.user;
  document.getElementById('prof-username').innerText = user.username;
  document.getElementById('prof-email').innerText = user.email;

  if (user.avatar) {
    document.getElementById('prof-avatar-img').src = user.avatar;
  }

  document.getElementById('prof-bgmi-id').innerText = `ID: ${user.bgmiId || 'Unassigned'}`;
  document.getElementById('prof-bgmi-name').innerText = `IGN: ${user.bgmiName || 'TBA'}`;

  const actionArea = document.getElementById('profile-action-area');
  actionArea.innerHTML = `<button class="btn btn-outline" style="margin-top: 1rem;" onclick="switchView('editProfile')">Modify Dossier</button>`;

  document.getElementById('stat-wins').innerText = user.stats?.wins || 0;
  document.getElementById('stat-losses').innerText = user.stats?.matches || 0;

  const historyList = document.getElementById('history-list');
  if (user.history && user.history.length > 0) {
    historyList.innerHTML = user.history.map(h => `
            <div style="background: var(--bg-glass); border: 1px solid var(--border); padding: 1.5rem; border-radius: 12px; margin-bottom: 1rem; display: flex; justify-content: space-between;">
                <div>
                    <h4 class="font-gaming" style="color: var(--neon-green);">${h.tournament}</h4>
                    <span style="font-size: 0.8rem; color: var(--text-secondary);">Rank achieved: #${h.rank}</span>
                </div>
                <div style="text-align: right;">
                    <span style="display: block; font-weight: 700;">MISSION LOG</span>
                    <span style="color: var(--neon-green);">SUCCESS</span>
                </div>
            </div>
        `).join('');
  } else {
    historyList.innerHTML = '<div style="text-align: center; padding: 4rem; opacity: 0.5;">NO RECENT DEPLOYMENTS FOUND.</div>';
  }
}

function renderEditProfile() {
  if (!currentState.user) return;
  document.getElementById('edit-username').value = currentState.user.username;
  document.getElementById('edit-bgmi-name').value = currentState.user.bgmiName || '';
  document.getElementById('edit-avatar').value = currentState.user.avatar || '';
}

function renderTournamentDetail(id) {
  const t = tournaments.find(x => x.id === id);
  if (!t) return;

  currentState.selectedTournament = t;
  const detailContent = document.getElementById('tourney-detail-content');

  detailContent.innerHTML = `
        <div style="max-width: 800px; margin: 0 auto; padding-top: 5rem;">
            <div style="background: url('${t.image}') center/cover; height: 350px; border-radius: 20px; border: 1px solid var(--neon-green); margin-bottom: 3rem; position: relative;">
                <div style="position: absolute; inset: 0; background: linear-gradient(transparent, var(--bg-dark));"></div>
                <div style="position: absolute; bottom: 2rem; left: 2rem;">
                    <span class="card-badge" style="background: var(${t.color})">${t.badge}</span>
                    <h1 class="font-gaming" style="font-size: 3rem; margin-top: 1rem;">${t.title}</h1>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4rem;">
                <div>
                    <h3 class="font-gaming" style="color: var(--neon-green); margin-bottom: 1.5rem;">Briefing</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 2rem;">${t.description}</p>
                    
                    <h3 class="font-gaming" style="color: var(--neon-green); margin-bottom: 1.5rem;">Rules of Engagement</h3>
                    <ul style="color: var(--text-secondary); padding-left: 1rem;">
                        <li style="margin-bottom: 0.8rem;">Agents must be Grade 18+.</li>
                        <li style="margin-bottom: 0.8rem;">Advanced targeting systems (Hacks) result in instant termination.</li>
                        <li style="margin-bottom: 0.8rem;">Operational delay: 5 minutes.</li>
                    </ul>
                </div>

                <div style="background: var(--bg-card); padding: 2.5rem; border-radius: 20px; border: 1px solid var(--border); height: fit-content;">
                    <div style="margin-bottom: 2rem;">
                        <span style="font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase;">Engagement Prize</span>
                        <div style="font-size: 2.5rem; font-family: 'Orbitron'; color: var(--neon-green);">${t.prizepool}</div>
                    </div>
                    <div style="margin-bottom: 2rem;">
                        <span style="font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase;">Entry Fee</span>
                        <div style="font-size: 1.5rem; font-family: 'Orbitron';">${t.entry}</div>
                    </div>
                    <button class="btn btn-primary" style="width: 100%; padding: 1.2rem;" onclick="switchView('registration')">
                        ${t.status === 'closed' ? 'Roster Full' : 'Join Mission'}
                    </button>
                    <p style="text-align: center; margin-top: 1.5rem; font-size: 0.75rem; color: var(--text-secondary);">Limited slots remaining for deployment.</p>
                </div>
            </div>
        </div>
    `;
}

// --- Auth UI Sync ---
function updateAuthUI() {
  if (currentState.isLoggedIn) {
    authButtons.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1.5rem;">
                <span class="font-gaming" style="color: var(--neon-green); font-size: 0.8rem;">${currentState.user.username}</span>
                <button class="btn btn-outline" id="logout-btn" style="padding: 0.4rem 1rem; border-radius: 5px;">Abort</button>
            </div>
        `;
    document.getElementById('logout-btn').addEventListener('click', () => {
      localStorage.removeItem('user');
      location.reload();
    });
  } else {
    authButtons.innerHTML = `
            <button class="btn btn-outline" id="login-btn">Login</button>
            <button class="btn btn-primary" id="signup-btn" style="margin-left: 1rem;">Apply</button>
        `;
    document.getElementById('login-btn').addEventListener('click', () => switchView('login'));
    document.getElementById('signup-btn').addEventListener('click', () => switchView('signup'));
  }
}

// --- Event Listeners ---
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-pass').value;
  const errorEl = document.getElementById('login-error');

  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.error) errorEl.innerText = data.error;
    else {
      currentState.isLoggedIn = true;
      currentState.user = data.user;
      localStorage.setItem('user', JSON.stringify(data.user));
      updateAuthUI();
      switchView('profile');
    }
  } catch (err) { errorEl.innerText = 'Server down.'; }
});

document.getElementById('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('signup-username').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-pass').value;
  const bgmiId = document.getElementById('signup-bgmi-id').value;
  const errorEl = document.getElementById('signup-error');

  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, bgmiId })
    });
    const data = await res.json();
    if (data.error) errorEl.innerText = data.error;
    else {
      currentState.isLoggedIn = true;
      currentState.user = data.user;
      localStorage.setItem('user', JSON.stringify(data.user));
      updateAuthUI();
      switchView('profile');
    }
  } catch (err) { errorEl.innerText = 'Server down.'; }
});

document.getElementById('edit-profile-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('edit-username').value;
  const bgmiName = document.getElementById('edit-bgmi-name').value;
  const avatar = document.getElementById('edit-avatar').value;

  try {
    const res = await fetch(`${API_BASE}/profile/update/${currentState.user.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, bgmiName, avatar, email: currentState.user.email })
    });
    const data = await res.json();
    if (!data.error) {
      currentState.user = data.user;
      localStorage.setItem('user', JSON.stringify(data.user));
      updateAuthUI();
      switchView('profile');
    }
  } catch (err) { console.error('Update failed'); }
});

document.getElementById('reg-form').addEventListener('submit', (e) => {
  e.preventDefault();
  alert('Roster Confirmed. Good luck on the field, Agent.');
  switchView('tournaments');
});

// --- Countdown Logic ---
let countdownDate = new Date().getTime() + (3 * 24 * 60 * 60 * 1000);

function updateTimer() {
  const now = new Date().getTime();
  const distance = countdownDate - now;

  const d = Math.floor(distance / (1000 * 60 * 60 * 24));
  const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((distance % (1000 * 60)) / 1000);

  const daysEl = document.getElementById('days');
  if (daysEl) {
    daysEl.innerText = d.toString().padStart(2, '0');
    document.getElementById('hours').innerText = h.toString().padStart(2, '0');
    document.getElementById('minutes').innerText = m.toString().padStart(2, '0');
    document.getElementById('seconds').innerText = s.toString().padStart(2, '0');
  }
}

setInterval(updateTimer, 1000);

// --- Listeners for Nav ---
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(e.target.dataset.view);
  });
});

document.getElementById('go-signup').addEventListener('click', (e) => {
  e.preventDefault();
  switchView('signup');
});

// --- Init ---
updateAuthUI();
switchView('home');
updateTimer();
