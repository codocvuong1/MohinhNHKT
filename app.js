/**
 * Bộ điều khiển chính cho website mô hình 3D Nhà Tre "6-member family"
 */
window.BambooHouse = window.BambooHouse || {};

(function (ns) {
  'use strict';

  ns.boot = function (deps) {
    const THREE = deps.THREE;
    const OrbitControls = deps.OrbitControls;

    const canvas = document.getElementById('viewport');
    const pinLayer = document.getElementById('pin-layer');
    const loaderEl = document.getElementById('scene-loader');

    // ---------------------------------------------------------
    // 1. Renderer, Scene, Camera, Lighting
    // ---------------------------------------------------------
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 5, 5000);
    camera.position.set(-430, 310, 440);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.78;
    controls.zoomSpeed = 0.92;
    controls.panSpeed = 0.75;
    controls.minDistance = 120;
    controls.maxDistance = 2400;
    controls.maxPolarAngle = Math.PI * 0.74;
    controls.target.set(0, 108, 0);
    controls.update();

    // Procedural textures & environment reflections
    const textures = ns.createTextures(THREE, renderer);
    scene.environment = textures.envMap;
    scene.environmentIntensity = 0.55;

    // 3-Point Studio Lighting tuned so golden bamboo & kraft roof pop cleanly
    const hemiLight = new THREE.HemisphereLight(0xdce8f8, 0x26201a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    keyLight.position.set(-360, 560, 340);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 80;
    keyLight.shadow.camera.far = 1500;
    keyLight.shadow.camera.left = -380;
    keyLight.shadow.camera.right = 380;
    keyLight.shadow.camera.top = 380;
    keyLight.shadow.camera.bottom = -380;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x8bb8e8, 0.78);
    fillLight.position.set(340, 260, -320);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffdfb0, 0.65);
    rimLight.position.set(260, 190, 340);
    scene.add(rimLight);

    // Subtle ground shadow receiver below plinth
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(950, 64),
      new THREE.ShadowMaterial({ opacity: 0.34 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -7.2;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Build 3D model
    const model = ns.buildModel(THREE, textures);
    scene.add(model.root);

    // ---------------------------------------------------------
    // 2. Application State
    // ---------------------------------------------------------
    const state = {
      feature: 'inspect',      // 'inspect' | 'explode'
      explodeLayout: '3d',     // '3d' | 'grid'
      explodeAmount: 1.0,      // 0..1
      selectedId: null,
      isolated: false,
      hudHidden: false,
      showPins: true,
      showGuides: true,
      showPlinth: true,
      showExtension: false,
      autoRotate: false,
      backdrop: 'dark',        // 'dark' | 'blue' | 'warm'
      sheetCollapsed: false
    };

    // Animated part layout interpolation state
    const animState = {
      partCurrent: {},
      gridMix: 0,              // 0 = assembled/exploded-3d, 1 = gallery grid
      explodeCurrent: 0,
      camGoalPos: null,
      camGoalTarget: null
    };

    Object.keys(model.partsMap).forEach(function (id) {
      animState.partCurrent[id] = new THREE.Vector3(0, 0, 0);
    });

    // ---------------------------------------------------------
    // 3. Floating 2D Step Pins (B1..B13)
    // ---------------------------------------------------------
    const pinEls = {};
    ns.SPECS.PARTS.forEach(function (spec) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-pin';
      btn.dataset.partId = spec.id;
      btn.innerHTML = `<span class="pin-code">${spec.code}</span><span class="pin-name">${spec.shortTitle}</span>`;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        selectPart(spec.id, true);
      });
      pinLayer.appendChild(btn);
      pinEls[spec.id] = btn;
    });

    // ---------------------------------------------------------
    // 4. DOM References & Step Strip
    // ---------------------------------------------------------
    const dom = {
      btnModeInspect: document.getElementById('btn-mode-inspect'),
      btnModeExplode: document.getElementById('btn-mode-explode'),
      btnResetView: document.getElementById('btn-reset-view'),
      btnOptions: document.getElementById('btn-options'),
      optionsPopover: document.getElementById('options-popover'),
      btnHudToggle: document.getElementById('btn-hud-toggle'),
      explodeBar: document.getElementById('explode-bar'),
      btnLayout3d: document.getElementById('btn-layout-3d'),
      btnLayoutGrid: document.getElementById('btn-layout-grid'),
      explodeSliderWrap: document.getElementById('explode-slider-wrap'),
      explodeSlider: document.getElementById('explode-slider'),
      explodePercent: document.getElementById('explode-percent'),
      stepChipStrip: document.getElementById('step-chip-strip'),
      specPanel: document.getElementById('spec-panel'),
      specHeaderToggle: document.getElementById('spec-header-toggle'),
      specCode: document.getElementById('spec-code'),
      specGroup: document.getElementById('spec-group'),
      specTitle: document.getElementById('spec-title'),
      specElevation: document.getElementById('spec-elevation'),
      specSticks: document.getElementById('spec-sticks'),
      specSummary: document.getElementById('spec-summary'),
      specRows: document.getElementById('spec-rows'),
      specTip: document.getElementById('spec-tip'),
      btnIsolate: document.getElementById('btn-isolate'),
      btnPrevPart: document.getElementById('btn-prev-part'),
      btnNextPart: document.getElementById('btn-next-part'),
      btnCloseSpec: document.getElementById('btn-close-spec'),
      btnToggleAutoRotate: document.getElementById('btn-autorotate'),
      chkPins: document.getElementById('chk-pins'),
      chkGuides: document.getElementById('chk-guides'),
      chkPlinth: document.getElementById('chk-plinth'),
      chkExtension: document.getElementById('chk-extension'),
      btnOpenBom: document.getElementById('btn-open-bom'),
      bomDialog: document.getElementById('bom-dialog'),
      btnCloseBom: document.getElementById('btn-close-bom'),
      bomBody: document.getElementById('bom-body'),
      hudHint: document.getElementById('hud-hint')
    };

    function buildStepChips() {
      dom.stepChipStrip.innerHTML = '';
      getVisibleParts().forEach(function (spec) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'step-chip';
        if (state.selectedId === spec.id) chip.classList.add('is-active');
        chip.dataset.partId = spec.id;
        chip.innerHTML = `<span class="chip-code">${spec.code}</span><span class="chip-label">${spec.shortTitle}</span>`;
        chip.addEventListener('click', function () {
          selectPart(spec.id, true);
        });
        dom.stepChipStrip.appendChild(chip);
      });
    }

    function getVisibleParts() {
      return ns.SPECS.PARTS.filter(function (p) {
        return !p.optional || state.showExtension;
      });
    }

    function populateBomDialog() {
      const bom = ns.SPECS.BOM_SUMMARY;
      let html = '<div class="bom-table-wrap"><table class="spec-table"><thead><tr><th>Nhóm kết cấu</th><th>Số que 30 cm</th></tr></thead><tbody>';
      bom.groups.forEach(function (g) {
        html += `<tr><td>${g.name}</td><td><strong>${g.sticks}</strong></td></tr>`;
      });
      html += `</tbody></table></div>`;
      html += `<div class="bom-totals">
        <div><span>Tổng cơ bản:</span> <strong>${bom.totalBase}</strong></div>
        <div><span>Dự phòng (+15%):</span> <strong>${bom.totalWithWaste}</strong></div>
        <div><span>Nếu lát sàn bằng que:</span> <strong>${bom.totalAllSticks}</strong></div>
        <div><span>Module 8 người:</span> <strong>${bom.extensionNote}</strong></div>
      </div>`;
      html += `<h4 class="bom-subtitle">Vật tư cần chuẩn bị</h4><ul class="bom-list">`;
      bom.supplies.forEach(function (s) {
        html += `<li>${s}</li>`;
      });
      html += `</ul>`;
      dom.bomBody.innerHTML = html;
    }

    // ---------------------------------------------------------
    // 5. Responsive Camera Auto-Framing (Desktop + Mobile Portrait)
    // ---------------------------------------------------------
    function fitCameraToBox(box, dirVec, paddingFactor) {
      const center = new THREE.Vector3();
      const sphere = new THREE.Sphere();
      box.getCenter(center);
      box.getBoundingSphere(sphere);

      const aspect = Math.max(0.42, window.innerWidth / Math.max(1, window.innerHeight));
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov * 0.5) * aspect);
      const minHalfFov = Math.min(vFov * 0.5, hFov * 0.5);

      const pad = paddingFactor || 1.18;
      // Extra vertical headroom on narrow portrait screens so bottom dock never clips the model
      const portraitBoost = aspect < 0.85 ? 1.14 : 1.0;
      const dist = (sphere.radius / Math.sin(minHalfFov)) * pad * portraitBoost;

      const normDir = dirVec.clone().normalize();
      animState.camGoalTarget = center.clone();
      // Slight vertical center offset so model sits comfortably above bottom dock
      if (aspect < 0.85) {
        animState.camGoalTarget.y -= sphere.radius * 0.06;
      }
      animState.camGoalPos = animState.camGoalTarget.clone().addScaledVector(normDir, dist);
    }

    function frameCurrentMode(presetName) {
      const dir = new THREE.Vector3(-0.78, 0.52, 0.80);
      if (presetName === 'front') dir.set(0, 0.24, 1);
      else if (presetName === 'top') dir.set(0, 1, 0.22);
      else if (presetName === 'bottom') dir.set(-0.66, -0.46, 0.72);

      if (state.feature === 'inspect') {
        const box = presetName === 'bottom'
          ? new THREE.Box3(new THREE.Vector3(-155, -2, -155), new THREE.Vector3(155, 48, 155))
          : new THREE.Box3(
              new THREE.Vector3(state.showExtension ? -195 : -185, -8, -185),
              new THREE.Vector3(state.showExtension ? 315 : 185, 240, 185)
            );
        fitCameraToBox(box, dir, presetName === 'bottom' ? 1.24 : 1.14);
      } else if (state.explodeLayout === '3d') {
        const exp = state.explodeAmount;
        const box = new THREE.Box3(
          new THREE.Vector3(-255 * exp - 165, -125 * exp - 5, -210 * exp - 160),
          new THREE.Vector3((state.showExtension ? 320 : 255) * exp + 175, 240 + 405 * exp, 210 * exp + 160)
        );
        fitCameraToBox(box, new THREE.Vector3(-0.76, 0.44, 0.82), 1.08);
      } else {
        // Gallery Grid framing (shift target slightly toward +Z so bottom row clears explode bar)
        const maxZ = state.showExtension ? 930 : 620;
        const box = new THREE.Box3(
          new THREE.Vector3(-760, 0, -470),
          new THREE.Vector3(780, 180, maxZ)
        );
        fitCameraToBox(box, new THREE.Vector3(-0.18, 0.94, 0.96), 1.12);
      }
    }

    function focusPart(partId) {
      const part = model.partsMap[partId];
      if (!part) return;
      const box = new THREE.Box3().setFromObject(part.group);
      const curDir = camera.position.clone().sub(controls.target);
      if (curDir.lengthSq() < 1) curDir.set(-0.78, 0.52, 0.8);
      fitCameraToBox(box, curDir.normalize(), 1.48);
    }

    // ---------------------------------------------------------
    // 6. Selection, Highlighting & Spec Sheet Rendering
    // ---------------------------------------------------------
    function applyMaterialStates() {
      const hasSel = !!state.selectedId;
      Object.keys(model.partsMap).forEach(function (id) {
        const p = model.partsMap[id];
        if (p.spec.optional && !state.showExtension) {
          p.group.visible = false;
          return;
        }
        const isSelected = id === state.selectedId;
        if (state.isolated && hasSel && !isSelected) {
          p.group.visible = false;
          return;
        }
        p.group.visible = true;

        p.materials.forEach(function (mat) {
          if (isSelected) {
            mat.emissive.setHex(0x6b4512);
            mat.emissiveIntensity = 0.55;
            mat.opacity = mat.userData.baseOpacity;
            mat.transparent = mat.userData.baseTransparent;
            mat.depthWrite = true;
          } else if (hasSel) {
            mat.emissive.copy(mat.userData.baseEmissive);
            mat.emissiveIntensity = 0;
            mat.transparent = true;
            mat.opacity = Math.min(mat.userData.baseOpacity, 0.24);
            mat.depthWrite = false;
          } else {
            mat.emissive.copy(mat.userData.baseEmissive);
            mat.emissiveIntensity = 0;
            mat.opacity = mat.userData.baseOpacity;
            mat.transparent = mat.userData.baseTransparent;
            mat.depthWrite = true;
          }
        });
      });

      // Update pins & chips active classes
      Object.keys(pinEls).forEach(function (id) {
        pinEls[id].classList.toggle('is-active', id === state.selectedId);
      });
      Array.from(dom.stepChipStrip.children).forEach(function (chip) {
        chip.classList.toggle('is-active', chip.dataset.partId === state.selectedId);
      });
    }

    function renderSpecPanel() {
      if (!state.selectedId) {
        dom.specPanel.classList.remove('is-open');
        dom.specPanel.setAttribute('aria-hidden', 'true');
        return;
      }

      const spec = ns.SPECS.getPartById(state.selectedId);
      if (!spec) return;
      const grp = ns.SPECS.GROUPS[spec.group];

      dom.specCode.textContent = spec.code;
      dom.specGroup.textContent = grp.label;
      dom.specGroup.style.setProperty('--grp-color', grp.color);
      dom.specTitle.textContent = spec.title;
      dom.specElevation.textContent = spec.elevation;
      dom.specSticks.textContent = spec.stickSummary;
      dom.specSummary.textContent = spec.summary;

      dom.specRows.innerHTML = spec.items.map(function (it) {
        return `<tr>
          <td><span class="item-name">${it.name}</span><span class="item-mat">${it.material}</span></td>
          <td>${it.spec}</td>
          <td class="td-qty">${it.qty}</td>
        </tr>`;
      }).join('');

      dom.specTip.textContent = spec.tip;
      dom.btnIsolate.classList.toggle('is-active', state.isolated);
      dom.btnIsolate.textContent = state.isolated ? 'Hiện toàn bộ' : 'Cô lập phần này';

      dom.specPanel.classList.toggle('is-collapsed', state.sheetCollapsed);
      dom.specPanel.classList.add('is-open');
      dom.specPanel.setAttribute('aria-hidden', 'false');

      // Scroll active chip into view smoothly
      const activeChip = dom.stepChipStrip.querySelector('.step-chip.is-active');
      if (activeChip) {
        activeChip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }

    function selectPart(partId, shouldFocus) {
      if (!partId) {
        state.selectedId = null;
        state.isolated = false;
      } else {
        state.selectedId = partId;
        state.sheetCollapsed = false;
      }
      applyMaterialStates();
      renderSpecPanel();
      if (partId && shouldFocus) {
        // Delay slightly if layout is changing so bounding box updates first
        setTimeout(function () {
          focusPart(partId);
        }, 120);
      }
    }

    function stepPart(delta) {
      const parts = getVisibleParts();
      if (!parts.length) return;
      if (!state.selectedId) {
        selectPart(parts[0].id, true);
        return;
      }
      const idx = parts.findIndex(function (p) { return p.id === state.selectedId; });
      const nextIdx = (idx + delta + parts.length) % parts.length;
      selectPart(parts[nextIdx].id, true);
    }

    // ---------------------------------------------------------
    // 7. Mode & UI Controls
    // ---------------------------------------------------------
    function setFeatureMode(mode) {
      state.feature = mode;
      const isExplode = mode === 'explode';
      dom.btnModeInspect.classList.toggle('is-active', !isExplode);
      dom.btnModeExplode.classList.toggle('is-active', isExplode);
      dom.explodeBar.classList.toggle('is-open', isExplode);
      document.body.classList.toggle('mode-explode', isExplode);

      if (!isExplode && state.isolated) {
        state.isolated = false;
      }
      updateExplodeControlsUI();
      applyMaterialStates();
      renderSpecPanel();
      frameCurrentMode();
    }

    function setExplodeLayout(layout) {
      state.explodeLayout = layout;
      dom.btnLayout3d.classList.toggle('is-active', layout === '3d');
      dom.btnLayoutGrid.classList.toggle('is-active', layout === 'grid');
      updateExplodeControlsUI();
      frameCurrentMode();
    }

    function updateExplodeControlsUI() {
      const is3d = state.explodeLayout === '3d';
      dom.explodeSliderWrap.classList.toggle('is-hidden', !is3d);
      model.guideLinesGroup.visible = state.feature === 'explode' && is3d && state.showGuides && state.explodeAmount > 0.15;
    }

    function setBackdrop(name) {
      state.backdrop = name;
      document.body.dataset.backdrop = name;
      document.querySelectorAll('[data-backdrop-btn]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.backdropBtn === name);
      });
      if (name === 'blue') {
        shadowFloor.material.opacity = 0.22;
      } else if (name === 'warm') {
        shadowFloor.material.opacity = 0.25;
      } else {
        shadowFloor.material.opacity = 0.36;
      }
    }

    function toggleHud(forceState) {
      state.hudHidden = typeof forceState === 'boolean' ? forceState : !state.hudHidden;
      document.body.classList.toggle('hud-hidden', state.hudHidden);
      dom.btnHudToggle.setAttribute('aria-pressed', String(state.hudHidden));
      dom.btnHudToggle.title = state.hudHidden ? 'Hiện các nút tính năng (H)' : 'Ẩn các nút tính năng (H)';
      if (state.hudHidden) {
        dom.optionsPopover.classList.remove('is-open');
      }
    }

    // Event bindings
    dom.btnModeInspect.addEventListener('click', function () { setFeatureMode('inspect'); });
    dom.btnModeExplode.addEventListener('click', function () { setFeatureMode('explode'); });

    dom.btnLayout3d.addEventListener('click', function () { setExplodeLayout('3d'); });
    dom.btnLayoutGrid.addEventListener('click', function () { setExplodeLayout('grid'); });

    dom.explodeSlider.addEventListener('input', function () {
      state.explodeAmount = Number(dom.explodeSlider.value) / 100;
      dom.explodePercent.textContent = `${dom.explodeSlider.value}%`;
      updateExplodeControlsUI();
    });

    dom.btnResetView.addEventListener('click', function () {
      if (state.selectedId && state.isolated) {
        focusPart(state.selectedId);
      } else {
        frameCurrentMode();
      }
    });

    dom.btnOptions.addEventListener('click', function (e) {
      e.stopPropagation();
      dom.optionsPopover.classList.toggle('is-open');
    });

    document.addEventListener('click', function (e) {
      if (dom.optionsPopover.classList.contains('is-open') &&
          !dom.optionsPopover.contains(e.target) &&
          e.target !== dom.btnOptions) {
        dom.optionsPopover.classList.remove('is-open');
      }
    });

    dom.btnHudToggle.addEventListener('click', function () {
      toggleHud();
    });

    document.querySelectorAll('[data-cam-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.feature !== 'inspect' && btn.dataset.camPreset === 'bottom') {
          setFeatureMode('inspect');
        }
        frameCurrentMode(btn.dataset.camPreset);
        dom.optionsPopover.classList.remove('is-open');
      });
    });

    document.querySelectorAll('[data-backdrop-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setBackdrop(btn.dataset.backdropBtn);
      });
    });

    dom.btnToggleAutoRotate.addEventListener('click', function () {
      state.autoRotate = !state.autoRotate;
      controls.autoRotate = state.autoRotate;
      controls.autoRotateSpeed = 1.1;
      dom.btnToggleAutoRotate.classList.toggle('is-active', state.autoRotate);
    });

    dom.chkPins.addEventListener('change', function () {
      state.showPins = dom.chkPins.checked;
    });

    dom.chkGuides.addEventListener('change', function () {
      state.showGuides = dom.chkGuides.checked;
      updateExplodeControlsUI();
    });

    if (dom.chkPlinth) {
      dom.chkPlinth.addEventListener('change', function () {
        state.showPlinth = dom.chkPlinth.checked;
      });
    }

    dom.chkExtension.addEventListener('change', function () {
      state.showExtension = dom.chkExtension.checked;
      model.setExtensionVisible(state.showExtension);
      if (!state.showExtension && state.selectedId === 'step-14') {
        selectPart(null, false);
      }
      buildStepChips();
      applyMaterialStates();
      frameCurrentMode();
    });

    dom.btnOpenBom.addEventListener('click', function () {
      dom.optionsPopover.classList.remove('is-open');
      if (typeof dom.bomDialog.showModal === 'function') {
        dom.bomDialog.showModal();
      } else {
        dom.bomDialog.setAttribute('open', '');
      }
    });

    dom.btnCloseBom.addEventListener('click', function () {
      if (typeof dom.bomDialog.close === 'function') {
        dom.bomDialog.close();
      } else {
        dom.bomDialog.removeAttribute('open');
      }
    });

    dom.bomDialog.addEventListener('click', function (e) {
      if (e.target === dom.bomDialog && typeof dom.bomDialog.close === 'function') {
        dom.bomDialog.close();
      }
    });

    dom.btnIsolate.addEventListener('click', function () {
      if (!state.selectedId) return;
      state.isolated = !state.isolated;
      applyMaterialStates();
      renderSpecPanel();
      if (state.isolated) {
        focusPart(state.selectedId);
      }
    });

    dom.btnPrevPart.addEventListener('click', function () { stepPart(-1); });
    dom.btnNextPart.addEventListener('click', function () { stepPart(1); });
    dom.btnCloseSpec.addEventListener('click', function () {
      selectPart(null, false);
    });

    dom.specHeaderToggle.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      state.sheetCollapsed = !state.sheetCollapsed;
      dom.specPanel.classList.toggle('is-collapsed', state.sheetCollapsed);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', function (e) {
      if (e.key === 'h' || e.key === 'H') {
        toggleHud();
      } else if (e.key === 'Escape') {
        if (dom.optionsPopover.classList.contains('is-open')) {
          dom.optionsPopover.classList.remove('is-open');
        } else if (state.selectedId) {
          selectPart(null, false);
        }
      }
    });

    // ---------------------------------------------------------
    // 8. Raycasting with Drag Threshold (Mobile & Desktop Safe)
    // ---------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let downInfo = null;

    canvas.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) {
        downInfo = null;
        return;
      }
      downInfo = { x: e.clientX, y: e.clientY, time: performance.now() };
      // Cancel any ongoing camera glide when user grabs canvas
      animState.camGoalPos = null;
      animState.camGoalTarget = null;
    });

    canvas.addEventListener('pointerup', function (e) {
      if (!downInfo || !e.isPrimary) return;
      const dist = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
      const dt = performance.now() - downInfo.time;
      downInfo = null;

      if (dist > 6 || dt > 450) return; // Ignore orbit/pan drags

      const rect = canvas.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const targets = [];
      Object.keys(model.partsMap).forEach(function (id) {
        const g = model.partsMap[id].group;
        if (g.visible) targets.push(g);
      });

      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        const hitPartId = hits[0].object.userData.partId;
        if (hitPartId) {
          selectPart(hitPartId, false);
        }
      } else if (state.selectedId && !state.isolated) {
        selectPart(null, false);
      }
    });

    // ---------------------------------------------------------
    // 9. Resize & Main Render Loop
    // ---------------------------------------------------------
    window.addEventListener('resize', function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const _targetPos = new THREE.Vector3();
    const _projPos = new THREE.Vector3();
    const _boxTmp = new THREE.Box3();
    const _cenTmp = new THREE.Vector3();

    function updatePartTransforms(dt) {
      const lerpAlpha = 1 - Math.exp(-8.5 * dt);
      const targetExplode = state.feature === 'explode'
        ? (state.explodeLayout === '3d' ? state.explodeAmount : 0)
        : 0;
      const targetGrid = (state.feature === 'explode' && state.explodeLayout === 'grid') ? 1 : 0;

      animState.explodeCurrent += (targetExplode - animState.explodeCurrent) * lerpAlpha;
      animState.gridMix += (targetGrid - animState.gridMix) * lerpAlpha;

      // Gently hide plinth when exploded, in gallery grid, isolated, or orbiting below floor
      const plinthVis = state.showPlinth && animState.explodeCurrent < 0.25 && animState.gridMix < 0.25 && !state.isolated && camera.position.y > 14;
      model.basePlate.visible = plinthVis;
      shadowFloor.visible = plinthVis || animState.gridMix > 0.3;
      shadowFloor.position.y = animState.gridMix > 0.3 ? -1.5 : -7.2;

      const subMode = animState.gridMix > 0.3 ? 'grid' : (state.feature === 'explode' ? 'exploded-3d' : 'inspect');

      Object.keys(model.partsMap).forEach(function (id) {
        const p = model.partsMap[id];
        const off = p.spec.explodedOffset;
        const gpos = p.spec.gridPos;

        const ex = off.x * animState.explodeCurrent;
        const ey = off.y * animState.explodeCurrent;
        const ez = off.z * animState.explodeCurrent;

        const gx = gpos.x - p.localCenter.x;
        const gy = -p.baseY + 2;
        const gz = gpos.z - p.localCenter.z;

        _targetPos.set(
          THREE.MathUtils.lerp(ex, gx, animState.gridMix),
          THREE.MathUtils.lerp(ey, gy, animState.gridMix),
          THREE.MathUtils.lerp(ez, gz, animState.gridMix)
        );

        p.group.position.lerp(_targetPos, lerpAlpha);

        if (p.subControllers) {
          p.subControllers(animState.explodeCurrent * (1 - animState.gridMix), subMode);
        }
      });
    }

    const PIN_ANCHOR_OFFSETS = {
      'step-01': [-225, 72, 0],
      'step-02': [-135, 0, 125],
      'step-03': [135, 14, -95],
      'step-04': [145, 30, 130],
      'step-05': [-60, 15, 65],
      'step-06a': [-135, 36, 135],
      'step-06b': [-135, 92, -135],
      'step-07': [135, 149, 135],
      'step-08': [45, 80, 45],
      'step-09': [0, 92, 242],
      'step-10': [-165, 125, 65],
      'step-11': [115, 195, -115],
      'step-12': [-115, 195, 115],
      'step-13': [0, 242, 0],
      'step-14': [200, 140, 0]
    };

    function updateFloatingPins() {
      const show = state.feature === 'explode' && state.showPins && !state.hudHidden && !state.isolated;
      pinLayer.style.display = show ? 'block' : 'none';
      if (!show) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const isCompact = w < 680;
      const minDx = isCompact ? 34 : 108;
      const minDy = isCompact ? 24 : 26;
      const maxBottom = isCompact ? h - 156 : h - 142;

      const activePins = [];

      ns.SPECS.PARTS.forEach(function (spec) {
        const el = pinEls[spec.id];
        const p = model.partsMap[spec.id];
        if (!p || !p.group.visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }

        if (state.explodeLayout === 'grid') {
          _boxTmp.setFromObject(p.group);
          _boxTmp.getCenter(_cenTmp);
          _cenTmp.y = _boxTmp.max.y + 14;
        } else {
          const anchor = PIN_ANCHOR_OFFSETS[spec.id] || [0, p.localCenter.y, 0];
          _cenTmp.set(
            p.group.position.x + anchor[0],
            p.group.position.y + anchor[1],
            p.group.position.z + anchor[2]
          );
        }

        _projPos.copy(_cenTmp).project(camera);
        if (_projPos.z > 1 || _projPos.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }

        const sx = (_projPos.x * 0.5 + 0.5) * w;
        const sy = (-_projPos.y * 0.5 + 0.5) * h;

        if (sx < 18 || sx > w - 18 || sy < 54 || sy > maxBottom) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }

        activePins.push({ el: el, x: sx, y: sy });
      });

      // Lightweight 2D collision repulsion so pins never cover each other
      for (let iter = 0; iter < 5; iter++) {
        for (let i = 0; i < activePins.length; i++) {
          for (let j = i + 1; j < activePins.length; j++) {
            const a = activePins[i];
            const b = activePins[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
              const pushY = (minDy - Math.abs(dy)) * 0.55;
              const pushX = (minDx - Math.abs(dx)) * 0.25;
              if (dy >= 0) {
                a.y -= pushY;
                b.y += pushY;
              } else {
                a.y += pushY;
                b.y -= pushY;
              }
              if (dx >= 0) {
                a.x -= pushX;
                b.x += pushX;
              } else {
                a.x += pushX;
                b.x -= pushX;
              }
            }
          }
        }
      }

      activePins.forEach(function (pin) {
        const cx = THREE.MathUtils.clamp(pin.x, 36, w - 36);
        const cy = THREE.MathUtils.clamp(pin.y, 58, maxBottom);
        pin.el.style.opacity = '1';
        pin.el.style.pointerEvents = 'auto';
        pin.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    }

    let prevTime = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      updatePartTransforms(dt);

      if (animState.camGoalPos && animState.camGoalTarget) {
        const camAlpha = 1 - Math.exp(-6.2 * dt);
        camera.position.lerp(animState.camGoalPos, camAlpha);
        controls.target.lerp(animState.camGoalTarget, camAlpha);
        if (camera.position.distanceTo(animState.camGoalPos) < 1.5 &&
            controls.target.distanceTo(animState.camGoalTarget) < 1.0) {
          animState.camGoalPos = null;
          animState.camGoalTarget = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      updateFloatingPins();
    }

    // Initialize UI & first framing
    setBackdrop('dark');
    buildStepChips();
    populateBomDialog();
    frameCurrentMode();
    if (loaderEl) {
      loaderEl.classList.add('is-done');
    }
    setTimeout(function () {
      if (dom.hudHint) dom.hudHint.classList.add('is-faded');
    }, 5200);

    requestAnimationFrame(animate);
  };
})(window.BambooHouse);
