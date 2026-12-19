import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { ORACLE_NODES } from './data.js';

export class OracleArchitecture3D {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onNodeSelect = callbacks.onNodeSelect || (() => {});
    this.onNodeHover = callbacks.onNodeHover || (() => {});
    this.onSimStep = callbacks.onSimStep || (() => {});
    this.onSimEnd = callbacks.onSimEnd || (() => {});

    this.nodes = new Map(); // id -> { mesh, baseColor, baseEmissive, position, category }
    this.interactiveMeshes = [];
    this.selectedId = null;
    this.hoveredId = null;
    this.simActive = false;
    this.simCancelToken = 0;
    this.activeFlowObjects = [];

    this.defaultCamPos = new THREE.Vector3(0, 6.5, 19.5);
    this.defaultTarget = new THREE.Vector3(-0.2, 0.2, 0);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._initScene();
    this._buildArchitecture();
    this._bindEvents();
    this._animate();
  }

  _initScene() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0f172a, 0.016);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    this.camera.position.copy(this.defaultCamPos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    // Crisp floating HTML labels
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(width, height);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    this.container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 32;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.target.copy(this.defaultTarget);

    // Lights
    const ambient = new THREE.AmbientLight(0xcbd5e1, 0.9);
    this.scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight1.position.set(10, 18, 12);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.7);
    dirLight2.position.set(-12, 8, -10);
    this.scene.add(dirLight2);

    const sgaLight = new THREE.PointLight(0x22d3ee, 1.6, 16);
    sgaLight.position.set(0.8, 3.5, 2.5);
    this.scene.add(sgaLight);

    const storageLight = new THREE.PointLight(0x10b981, 1.3, 14);
    storageLight.position.set(1.5, -3.0, 2.5);
    this.scene.add(storageLight);

    // Tech floor grid
    const grid = new THREE.GridHelper(34, 34, 0x334155, 0x1e293b);
    grid.position.y = -5.6;
    this.scene.add(grid);
  }

  _addLabel(object3d, text, typeClass = '', offsetY = 0) {
    const div = document.createElement('div');
    div.className = `oracle-3d-label ${typeClass}`;
    div.textContent = text;
    const label = new CSS2DObject(div);
    label.position.set(0, offsetY, 0);
    object3d.add(label);
    return label;
  }

  _createBoxNode(id, labelText, pos, size, colorHex, category, labelOffsetY = null) {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.18,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.88
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.userData = { id, category };

    // Subtle wireframe edge
    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.65 });
    const wire = new THREE.LineSegments(edges, lineMat);
    mesh.add(wire);

    const yOff = labelOffsetY !== null ? labelOffsetY : size[1] * 0.62;
    const cls = category === 'memory' ? 'label-memory' : category === 'client' ? 'label-client' : 'label-storage';
    this._addLabel(mesh, labelText, cls, yOff);

    this.scene.add(mesh);
    this.nodes.set(id, { mesh, baseColor: colorHex, baseEmissive: 0.18, position: mesh.position.clone(), category });
    this.interactiveMeshes.push(mesh);
    return mesh;
  }

  _createProcessNode(id, labelText, pos) {
    const geo = new THREE.CylinderGeometry(0.68, 0.68, 0.55, 28);
    const colorHex = 0xf59e0b;
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.24,
      roughness: 0.25,
      metalness: 0.35
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.userData = { id, category: 'process' };

    const ringGeo = new THREE.TorusGeometry(0.72, 0.04, 12, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.7 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.28;
    mesh.add(ring);

    this._addLabel(mesh, labelText, 'label-process', 0.62);

    this.scene.add(mesh);
    this.nodes.set(id, { mesh, baseColor: colorHex, baseEmissive: 0.24, position: mesh.position.clone(), category: 'process' });
    this.interactiveMeshes.push(mesh);
    return mesh;
  }

  _createStorageCylinder(id, labelText, pos, colorHex = 0x10b981, radius = 0.95, height = 1.6) {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], pos[2]);

    const geo = new THREE.CylinderGeometry(radius, radius, height, 32);
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.16,
      roughness: 0.3,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData = { id, category: 'storage' };

    // Disk platter rings for database aesthetic
    for (const ry of [-height * 0.2, height * 0.2]) {
      const ringGeo = new THREE.TorusGeometry(radius + 0.02, 0.03, 10, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.45 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      mesh.add(ring);
    }

    this._addLabel(mesh, labelText, 'label-storage', height * 0.65);

    this.scene.add(mesh);
    mesh.position.set(pos[0], pos[1], pos[2]);
    this.nodes.set(id, { mesh, baseColor: colorHex, baseEmissive: 0.16, position: mesh.position.clone(), category: 'storage' });
    this.interactiveMeshes.push(mesh);
    return mesh;
  }

  _createContainerFrame(labelText, pos, size, colorHex, labelClass = 'label-memory') {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.04,
      depthWrite: false
    });
    const box = new THREE.Mesh(geo, mat);
    box.position.set(pos[0], pos[1], pos[2]);

    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.4 });
    const wire = new THREE.LineSegments(edges, lineMat);
    box.add(wire);

    this._addLabel(box, labelText, `label-group ${labelClass}`, size[1] * 0.5 + 0.32);
    this.scene.add(box);
    return box;
  }

  _addStaticConnector(fromPos, toPos, color = 0x334155) {
    const points = [new THREE.Vector3(...fromPos), new THREE.Vector3(...toPos)];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
  }

  _buildArchitecture() {
    // 1. Client & Server Layer (Left)
    this._createBoxNode('user_process', 'Processus Utilisateur', [-9.4, 3.0, 0], [2.4, 1.0, 1.2], 0x8b5cf6, 'client');
    this._createBoxNode('server_process', 'Processus Serveur', [-7.2, 1.1, 0], [2.3, 1.0, 1.2], 0x6366f1, 'client');
    this._createBoxNode('pga', 'Mémoire PGA', [-7.2, -0.5, 0], [2.3, 0.75, 1.2], 0x14b8a6, 'memory', -0.65);

    // 2. Instance Oracle Container (Center-Top)
    this._createContainerFrame('Instance Oracle (Mémoire SGA + Processus)', [0.8, 2.2, 0], [12.8, 6.2, 3.8], 0x22d3ee, 'label-memory');

    // Shared Pool outer container + sub-caches
    this._createBoxNode('shared_pool', 'Shared Pool', [-2.9, 3.1, -0.5], [3.2, 3.0, 1.4], 0x0ea5e9, 'memory', 1.75);
    this._createBoxNode('library_cache', 'Cache Library', [-2.9, 3.8, 0.45], [2.6, 1.05, 0.85], 0x22d3ee, 'memory', 0.0);
    this._createBoxNode('dd_cache', 'Cache Dictionnaire', [-2.9, 2.4, 0.45], [2.6, 1.05, 0.85], 0x06b6d4, 'memory', 0.0);

    // Other SGA Zones
    this._createBoxNode('db_buffer_cache', 'Database Buffer Cache', [1.1, 3.7, 0], [3.1, 1.3, 1.5], 0x38bdf8, 'memory');
    this._createBoxNode('redo_log_buffer', 'Redo Log Buffer', [4.8, 3.7, 0], [2.8, 1.3, 1.5], 0x0284c7, 'memory');
    this._createBoxNode('large_pool', 'Large Pool', [1.1, 2.0, 0], [2.9, 0.95, 1.4], 0x0ea5e9, 'memory');
    this._createBoxNode('java_pool', 'Java Pool', [4.8, 2.0, 0], [2.8, 0.95, 1.4], 0x0ea5e9, 'memory');

    // Background Processes (Row)
    this._createProcessNode('pmon', 'PMON', [-4.2, -0.1, 0.5]);
    this._createProcessNode('smon', 'SMON', [-2.2, -0.1, 0.5]);
    this._createProcessNode('dbwr', 'DBWn', [-0.2, -0.1, 0.5]);
    this._createProcessNode('lgwr', 'LGWR', [1.8, -0.1, 0.5]);
    this._createProcessNode('ckpt', 'CKPT', [3.8, -0.1, 0.5]);
    this._createProcessNode('arcn', 'ARCn', [5.8, -0.1, 0.5]);

    // 3. Base de Données (Physical Storage Layer)
    this._createContainerFrame('Base de Données (Stockage Physique)', [1.5, -3.5, 0], [9.2, 2.8, 3.0], 0x10b981, 'label-storage');
    this._createStorageCylinder('datafiles', 'Fichiers de Données', [-1.4, -3.5, 0], 0x10b981, 0.95, 1.7);
    this._createStorageCylinder('control_files', 'Fichiers de Contrôle', [1.5, -3.5, 0], 0x059669, 0.95, 1.5);
    this._createStorageCylinder('redo_logs', 'Fichiers Redo Logs', [4.4, -3.5, 0], 0x34d399, 0.95, 1.5);

    // Side Storage Cylinders
    this._createStorageCylinder('pfile_spfile', 'PFILE / SPFILE', [-6.4, -2.5, 0], 0x64748b, 0.72, 1.15);
    this._createStorageCylinder('pwd_file', 'Mots de Passe', [-6.4, -4.3, 0], 0x475569, 0.72, 1.15);
    this._createStorageCylinder('archived_logs', 'Redo Archivés', [8.0, -3.5, 0], 0x8b5cf6, 0.85, 1.5);

    // Static structural connectors
    this._addStaticConnector([-9.4, 2.5, 0], [-7.2, 1.6, 0], 0x8b5cf6);
    this._addStaticConnector([-6.0, 1.1, 0], [-4.5, 2.5, 0], 0x38bdf8);
    this._addStaticConnector([-0.2, -0.4, 0.5], [-1.4, -2.6, 0], 0x10b981);
    this._addStaticConnector([1.8, -0.4, 0.5], [4.4, -2.6, 0], 0x10b981);
    this._addStaticConnector([4.4, -3.5, 0], [8.0, -3.5, 0], 0xa78bfa);
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    this._onPointerMove = (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);

      if (hits.length > 0) {
        const hitId = hits[0].object.userData.id;
        dom.style.cursor = 'pointer';
        if (this.hoveredId !== hitId) {
          this._setHovered(hitId);
        }
        this.onNodeHover(hitId, e.clientX, e.clientY);
      } else {
        dom.style.cursor = 'grab';
        if (this.hoveredId) {
          this._setHovered(null);
          this.onNodeHover(null);
        }
      }
    };

    this._onPointerDown = (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this._onPointerUp = (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Was a drag, not a click

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.id;
        this.selectNode(id, true);
      }
    };

    this._onResize = () => this.resize();

    dom.addEventListener('pointermove', this._onPointerMove);
    dom.addEventListener('pointerleave', () => {
      if (this.hoveredId) {
        this._setHovered(null);
        this.onNodeHover(null);
      }
    });
    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('resize', this._onResize);
  }

  resize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.labelRenderer.setSize(width, height);
  }

  _setHovered(id) {
    if (this.hoveredId && this.nodes.has(this.hoveredId)) {
      const prev = this.nodes.get(this.hoveredId);
      if (this.hoveredId !== this.selectedId) {
        prev.mesh.material.emissiveIntensity = prev.baseEmissive;
        prev.mesh.scale.set(1, 1, 1);
      }
    }
    this.hoveredId = id;
    if (id && this.nodes.has(id)) {
      const curr = this.nodes.get(id);
      curr.mesh.material.emissiveIntensity = 0.65;
      curr.mesh.scale.set(1.06, 1.06, 1.06);
    }
  }

  selectNode(id, focusCamera = true) {
    if (this.selectedId && this.nodes.has(this.selectedId)) {
      const prev = this.nodes.get(this.selectedId);
      prev.mesh.material.emissiveIntensity = prev.baseEmissive;
      prev.mesh.scale.set(1, 1, 1);
    }
    this.selectedId = id;
    const node = this.nodes.get(id);
    if (!node) return;

    node.mesh.material.emissiveIntensity = 0.85;
    node.mesh.scale.set(1.08, 1.08, 1.08);

    if (focusCamera && window.gsap) {
      const targetPos = node.position.clone();
      const camOffset = new THREE.Vector3(targetPos.x * 0.45, Math.max(targetPos.y + 3.0, 1.5), 14.0);
      window.gsap.to(this.camera.position, {
        x: camOffset.x,
        y: camOffset.y,
        z: camOffset.z,
        duration: 0.75,
        ease: 'power2.out'
      });
      window.gsap.to(this.controls.target, {
        x: targetPos.x * 0.65,
        y: targetPos.y * 0.65,
        z: targetPos.z,
        duration: 0.75,
        ease: 'power2.out'
      });
    }

    this.onNodeSelect(id, ORACLE_NODES[id]);
  }

  resetCamera() {
    if (window.gsap) {
      window.gsap.to(this.camera.position, {
        x: this.defaultCamPos.x,
        y: this.defaultCamPos.y,
        z: this.defaultCamPos.z,
        duration: 0.8,
        ease: 'power2.out'
      });
      window.gsap.to(this.controls.target, {
        x: this.defaultTarget.x,
        y: this.defaultTarget.y,
        z: this.defaultTarget.z,
        duration: 0.8,
        ease: 'power2.out'
      });
    } else {
      this.camera.position.copy(this.defaultCamPos);
      this.controls.target.copy(this.defaultTarget);
    }
  }

  stopSimulation() {
    this.simCancelToken++;
    this.simActive = false;
    for (const obj of this.activeFlowObjects) {
      this.scene.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }
    this.activeFlowObjects = [];
    this.onSimEnd();
  }

  async playFlow(flowConfig) {
    this.stopSimulation();
    const token = ++this.simCancelToken;
    this.simActive = true;

    for (let i = 0; i < flowConfig.steps.length; i++) {
      if (token !== this.simCancelToken) return;
      const step = flowConfig.steps[i];
      this.onSimStep(flowConfig.title, step.text, i + 1, flowConfig.steps.length);

      const fromNode = this.nodes.get(step.from);
      const toNode = this.nodes.get(step.to);
      if (fromNode && toNode) {
        await this._animatePacketArc(fromNode, toNode, flowConfig.color, token);
      }
    }

    if (token === this.simCancelToken) {
      setTimeout(() => {
        if (token === this.simCancelToken) {
          this.stopSimulation();
        }
      }, 1500);
    }
  }

  _animatePacketArc(fromNode, toNode, colorHex, token) {
    return new Promise((resolve) => {
      const start = fromNode.position.clone();
      const end = toNode.position.clone();
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 1.1;
      mid.z += 1.2;

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.045, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.65 });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      this.scene.add(tubeMesh);
      this.activeFlowObjects.push(tubeMesh);

      // Pulse source & target
      fromNode.mesh.material.emissiveIntensity = 0.9;
      toNode.mesh.material.emissiveIntensity = 0.9;

      // 3 glowing packets travelling along the curve
      const packets = [];
      for (let p = 0; p < 3; p++) {
        const pGeo = new THREE.SphereGeometry(0.18, 16, 16);
        const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        const haloGeo = new THREE.SphereGeometry(0.32, 16, 16);
        const haloMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.45 });
        pMesh.add(new THREE.Mesh(haloGeo, haloMat));
        this.scene.add(pMesh);
        this.activeFlowObjects.push(pMesh);
        packets.push({ mesh: pMesh, offset: p * 0.14 });
      }

      const duration = 1250;
      const startTime = performance.now();

      const stepAnim = (now) => {
        if (token !== this.simCancelToken) {
          resolve();
          return;
        }
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        for (const pkt of packets) {
          const t = Math.max(0, Math.min(1, (progress - pkt.offset) / (1 - 0.28)));
          const pt = curve.getPointAt(t);
          pkt.mesh.position.copy(pt);
          pkt.mesh.visible = progress >= pkt.offset;
        }

        if (progress < 1) {
          requestAnimationFrame(stepAnim);
        } else {
          fromNode.mesh.material.emissiveIntensity = fromNode.baseEmissive;
          toNode.mesh.material.emissiveIntensity = toNode.baseEmissive;
          this.scene.remove(tubeMesh);
          for (const pkt of packets) this.scene.remove(pkt.mesh);
          resolve();
        }
      };

      requestAnimationFrame(stepAnim);
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }
}
