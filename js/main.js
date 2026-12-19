import { ORACLE_NODES, PROCESS_FLOWS, QUERY_SIMULATIONS } from './data.js';
import { OracleArchitecture3D } from './architecture3d.js';
import {
  initLogicalModule,
  initLifecycleModule,
  initSecurityModule,
  initDictionaryModule
} from './simulators.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
  }

  // ==================== INSPECTOR RENDERER ====================
  const inspectorContent = document.getElementById('inspector-content');
  const hoverTooltip = document.getElementById('hover-tooltip');
  const tooltipTitle = document.getElementById('tooltip-title');
  const tooltipSub = document.getElementById('tooltip-sub');
  const simCaptionBar = document.getElementById('sim-caption-bar');
  const simStepTitle = document.getElementById('sim-step-title');
  const simStepDesc = document.getElementById('sim-step-desc');

  function renderDefaultInspector() {
    if (!inspectorContent) return;
    inspectorContent.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-2 py-0.5 rounded text-[11px] font-medium bg-[#1E293B] text-[#38BDF8] border border-[#334155]">
            Inspecteur Oracle 3D
          </span>
        </div>
        <div>
          <h2 class="text-base font-semibold text-[#F1F5F9] leading-snug">
            Architecture Oracle Interactive
          </h2>
          <p class="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
            Cliquez sur un composant de la scène 3D (<span class="text-[#F1F5F9] font-medium">Mémoire SGA/PGA</span>,
            <span class="text-[#F1F5F9] font-medium">Processus d'arrière-plan</span> ou
            <span class="text-[#F1F5F9] font-medium">Stockage physique</span>) pour consulter sa définition, son rôle clé et ses commandes SQL.
          </p>
        </div>

        <div class="p-3.5 rounded-md bg-[#0F172A] border border-[#334155] space-y-2 text-xs">
          <div class="font-semibold text-[#F1F5F9] flex items-center gap-1.5">
            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#38BDF8]"></i>
            <span>Animations en direct</span>
          </div>
          <ul class="text-[#94A3B8] space-y-1.5 leading-relaxed">
            <li>• Cliquez sur <strong class="text-[#F59E0B] font-medium">DBWn, LGWR, CKPT, SMON, PMON</strong> ou <strong class="text-[#F59E0B] font-medium">ARCn</strong> pour animer le flux de paquets en 3D.</li>
            <li>• Utilisez la barre d'outils en haut pour simuler <strong class="text-[#38BDF8] font-medium">SELECT</strong> ou <strong class="text-[#F59E0B] font-medium">UPDATE + COMMIT</strong>.</li>
          </ul>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderNodeInspector(node, arch3d) {
    if (!inspectorContent || !node) return;
    const badgeColor =
      node.category === 'process'
        ? 'bg-[#1E293B] text-[#F59E0B] border-[#334155]'
        : node.category === 'storage'
          ? 'bg-[#1E293B] text-[#22C55E] border-[#334155]'
          : node.category === 'client'
            ? 'bg-[#1E293B] text-[#94A3B8] border-[#334155]'
            : 'bg-[#1E293B] text-[#38BDF8] border-[#334155]';

    inspectorContent.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2 py-0.5 rounded text-[11px] font-medium border ${badgeColor}">
            ${node.badge}
          </span>
          <button id="btn-inspector-home" class="text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] transition">
            Vue générale
          </button>
        </div>

        <h2 class="text-base font-semibold text-[#F1F5F9] leading-snug">${node.title}</h2>

        <div class="p-3 rounded-md bg-[#1E293B] border border-[#334155]">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1">Définition simple</div>
          <p class="text-xs text-[#F1F5F9] leading-relaxed">${node.summary}</p>
        </div>

        <div class="p-3 rounded-md bg-[#1E293B] border border-[#334155]">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1">Rôle clé</div>
          <p class="text-xs text-[#94A3B8] leading-relaxed">${node.role}</p>
        </div>

        <div>
          <div class="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">Paramètres / Commandes SQL</div>
          <pre class="font-mono text-[11px] bg-[#0F172A] border border-[#334155] rounded-md p-3 text-[#38BDF8] overflow-x-auto leading-relaxed">${node.sql.join('\n')}</pre>
        </div>

        ${
          node.simulatable
            ? `<button id="btn-sim-node-action" data-flow="${node.simulatable}" class="w-full h-9 px-4 rounded-md bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] text-xs font-semibold flex items-center justify-center gap-2 transition">
                <i data-lucide="play" class="w-3.5 h-3.5"></i>
                <span>Simuler l'action (${node.simulatable.toUpperCase()})</span>
              </button>`
            : ''
        }
      </div>
    `;

    document.getElementById('btn-inspector-home')?.addEventListener('click', () => {
      arch3d.resetCamera();
      renderDefaultInspector();
    });

    document.getElementById('btn-sim-node-action')?.addEventListener('click', (e) => {
      const flowId = e.currentTarget.dataset.flow;
      if (PROCESS_FLOWS[flowId]) {
        arch3d.playFlow(PROCESS_FLOWS[flowId]);
      }
    });

    if (window.lucide) window.lucide.createIcons();
  }

  // ==================== 3D SCENE INIT ====================
  const threeContainer = document.getElementById('three-container');
  const arch3d = new OracleArchitecture3D(threeContainer, {
    onNodeSelect: (id, node) => {
      renderNodeInspector(node, arch3d);
      // If user clicked a background process directly in 3D, trigger its live flow!
      if (PROCESS_FLOWS[id]) {
        arch3d.playFlow(PROCESS_FLOWS[id]);
      }
    },
    onNodeHover: (id, clientX, clientY) => {
      if (!hoverTooltip) return;
      if (!id || !ORACLE_NODES[id]) {
        hoverTooltip.classList.add('hidden');
        return;
      }
      const node = ORACLE_NODES[id];
      tooltipTitle.textContent = node.title;
      tooltipSub.textContent = node.summary;
      hoverTooltip.style.left = `${Math.min(clientX + 14, window.innerWidth - 260)}px`;
      hoverTooltip.style.top = `${Math.min(clientY + 14, window.innerHeight - 165)}px`;
      hoverTooltip.classList.remove('hidden');
    },
    onSimStep: (title, text, stepIdx, totalSteps) => {
      if (!simCaptionBar) return;
      simStepTitle.textContent = `${title} (${stepIdx}/${totalSteps})`;
      simStepDesc.textContent = text;
      simCaptionBar.classList.remove('hidden');
    },
    onSimEnd: () => {
      simCaptionBar?.classList.add('hidden');
    }
  });

  renderDefaultInspector();

  // Simulation & Camera Controls
  document.getElementById('btn-reset-camera')?.addEventListener('click', () => {
    arch3d.resetCamera();
  });

  document.getElementById('btn-stop-sim')?.addEventListener('click', () => {
    arch3d.stopSimulation();
  });

  document.getElementById('btn-sim-select')?.addEventListener('click', () => {
    arch3d.resetCamera();
    arch3d.playFlow(QUERY_SIMULATIONS.select);
  });

  document.getElementById('btn-sim-dml')?.addEventListener('click', () => {
    arch3d.resetCamera();
    arch3d.playFlow(QUERY_SIMULATIONS.dml);
  });

  document.querySelectorAll('[data-process]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const procId = btn.dataset.process;
      if (ORACLE_NODES[procId]) {
        arch3d.selectNode(procId, false);
      }
      if (PROCESS_FLOWS[procId]) {
        arch3d.playFlow(PROCESS_FLOWS[procId]);
      }
    });
  });

  // ==================== TAB NAVIGATION & MOBILE MENU ====================
  const navTabs = document.querySelectorAll('.nav-tab');
  const sections = document.querySelectorAll('.module-section');
  const mobileMenuBtn = document.getElementById('btn-mobile-menu');
  const mobileNav = document.getElementById('mobile-nav');

  mobileMenuBtn?.addEventListener('click', () => {
    mobileNav?.classList.toggle('hidden');
  });

  navTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      navTabs.forEach((t) => {
        if (t.dataset.tab === target) t.classList.add('active');
        else t.classList.remove('active');
      });

      sections.forEach((sec) => {
        if (sec.id === `tab-${target}`) {
          sec.classList.remove('hidden');
          sec.classList.add('active');
        } else {
          sec.classList.add('hidden');
          sec.classList.remove('active');
        }
      });

      mobileNav?.classList.add('hidden');

      if (target === 'architecture') {
        setTimeout(() => arch3d.resize(), 50);
      }
    });
  });

  // ==================== INIT MODULES 2 - 5 ====================
  initLogicalModule();
  initLifecycleModule();
  initSecurityModule(showToast);
  initDictionaryModule(showToast);
});
