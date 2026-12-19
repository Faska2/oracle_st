import {
  LOGICAL_LEVELS,
  STARTUP_STEPS,
  PARAM_FILES_DATA,
  SHUTDOWN_MODES,
  DICTIONARY_VIEWS,
  TP_STEPS
} from './data.js';

// ==================== MODULE 2: STRUCTURE LOGIQUE ====================
export function initLogicalModule() {
  const dollContainer = document.getElementById('russian-doll-container');
  const detailCard = document.getElementById('logical-detail-card');
  if (!dollContainer || !detailCard) return;

  let activeId = 'tablespace';

  function render() {
    dollContainer.innerHTML = LOGICAL_LEVELS.map((lvl) => {
      const isSelected = lvl.id === activeId;
      return `
        <button data-logical-id="${lvl.id}" class="${lvl.widthClass} block text-left p-3.5 rounded-lg border transition-colors ${
          isSelected
            ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#F1F5F9]'
            : 'border-[#334155] bg-[#1E293B] hover:border-[#475569] text-[#F1F5F9]'
        }">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold">${lvl.name}</div>
              <div class="text-[11px] text-[#94A3B8] mt-0.5">${lvl.subtitle}</div>
            </div>
            <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#0F172A] border border-[#334155] ${
              isSelected ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
            }">
              ${isSelected ? 'Sélectionné' : 'Explorer'}
            </span>
          </div>
        </button>
      `;
    }).join('');

    const current = LOGICAL_LEVELS.find((l) => l.id === activeId) || LOGICAL_LEVELS[0];
    detailCard.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-3">
        <span class="px-2 py-0.5 rounded text-[11px] font-medium bg-[#1E293B] text-[#38BDF8] border border-[#334155]">
          Niveau Logique
        </span>
      </div>
      <h3 class="text-base font-semibold text-[#F1F5F9]">${current.name}</h3>
      <p class="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">${current.summary}</p>
      <div class="mt-4 space-y-2">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Règles clés du cours</div>
        <ul class="space-y-1.5 text-xs text-[#F1F5F9]">
          ${current.rules.map((r) => `<li class="flex items-start gap-2"><span class="text-[#38BDF8] mt-0.5">•</span><span>${r}</span></li>`).join('')}
        </ul>
      </div>
      <div class="mt-4">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">Exemple SQL / Paramètre</div>
        <pre class="font-mono text-xs bg-[#0F172A] border border-[#334155] rounded-md p-3 text-[#38BDF8] overflow-x-auto">${current.sql}</pre>
      </div>
    `;

    dollContainer.querySelectorAll('[data-logical-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.logicalId;
        render();
      });
    });
  }

  render();
}

// ==================== MODULE 3: CYCLE DE VIE ====================
export function initLifecycleModule() {
  const staircaseEl = document.getElementById('startup-staircase');
  const paramViewEl = document.getElementById('param-file-view');
  const shutdownEl = document.getElementById('shutdown-matrix');
  const shutdownBadge = document.getElementById('shutdown-cmd-badge');
  const btnReadOnly = document.getElementById('btn-mode-readonly');
  const btnRestricted = document.getElementById('btn-mode-restricted');

  if (!staircaseEl || !paramViewEl || !shutdownEl) return;

  let activeStep = 3; // OPEN by default
  let extraMode = null; // 'readonly' | 'restricted' | null
  let activeParam = 'pfile';
  let activeShutdown = 'immediate';

  function renderStartup() {
    const current = STARTUP_STEPS[activeStep];
    const stepButtons = STARTUP_STEPS.map((st, idx) => {
      const isActive = idx <= activeStep;
      const isCurrent = idx === activeStep;
      const marginLeft = idx * 12;
      return `
        <button data-startup-step="${idx}" style="margin-left: ${marginLeft}px" class="w-[calc(100%-${marginLeft}px)] text-left p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
          isCurrent
            ? 'bg-[#38BDF8]/10 border-[#38BDF8] text-[#F1F5F9]'
            : isActive
              ? 'bg-[#1E293B] border-[#22C55E]/50 text-[#F1F5F9]'
              : 'bg-[#1E293B]/60 border-[#334155] text-[#94A3B8] hover:border-[#475569]'
        }">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded text-xs font-semibold flex items-center justify-center ${
              isActive ? 'bg-[#22C55E]/20 text-[#22C55E]' : 'bg-[#0F172A] text-[#94A3B8]'
            }">${idx}</span>
            <div>
              <div class="text-xs font-semibold tracking-wide">${st.label}</div>
              <div class="text-[11px] text-[#94A3B8]">${st.title}</div>
            </div>
          </div>
          <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0F172A] border border-[#334155] ${
            isActive ? 'text-[#22C55E]' : 'text-[#94A3B8]'
          }">
            ${isActive ? 'ACTIF' : 'INACTIF'}
          </span>
        </button>
      `;
    }).join('');

    let extraHtml = '';
    if (extraMode === 'readonly') {
      extraHtml = `
        <div class="p-3.5 rounded-lg bg-[#1E293B] border border-[#38BDF8]/50 text-xs">
          <div class="font-semibold text-[#38BDF8] mb-1">Mode Lecture Seule (READ ONLY)</div>
          <div class="text-[#94A3B8] mb-2">Permet d’exécuter des interrogations (SELECT) et des tris sur disque sans modification.</div>
          <pre class="font-mono text-[11px] bg-[#0F172A] border border-[#334155] p-2.5 rounded text-[#38BDF8]">STARTUP MOUNT;\nALTER DATABASE OPEN READ ONLY;</pre>
        </div>
      `;
    } else if (extraMode === 'restricted') {
      extraHtml = `
        <div class="p-3.5 rounded-lg bg-[#1E293B] border border-[#F59E0B]/50 text-xs">
          <div class="font-semibold text-[#F59E0B] mb-1">Mode Accès Restreint (RESTRICTED)</div>
          <div class="text-[#94A3B8] mb-2">Autorise uniquement les utilisateurs ayant le privilège <code class="text-[#F59E0B] font-mono">RESTRICTED SESSION</code>.</div>
          <pre class="font-mono text-[11px] bg-[#0F172A] border border-[#334155] p-2.5 rounded text-[#F59E0B]">STARTUP RESTRICTED;\n-- ou à chaud :\nALTER SYSTEM ENABLE RESTRICTED SESSION;</pre>
        </div>
      `;
    }

    staircaseEl.innerHTML = `
      <div class="space-y-2">${stepButtons}</div>
      <div class="p-4 rounded-lg bg-[#0F172A] border border-[#334155] space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold text-[#22C55E]">État : ${current.label} — ${current.title}</span>
          <div class="flex flex-wrap gap-1.5">
            ${current.activeParts.length
              ? current.activeParts.map((p) => `<span class="px-2 py-0.5 rounded text-[10px] bg-[#1E293B] text-[#F1F5F9] border border-[#334155]">${p}</span>`).join('')
              : '<span class="px-2 py-0.5 rounded text-[10px] bg-[#1E293B] text-[#94A3B8] border border-[#334155]">Aucun composant actif</span>'
            }
          </div>
        </div>
        <p class="text-xs text-[#94A3B8] leading-relaxed">${current.desc}</p>
        <ul class="text-xs text-[#F1F5F9] space-y-1">
          ${current.actions.map((a) => `<li class="flex items-start gap-1.5"><span class="text-[#22C55E]">✓</span><span>${a}</span></li>`).join('')}
        </ul>
        <pre class="font-mono text-xs bg-[#172033] border border-[#334155] rounded-md p-2.5 text-[#38BDF8] overflow-x-auto">${current.sql}</pre>
      </div>
      ${extraHtml}
    `;

    staircaseEl.querySelectorAll('[data-startup-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStep = Number(btn.dataset.startupStep);
        extraMode = null;
        renderStartup();
      });
    });
  }

  btnReadOnly?.addEventListener('click', () => {
    extraMode = extraMode === 'readonly' ? null : 'readonly';
    activeStep = 3;
    renderStartup();
  });

  btnRestricted?.addEventListener('click', () => {
    extraMode = extraMode === 'restricted' ? null : 'restricted';
    activeStep = 3;
    renderStartup();
  });

  function renderParamFile() {
    const data = PARAM_FILES_DATA[activeParam];
    paramViewEl.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <div class="text-sm font-semibold text-[#F1F5F9]">${data.title}</div>
        <span class="px-2 py-0.5 rounded text-[10px] font-medium bg-[#1E293B] text-[#F59E0B] border border-[#334155]">${data.badge}</span>
      </div>
      <ul class="space-y-1.5 text-xs text-[#94A3B8]">
        ${data.points.map((pt) => `<li class="flex items-start gap-2"><span class="text-[#F59E0B]">•</span><span>${pt}</span></li>`).join('')}
      </ul>
      <pre class="font-mono text-[11px] bg-[#0F172A] border border-[#334155] rounded-md p-3 text-[#F1F5F9] overflow-x-auto leading-relaxed">${data.code}</pre>
    `;
  }

  document.querySelectorAll('[data-param-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-param-type]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeParam = btn.dataset.paramType;
      renderParamFile();
    });
  });

  function renderShutdown() {
    const badge = (ok) =>
      ok
        ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">Oui</span>'
        : '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#1E293B] text-[#94A3B8] border border-[#334155]">Non</span>';

    const selected = SHUTDOWN_MODES.find((m) => m.id === activeShutdown) || SHUTDOWN_MODES[1];
    if (shutdownBadge) shutdownBadge.textContent = selected.cmd;

    shutdownEl.innerHTML = `
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left border-collapse">
          <thead>
            <tr class="border-b border-[#334155] text-[#94A3B8]">
              <th class="py-2.5 pr-4 font-semibold">Comportement</th>
              ${SHUTDOWN_MODES.map((m) => `
                <th class="py-2.5 px-3 text-center">
                  <button data-sd-mode="${m.id}" class="px-3 py-1.5 rounded-md font-semibold transition ${
                    m.id === activeShutdown
                      ? 'bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]'
                      : 'bg-[#1E293B] text-[#F1F5F9] border border-[#334155] hover:border-[#475569]'
                  }">
                    ${m.code} — ${m.name}
                  </button>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-[#334155]/70">
            <tr>
              <td class="py-2.5 pr-4 text-[#F1F5F9] font-medium">Permet de nouvelles connexions</td>
              ${SHUTDOWN_MODES.map((m) => `<td class="py-2.5 px-3 text-center">${badge(m.newConn)}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-2.5 pr-4 text-[#F1F5F9] font-medium">Attend la fin des sessions en cours</td>
              ${SHUTDOWN_MODES.map((m) => `<td class="py-2.5 px-3 text-center">${badge(m.waitSessions)}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-2.5 pr-4 text-[#F1F5F9] font-medium">Attend la fin des transactions en cours</td>
              ${SHUTDOWN_MODES.map((m) => `<td class="py-2.5 px-3 text-center">${badge(m.waitTx)}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-2.5 pr-4 text-[#F1F5F9] font-medium">Applique un point de reprise et ferme les fichiers</td>
              ${SHUTDOWN_MODES.map((m) => `<td class="py-2.5 px-3 text-center">${badge(m.checkpointClose)}</td>`).join('')}
            </tr>
          </tbody>
        </table>
      </div>
      <div class="mt-3 p-3 rounded-md bg-[#0F172A] border border-[#334155] text-xs text-[#94A3B8]">
        <span class="font-semibold text-[#38BDF8]">SHUTDOWN ${selected.name} :</span> ${selected.note}
      </div>
    `;

    shutdownEl.querySelectorAll('[data-sd-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeShutdown = btn.dataset.sdMode;
        renderShutdown();
      });
    });
  }

  renderStartup();
  renderParamFile();
  renderShutdown();
}

// ==================== MODULE 4: SÉCURITÉ & PROFILS ====================
export function initSecurityModule(showToast) {
  const builderEl = document.getElementById('security-builder');
  const chainEl = document.getElementById('security-chain-visual');
  const sqlEl = document.getElementById('security-sql-preview');
  const copyBtn = document.getElementById('btn-copy-sql');
  if (!builderEl || !chainEl || !sqlEl) return;

  const state = {
    username: 'Etudiant1',
    password: 'azerty',
    defaultTs: 'ecole_tables',
    tempTs: 'master_temp',
    quota: '2M',
    passwordExpire: true,
    accountUnlock: true,
    roleName: 'developpeur',
    sysPrivs: ['CREATE SESSION', 'CREATE TABLE', 'CREATE VIEW'],
    objPrivSelect: true,
    profileName: 'pass_etud',
    failedAttempts: 3,
    lockTime: '0.00200',
    lifeTime: '0.00300',
    sessionsPerUser: 'UNLIMITED',
    cpuPerCall: '3000',
    idleTime: '10'
  };

  function renderBuilder() {
    builderEl.innerHTML = `
      <!-- 1. Profil -->
      <div class="p-4 rounded-lg bg-[#1E293B] border border-[#334155] space-y-3">
        <div class="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
          1. Profil (Mots de passe &amp; Ressources)
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">Nom du Profil</span>
            <input data-sec="profileName" value="${state.profileName}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">FAILED_LOGIN_ATTEMPTS</span>
            <input data-sec="failedAttempts" type="number" min="1" max="10" value="${state.failedAttempts}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">PASSWORD_LOCK_TIME (j)</span>
            <input data-sec="lockTime" value="${state.lockTime}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">SESSIONS_PER_USER</span>
            <select data-sec="sessionsPerUser" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]">
              <option value="UNLIMITED" ${state.sessionsPerUser === 'UNLIMITED' ? 'selected' : ''}>UNLIMITED</option>
              <option value="1" ${state.sessionsPerUser === '1' ? 'selected' : ''}>1</option>
              <option value="3" ${state.sessionsPerUser === '3' ? 'selected' : ''}>3</option>
            </select>
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">CPU_PER_CALL (1/100s)</span>
            <input data-sec="cpuPerCall" value="${state.cpuPerCall}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">IDLE_TIME (min)</span>
            <input data-sec="idleTime" value="${state.idleTime}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
        </div>
      </div>

      <!-- 2. Rôle & Privilèges -->
      <div class="p-4 rounded-lg bg-[#1E293B] border border-[#334155] space-y-3">
        <div class="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
          2. Rôle &amp; Privilèges (Système vs Objet)
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">Nom du Rôle</span>
            <input data-sec="roleName" value="${state.roleName}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <div class="flex items-end pb-1">
            <label class="inline-flex items-center gap-2 cursor-pointer text-[#F1F5F9]">
              <input type="checkbox" data-sec-check="objPrivSelect" ${state.objPrivSelect ? 'checked' : ''} class="rounded accent-[#38BDF8]" />
              <span>GRANT SELECT ON etudiant.cours</span>
            </label>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 text-xs">
          ${['CREATE SESSION', 'CREATE TABLE', 'CREATE VIEW', 'CREATE PROCEDURE', 'CREATE SEQUENCE'].map((priv) => {
            const checked = state.sysPrivs.includes(priv);
            return `
              <button data-priv="${priv}" class="px-2.5 py-1 rounded-md font-mono text-[11px] border transition ${
                checked
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                  : 'bg-[#0F172A] border-[#334155] text-[#94A3B8] hover:text-[#F1F5F9]'
              }">
                ${checked ? '✓ ' : '+ '}${priv}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 3. Utilisateur -->
      <div class="p-4 rounded-lg bg-[#1E293B] border border-[#334155] space-y-3">
        <div class="text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
          3. Utilisateur (CREATE USER)
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">Utilisateur</span>
            <input data-sec="username" value="${state.username}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">Mot de passe</span>
            <input data-sec="password" value="${state.password}" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]" />
          </label>
          <label class="space-y-1">
            <span class="text-[#94A3B8] text-[11px]">QUOTA ON ${state.defaultTs}</span>
            <select data-sec="quota" class="sec-input w-full px-2.5 py-1.5 rounded-md bg-[#0F172A] border border-[#334155] text-[#F1F5F9] font-mono focus:outline-none focus:border-[#38BDF8]">
              <option value="128K" ${state.quota === '128K' ? 'selected' : ''}>128K</option>
              <option value="2M" ${state.quota === '2M' ? 'selected' : ''}>2M</option>
              <option value="UNLIMITED" ${state.quota === 'UNLIMITED' ? 'selected' : ''}>UNLIMITED</option>
            </select>
          </label>
        </div>
        <div class="flex flex-wrap gap-4 text-xs pt-1">
          <label class="inline-flex items-center gap-2 cursor-pointer text-[#F1F5F9]">
            <input type="checkbox" data-sec-check="passwordExpire" ${state.passwordExpire ? 'checked' : ''} class="rounded accent-[#22C55E]" />
            <span>PASSWORD EXPIRE</span>
          </label>
          <label class="inline-flex items-center gap-2 cursor-pointer text-[#F1F5F9]">
            <input type="checkbox" data-sec-check="accountUnlock" ${state.accountUnlock ? 'checked' : ''} class="rounded accent-[#22C55E]" />
            <span>ACCOUNT ${state.accountUnlock ? 'UNLOCK' : 'LOCK'}</span>
          </label>
        </div>
      </div>
    `;

    builderEl.querySelectorAll('.sec-input').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.dataset.sec] = el.value;
        updateOutputs();
      });
    });
    builderEl.querySelectorAll('[data-sec-check]').forEach((el) => {
      el.addEventListener('change', () => {
        state[el.dataset.secCheck] = el.checked;
        if (el.dataset.secCheck === 'accountUnlock') renderBuilder();
        updateOutputs();
      });
    });
    builderEl.querySelectorAll('[data-priv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.priv;
        if (state.sysPrivs.includes(p)) {
          state.sysPrivs = state.sysPrivs.filter((x) => x !== p);
        } else {
          state.sysPrivs.push(p);
        }
        renderBuilder();
        updateOutputs();
      });
    });
  }

  function updateOutputs() {
    chainEl.innerHTML = `
      <div class="flex items-center justify-between p-2.5 rounded-md bg-[#1E293B] border border-[#334155]">
        <span class="font-semibold text-[#F59E0B]">PROFIL : ${state.profileName}</span>
        <span class="text-[#94A3B8]">${state.failedAttempts} essais · IDLE ${state.idleTime}m</span>
      </div>
      <div class="text-center text-[#94A3B8] text-[11px]">↓ affecté à</div>
      <div class="flex items-center justify-between p-2.5 rounded-md bg-[#1E293B] border border-[#334155]">
        <span class="font-semibold text-[#22C55E]">UTILISATEUR : ${state.username}</span>
        <span class="text-[#94A3B8]">QUOTA ${state.quota} ON ${state.defaultTs}</span>
      </div>
      <div class="text-center text-[#94A3B8] text-[11px]">↑ reçoit le rôle</div>
      <div class="flex items-center justify-between p-2.5 rounded-md bg-[#1E293B] border border-[#334155]">
        <span class="font-semibold text-[#38BDF8]">RÔLE : ${state.roleName}</span>
        <span class="text-[#94A3B8]">${state.sysPrivs.length} priv. système${state.objPrivSelect ? ' + SELECT' : ''}</span>
      </div>
    `;

    const privList = state.sysPrivs.length ? state.sysPrivs.join(', ') : 'CREATE SESSION';
    const sql = `-- 1. Création du Profil (limites mots de passe & ressources)
CREATE PROFILE ${state.profileName} LIMIT
  FAILED_LOGIN_ATTEMPTS ${state.failedAttempts}
  PASSWORD_LOCK_TIME ${state.lockTime}
  PASSWORD_LIFE_TIME ${state.lifeTime}
  SESSIONS_PER_USER ${state.sessionsPerUser}
  CPU_PER_CALL ${state.cpuPerCall}
  IDLE_TIME ${state.idleTime};

-- 2. Création du Rôle et attribution des privilèges
CREATE ROLE ${state.roleName};
GRANT ${privList} TO ${state.roleName};${
      state.objPrivSelect ? `\nGRANT SELECT ON etudiant.cours TO ${state.roleName};` : ''
    }

-- 3. Création de l'Utilisateur et affectation
CREATE USER ${state.username}
  IDENTIFIED BY ${state.password}
  DEFAULT TABLESPACE ${state.defaultTs}
  TEMPORARY TABLESPACE ${state.tempTs}
  QUOTA ${state.quota} ON ${state.defaultTs}${
      state.passwordExpire ? '\n  PASSWORD EXPIRE' : ''
    }
  ACCOUNT ${state.accountUnlock ? 'UNLOCK' : 'LOCK'}
  PROFILE ${state.profileName};

GRANT ${state.roleName} TO ${state.username};`;

    sqlEl.textContent = sql;
  }

  copyBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(sqlEl.textContent);
    showToast('Script SQL copié !');
  });

  renderBuilder();
  updateOutputs();
}

// ==================== MODULE 5: DICTIONNAIRE & TP ====================
export function initDictionaryModule(showToast) {
  const searchInput = document.getElementById('dict-search');
  const filterBtns = document.querySelectorAll('.dict-filter-btn');
  const dictListEl = document.getElementById('dict-list');
  const tpChecklistEl = document.getElementById('tp-checklist');
  const tpBadgeEl = document.getElementById('tp-progress-badge');

  if (!dictListEl || !tpChecklistEl) return;

  let activePrefix = 'ALL_FILTERS';
  let query = '';
  const completedSteps = new Set();

  function renderDict() {
    const filtered = DICTIONARY_VIEWS.filter((v) => {
      const matchPrefix = activePrefix === 'ALL_FILTERS' || v.prefix === activePrefix;
      const q = query.trim().toLowerCase();
      const matchQuery = !q || v.name.toLowerCase().includes(q) || v.desc.toLowerCase().includes(q);
      return matchPrefix && matchQuery;
    });

    if (!filtered.length) {
      dictListEl.innerHTML = `<div class="text-xs text-[#94A3B8] p-4 text-center">Aucune vue trouvée pour « ${query} ».</div>`;
      return;
    }

    dictListEl.innerHTML = filtered
      .map(
        (v) => `
      <div class="p-3 rounded-md bg-[#1E293B] border border-[#334155] hover:border-[#475569] transition flex items-start justify-between gap-3">
        <div>
          <div class="font-mono text-xs font-semibold text-[#38BDF8]">${v.name}</div>
          <div class="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">${v.desc}</div>
        </div>
        <span class="shrink-0 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#0F172A] text-[#94A3B8] border border-[#334155]">
          ${v.prefix}
        </span>
      </div>
    `
      )
      .join('');
  }

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value;
    renderDict();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activePrefix = btn.dataset.prefix;
      renderDict();
    });
  });

  function renderTP() {
    if (tpBadgeEl) {
      tpBadgeEl.textContent = `${completedSteps.size} / ${TP_STEPS.length}`;
    }

    tpChecklistEl.innerHTML = TP_STEPS.map((st) => {
      const done = completedSteps.has(st.id);
      return `
        <div class="p-3 rounded-md border transition ${
          done ? 'bg-[#1E293B] border-[#22C55E]/50' : 'bg-[#1E293B] border-[#334155]'
        }">
          <div class="flex items-start justify-between gap-2">
            <label class="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" data-tp-id="${st.id}" ${done ? 'checked' : ''} class="mt-0.5 rounded accent-[#22C55E]" />
              <div>
                <div class="text-xs font-semibold ${done ? 'text-[#22C55E] line-through opacity-80' : 'text-[#F1F5F9]'}">${st.title}</div>
                <div class="text-[11px] text-[#94A3B8] mt-0.5">${st.desc}</div>
              </div>
            </label>
            <button data-tp-copy="${st.id}" class="shrink-0 px-2 py-1 rounded bg-[#0F172A] hover:border-[#38BDF8] text-[10px] font-medium text-[#38BDF8] border border-[#334155] transition">
              Copier
            </button>
          </div>
          <pre class="mt-2 font-mono text-[11px] bg-[#0F172A] border border-[#334155] rounded p-2.5 text-[#F1F5F9] overflow-x-auto">${st.cmd}</pre>
        </div>
      `;
    }).join('');

    tpChecklistEl.querySelectorAll('[data-tp-id]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = Number(chk.dataset.tpId);
        if (chk.checked) completedSteps.add(id);
        else completedSteps.delete(id);
        renderTP();
      });
    });

    tpChecklistEl.querySelectorAll('[data-tp-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.tpCopy);
        const step = TP_STEPS.find((s) => s.id === id);
        if (step) {
          navigator.clipboard.writeText(step.cmd);
          showToast('Commande TP copiée !');
        }
      });
    });
  }

  renderDict();
  renderTP();
}
