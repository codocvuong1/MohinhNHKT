/**
 * Dựng mô hình 3D chi tiết cao cho Nhà Tre "6-member family" (Tỷ lệ 1:25, 1 unit = 1 mm)
 * Sử dụng InstancedMesh theo từng phần để đạt 60 FPS mượt mà trên cả điện thoại.
 */
window.BambooHouse = window.BambooHouse || {};

(function (ns) {
  'use strict';

  ns.buildModel = function (THREE, textures) {
    const root = new THREE.Group();
    root.name = 'BambooHouseRoot';

    const partsMap = {};
    const UP = new THREE.Vector3(0, 1, 0);
    const _vA = new THREE.Vector3();
    const _vB = new THREE.Vector3();
    const _dir = new THREE.Vector3();
    const _mid = new THREE.Vector3();
    const _quat = new THREE.Quaternion();
    const _scale = new THREE.Vector3();
    const _mat4 = new THREE.Matrix4();

    // Shared base geometries for InstancedMesh
    const unitCylHigh = new THREE.CylinderGeometry(1, 1, 1, 10, 1, false);
    const unitCylLow = new THREE.CylinderGeometry(1, 1, 1, 6, 1, false);
    const unitBox = new THREE.BoxGeometry(1, 1, 1);

    function createPartMaterials(partId) {
      const bamboo = new THREE.MeshStandardMaterial({
        map: textures.bambooLight.color,
        bumpMap: textures.bambooLight.bump,
        bumpScale: 0.45,
        roughness: 0.56,
        metalness: 0.04
      });
      const bambooDark = new THREE.MeshStandardMaterial({
        map: textures.bambooDark.color,
        bumpMap: textures.bambooDark.bump,
        bumpScale: 0.5,
        roughness: 0.62,
        metalness: 0.04
      });
      const nodeRing = new THREE.MeshStandardMaterial({
        color: 0x8d6733,
        roughness: 0.68,
        metalness: 0.05
      });
      const steel = new THREE.MeshStandardMaterial({
        color: 0x4b535e,
        roughness: 0.36,
        metalness: 0.72
      });
      const drumBlue = new THREE.MeshStandardMaterial({
        map: textures.drum.color,
        roughness: 0.34,
        metalness: 0.25
      });
      const drumRim = new THREE.MeshStandardMaterial({
        color: 0x22466a,
        roughness: 0.38,
        metalness: 0.35
      });
      const floorMat = new THREE.MeshStandardMaterial({
        map: textures.floor.color,
        bumpMap: textures.floor.bump,
        bumpScale: 0.6,
        roughness: 0.66,
        metalness: 0.03
      });
      const kraft = new THREE.MeshStandardMaterial({
        map: textures.kraft.color,
        bumpMap: textures.kraft.bump,
        bumpScale: 0.4,
        roughness: 0.84,
        metalness: 0.02,
        side: THREE.DoubleSide
      });
      const screen = new THREE.MeshStandardMaterial({
        color: 0xdccaa4,
        roughness: 0.88,
        metalness: 0.0,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide
      });
      const formex = new THREE.MeshStandardMaterial({
        color: 0xf1f3f5,
        roughness: 0.52,
        metalness: 0.05
      });
      const cord = new THREE.MeshStandardMaterial({
        color: 0x424a56,
        roughness: 0.48,
        metalness: 0.2
      });

      const list = [
        bamboo, bambooDark, nodeRing, steel, drumBlue, drumRim,
        floorMat, kraft, screen, formex, cord
      ];
      list.forEach(function (m) {
        m.userData.baseEmissive = m.emissive.clone();
        m.userData.baseOpacity = m.opacity;
        m.userData.baseTransparent = m.transparent;
        m.userData.partId = partId;
      });

      return {
        bamboo, bambooDark, nodeRing, steel, drumBlue, drumRim,
        floorMat, kraft, screen, formex, cord,
        used: new Set()
      };
    }

    function makeCollector(mats) {
      return {
        bamboo: [],
        bambooDark: [],
        nodeRing: [],
        lattice: [],
        steel: [],
        cord: [],
        mats: mats
      };
    }

    function pushSegment(list, p1, p2, radius) {
      _vA.set(p1[0], p1[1], p1[2]);
      _vB.set(p2[0], p2[1], p2[2]);
      _dir.subVectors(_vB, _vA);
      const len = _dir.length();
      if (len < 0.05) return;
      _mid.addVectors(_vA, _vB).multiplyScalar(0.5);
      _quat.setFromUnitVectors(UP, _dir.normalize());
      _scale.set(radius, len, radius);
      _mat4.compose(_mid, _quat, _scale);
      list.push(_mat4.clone());
    }

    function addPole(col, p1, p2, radius, matKey, withNodes) {
      const r = radius || 1.5;
      const key = matKey || 'bamboo';
      pushSegment(col[key], p1, p2, r);
      if (withNodes) {
        const dx = p2[0] - p1[0];
        const dy = p2[1] - p1[1];
        const dz = p2[2] - p1[2];
        const len = Math.hypot(dx, dy, dz);
        const step = 38;
        if (len > 42) {
          const count = Math.floor(len / step);
          for (let i = 1; i <= count; i++) {
            const t = (i * step) / (len + 8);
            if (t <= 0.08 || t >= 0.92) continue;
            const cx = p1[0] + dx * t;
            const cy = p1[1] + dy * t;
            const cz = p1[2] + dz * t;
            const ux = (dx / len) * 0.7;
            const uy = (dy / len) * 0.7;
            const uz = (dz / len) * 0.7;
            pushSegment(
              col.nodeRing,
              [cx - ux, cy - uy, cz - uz],
              [cx + ux, cy + uy, cz + uz],
              r * 1.15
            );
          }
        }
      }
    }

    function flushCollector(col, targetGroup, partId) {
      const specs = [
        { key: 'bamboo', geo: unitCylHigh, mat: col.mats.bamboo },
        { key: 'bambooDark', geo: unitCylHigh, mat: col.mats.bambooDark },
        { key: 'nodeRing', geo: unitCylLow, mat: col.mats.nodeRing },
        { key: 'lattice', geo: unitCylLow, mat: col.mats.bambooDark },
        { key: 'steel', geo: unitCylHigh, mat: col.mats.steel },
        { key: 'cord', geo: unitCylLow, mat: col.mats.cord }
      ];

      specs.forEach(function (s) {
        const arr = col[s.key];
        if (!arr || arr.length === 0) return;
        const im = new THREE.InstancedMesh(s.geo, s.mat, arr.length);
        for (let i = 0; i < arr.length; i++) {
          im.setMatrixAt(i, arr[i]);
        }
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingBox();
        im.computeBoundingSphere();
        im.castShadow = true;
        im.receiveShadow = true;
        im.userData.partId = partId;
        targetGroup.add(im);
        col.mats.used.add(s.mat);
      });
    }

    function registerPart(partSpec, group, mats, subControllers) {
      group.userData.partId = partSpec.id;
      group.traverse(function (child) {
        child.userData.partId = partSpec.id;
        if (child.isMesh && child.material) {
          mats.used.add(child.material);
        }
      });

      const box = new THREE.Box3().setFromObject(group);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      partsMap[partSpec.id] = {
        spec: partSpec,
        group: group,
        materials: Array.from(mats.used),
        localBox: box,
        localCenter: center,
        localSize: size,
        baseY: box.min.y,
        subControllers: subControllers || null
      };
      root.add(group);
    }

    function addTriangleMesh(group, a, b, c, mat, partId) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array([
        a[0], a[1], a[2],
        b[0], b[1], b[2],
        c[0], c[1], c[2]
      ]);
      // Simple planar UV projection for woven texture
      const uvs = new Float32Array([
        0, 0,
        1, 0,
        0.5, 1
      ]);
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.partId = partId;
      group.add(mesh);
      return mesh;
    }

    function addDiamondLatticeRect(col, originFn, u0, u1, v0, v1, pitch, radius) {
      // Builds 3D +45 deg and -45 deg split-bamboo strips clipped strictly to [u0..u1] x [v0..v1]
      const du = u1 - u0;
      const dv = v1 - v0;
      const cMin1 = (u0 - v1);
      const cMax1 = (u1 - v0);
      const step = pitch * Math.SQRT2;

      for (let c = cMin1 + step * 0.5; c < cMax1; c += step) {
        // u - v = c => v = u - c
        const ua = Math.max(u0, v0 + c);
        const ub = Math.min(u1, v1 + c);
        if (ub - ua > 2) {
          addPole(col, originFn(ua, ua - c, 0.35), originFn(ub, ub - c, 0.35), radius, 'lattice', false);
        }
      }

      const cMin2 = (u0 + v0);
      const cMax2 = (u1 + v1);
      for (let c = cMin2 + step * 0.5; c < cMax2; c += step) {
        // u + v = c => v = c - u
        const ua = Math.max(u0, c - v1);
        const ub = Math.min(u1, c - v0);
        if (ub - ua > 2) {
          addPole(col, originFn(ua, c - ua, -0.35), originFn(ub, c - ub, -0.35), radius, 'lattice', false);
        }
      }
      void du; void dv;
    }

    // ---------------------------------------------------------
    // Architectural Presentation Base Plinth (non-selectable ground reference)
    // ---------------------------------------------------------
    const basePlate = new THREE.Group();
    basePlate.name = 'BasePlinth';
    const plinthMat = new THREE.MeshStandardMaterial({
      map: textures.plinth,
      roughness: 0.78,
      metalness: 0.08
    });
    const plinthMesh = new THREE.Mesh(new THREE.BoxGeometry(364, 7, 364), plinthMat);
    plinthMesh.position.set(0, -3.5, 0);
    plinthMesh.receiveShadow = true;
    basePlate.add(plinthMesh);

    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xc29b59,
      roughness: 0.45,
      metalness: 0.5
    });
    const rimBevel = new THREE.Mesh(new THREE.BoxGeometry(366, 1.4, 366), trimMat);
    rimBevel.position.set(0, -6.4, 0);
    basePlate.add(rimBevel);
    root.add(basePlate);

    // ---------------------------------------------------------
    // STEP 01: 4 Steel Anchoring Piles & Guide Collars
    // ---------------------------------------------------------
    (function buildStep01() {
      const spec = ns.SPECS.getPartById('step-01');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const pileSpecs = [
        { x: 0, z: 136.5, dir: [0, 0, 1] },
        { x: 0, z: -136.5, dir: [0, 0, -1] },
        { x: -136.5, z: 0, dir: [-1, 0, 0] },
        { x: 136.5, z: 0, dir: [1, 0, 0] }
      ];
      const subPiles = [];

      pileSpecs.forEach(function (ps) {
        const sub = new THREE.Group();
        const col = makeCollector(mats);
        // Main steel pile (-6 to 150 mm)
        addPole(col, [ps.x, -6, ps.z], [ps.x, 150, ps.z], 1.75, 'steel', false);
        // Top cap & base flange
        addPole(col, [ps.x, 148, ps.z], [ps.x, 151.5, ps.z], 2.3, 'steel', false);
        addPole(col, [ps.x, -0.2, ps.z], [ps.x, 2.2, ps.z], 3.0, 'steel', false);
        // Guide collar at floor beam level (Y = 29..34 mm)
        addPole(col, [ps.x, 29, ps.z], [ps.x, 34, ps.z], 3.2, 'steel', false);
        // Tie link to frame
        addPole(col, [ps.x, 31.5, ps.z], [ps.x - ps.dir[0] * 5, 31.5, ps.z - ps.dir[2] * 5], 1.1, 'steel', false);
        flushCollector(col, sub, spec.id);
        group.add(sub);
        subPiles.push({ group: sub, dir: new THREE.Vector3(ps.dir[0], 0, ps.dir[2]) });
      });

      registerPart(spec, group, mats, function (explodeFactor, mode) {
        const dist = mode === 'exploded-3d' ? spec.radialExplode * explodeFactor : 0;
        subPiles.forEach(function (sp) {
          sp.group.position.copy(sp.dir).multiplyScalar(dist);
        });
      });
    })();

    // ---------------------------------------------------------
    // STEP 02: Đà nền ghép đôi (4 doubled sleepers)
    // ---------------------------------------------------------
    (function buildStep02() {
      const spec = ns.SPECS.getPartById('step-02');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      [-132, -44, 44, 132].forEach(function (x) {
        addPole(col, [x - 1.55, 1.5, -132], [x - 1.55, 1.5, 132], 1.5, 'bambooDark', true);
        addPole(col, [x + 1.55, 1.5, -132], [x + 1.55, 1.5, 132], 1.5, 'bambooDark', true);
      });

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 03: Cột trốn (4 x 5 = 20 stub columns)
    // ---------------------------------------------------------
    (function buildStep03() {
      const spec = ns.SPECS.getPartById('step-03');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      [-132, -44, 44, 132].forEach(function (x) {
        [-132, -66, 0, 66, 132].forEach(function (z) {
          addPole(col, [x, 3, z], [x, 27, z], 1.5, 'bamboo', false);
        });
      });

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 04: Dầm sàn 2 lớp & 32 giằng chéo chữ A/X
    // ---------------------------------------------------------
    (function buildStep04() {
      const spec = ns.SPECS.getPartById('step-04');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      // Layer 1: 4 x 264 mm along Z
      [-132, -44, 44, 132].forEach(function (x) {
        addPole(col, [x, 28.5, -132], [x, 28.5, 132], 1.5, 'bambooDark', true);
      });

      // Layer 2: 5 x 296 mm along X (overhangs 16 mm on both -X and +X)
      [-132, -66, 0, 66, 132].forEach(function (z) {
        addPole(col, [-148, 31.5, z], [148, 31.5, z], 1.5, 'bamboo', true);
      });

      // 32 diagonal V-braces along perimeter bays
      // X = -132 and +132 faces (4 bays x 2 diagonals x 2 faces = 16)
      const zBays = [[-132, -66], [-66, 0], [0, 66], [66, 132]];
      [-132, 132].forEach(function (x) {
        zBays.forEach(function (b) {
          const zMid = (b[0] + b[1]) * 0.5;
          addPole(col, [x, 3.5, zMid], [x, 27, b[0] + 2], 1.3, 'bambooDark', false);
          addPole(col, [x, 3.5, zMid], [x, 27, b[1] - 2], 1.3, 'bambooDark', false);
        });
      });

      // Z = -132 and +132 faces (3 bays x 2 diagonals + 2 extra inner X-braces = 16)
      const xBays = [[-132, -44], [-44, 44], [44, 132]];
      [-132, 132].forEach(function (z) {
        xBays.forEach(function (b) {
          const xMid = (b[0] + b[1]) * 0.5;
          addPole(col, [xMid, 3.5, z], [b[0] + 3, 27, z], 1.3, 'bambooDark', false);
          addPole(col, [xMid, 3.5, z], [b[1] - 3, 27, z], 1.3, 'bambooDark', false);
        });
        // Extra counter-bracing on outer bays
        addPole(col, [-130, 3.5, z], [-92, 27, z], 1.2, 'bambooDark', false);
        addPole(col, [130, 3.5, z], [92, 27, z], 1.2, 'bambooDark', false);
      });

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 05: 16 Phao thùng phi 200L (4 x 4 ô)
    // ---------------------------------------------------------
    (function buildStep05() {
      const spec = ns.SPECS.getPartById('step-05');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);

      const drumBodyGeo = new THREE.CylinderGeometry(11.5, 11.5, 35, 18);
      drumBodyGeo.rotateX(Math.PI / 2); // Orient axis along Z

      const drumRibGeo = new THREE.CylinderGeometry(12.15, 12.15, 1.8, 18);
      drumRibGeo.rotateX(Math.PI / 2);

      const drumChimeGeo = new THREE.CylinderGeometry(11.9, 11.9, 1.4, 18);
      drumChimeGeo.rotateX(Math.PI / 2);

      // Mathematically collision-free 4x4 layout inside the 3x4 stub-column bays
      const xPositions = [-88, -21, 21, 88];
      const zPositions = [-99, -33, 33, 99];
      const total = xPositions.length * zPositions.length;

      const bodyIM = new THREE.InstancedMesh(drumBodyGeo, mats.drumBlue, total);
      const ribIM = new THREE.InstancedMesh(drumRibGeo, mats.drumRim, total * 2);
      const chimeIM = new THREE.InstancedMesh(drumChimeGeo, mats.drumRim, total * 2);
      const col = makeCollector(mats);

      let bIdx = 0;
      let rIdx = 0;
      let cIdx = 0;
      const m4 = new THREE.Matrix4();

      xPositions.forEach(function (x) {
        zPositions.forEach(function (z) {
          m4.makeTranslation(x, 15, z);
          bodyIM.setMatrixAt(bIdx++, m4);

          m4.makeTranslation(x, 15, z - 6.5);
          ribIM.setMatrixAt(rIdx++, m4);
          m4.makeTranslation(x, 15, z + 6.5);
          ribIM.setMatrixAt(rIdx++, m4);

          m4.makeTranslation(x, 15, z - 16.8);
          chimeIM.setMatrixAt(cIdx++, m4);
          m4.makeTranslation(x, 15, z + 16.8);
          chimeIM.setMatrixAt(cIdx++, m4);

          // Straps hooking drum up to floor beam layer
          addPole(col, [x - 10.5, 22, z - 8], [x - 10.5, 29, z - 8], 0.55, 'cord', false);
          addPole(col, [x + 10.5, 22, z + 8], [x + 10.5, 29, z + 8], 0.55, 'cord', false);
        });
      });

      [bodyIM, ribIM, chimeIM].forEach(function (im) {
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingBox();
        im.computeBoundingSphere();
        im.castShadow = true;
        im.receiveShadow = true;
        group.add(im);
      });

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 06A: Dầm phụ & Mặt sàn
    // ---------------------------------------------------------
    (function buildStep06a() {
      const spec = ns.SPECS.getPartById('step-06a');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      // 13 floor joists spaced 22 mm
      for (let i = 0; i < 13; i++) {
        const x = -132 + i * 22;
        addPole(col, [x, 34.5, -132], [x, 34.5, 132], 1.45, 'bambooDark', false);
      }
      flushCollector(col, group, spec.id);

      // Main floor slab 264 x 264 x 1.5 mm with plank groove texture
      const slab = new THREE.Mesh(new THREE.BoxGeometry(264, 1.5, 264), mats.floorMat);
      slab.position.set(0, 36.75, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 06B: Hệ cột 4 module (16 cột góc tạo cột đôi & cụm 4 giữa)
    // ---------------------------------------------------------
    (function buildStep06b() {
      const spec = ns.SPECS.getPartById('step-06b');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const quads = [
        { sx: -1, sz: -1 },
        { sx: -1, sz: 1 },
        { sx: 1, sz: -1 },
        { sx: 1, sz: 1 }
      ];
      const subMods = [];

      quads.forEach(function (q) {
        const sub = new THREE.Group();
        const col = makeCollector(mats);
        const innerX = q.sx * 1.85;
        const outerX = q.sx * 130.15;
        const innerZ = q.sz * 1.85;
        const outerZ = q.sz * 130.15;

        [
          [innerX, innerZ],
          [outerX, innerZ],
          [innerX, outerZ],
          [outerX, outerZ]
        ].forEach(function (pt) {
          addPole(col, [pt[0], 33, pt[1]], [pt[0], 145, pt[1]], 1.55, 'bamboo', true);
        });

        flushCollector(col, sub, spec.id);
        group.add(sub);
        subMods.push({ group: sub, dir: new THREE.Vector3(q.sx, 0, q.sz) });
      });

      registerPart(spec, group, mats, function (explodeFactor, mode) {
        const fan = mode === 'exploded-3d' ? spec.moduleFan * explodeFactor : 0;
        subMods.forEach(function (sm) {
          sm.group.position.copy(sm.dir).multiplyScalar(fan);
        });
      });
    })();

    // ---------------------------------------------------------
    // STEP 07: Khung đỉnh & 28 đòn tay trần (giàn hoa)
    // ---------------------------------------------------------
    (function buildStep07() {
      const spec = ns.SPECS.getPartById('step-07');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      const quads = [
        { x0: -132, x1: 0, z0: -132, z1: 0, sx: -1, sz: -1 },
        { x0: -132, x1: 0, z0: 0, z1: 132, sx: -1, sz: 1 },
        { x0: 0, x1: 132, z0: -132, z1: 0, sx: 1, sz: -1 },
        { x0: 0, x1: 132, z0: 0, z1: 132, sx: 1, sz: 1 }
      ];

      quads.forEach(function (q) {
        const ix0 = q.x0 + 1.85;
        const ix1 = q.x1 - 1.85;
        const iz0 = q.z0 + 1.85;
        const iz1 = q.z1 - 1.85;

        // 4 top beams per module
        addPole(col, [ix0, 146.5, iz0], [ix1, 146.5, iz0], 1.5, 'bambooDark', true);
        addPole(col, [ix0, 146.5, iz1], [ix1, 146.5, iz1], 1.5, 'bambooDark', true);
        addPole(col, [ix0, 146.5, iz0], [ix0, 146.5, iz1], 1.5, 'bambooDark', true);
        addPole(col, [ix1, 146.5, iz0], [ix1, 146.5, iz1], 1.5, 'bambooDark', true);

        // 7 ceiling pergola purlins per module (140 mm, overhanging 4 mm at outer edges)
        const pStart = q.z0 - (q.sz < 0 ? 4 : 0);
        const pEnd = q.z1 + (q.sz > 0 ? 4 : 0);
        for (let i = 0; i < 7; i++) {
          const px = q.x0 + 4 + i * 20.6;
          addPole(col, [px, 149.5, pStart], [px, 149.5, pEnd], 1.45, 'bamboo', true);
        }
      });

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 08: Khối nội thất WC & Bếp (Formex trắng)
    // ---------------------------------------------------------
    (function buildStep08() {
      const spec = ns.SPECS.getPartById('step-08');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);

      // WC block: 48 x 36 x 88 mm placed near central cluster (NW inner quadrant)
      const wc = new THREE.Mesh(new THREE.BoxGeometry(48, 88, 36), mats.formex);
      wc.position.set(-30, 37.5 + 44, -24);
      wc.castShadow = true;
      wc.receiveShadow = true;
      group.add(wc);

      // Subtle WC door trim & handle
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(22, 68, 1.2), mats.bambooDark);
      doorFrame.position.set(-30, 37.5 + 34, -5.8);
      group.add(doorFrame);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6, 2.2), mats.steel);
      handle.position.set(-22, 37.5 + 34, -5.0);
      group.add(handle);

      // Kitchen / storage block: 48 x 48 x 70 mm (adjacent in NE inner quadrant)
      const kitchen = new THREE.Mesh(new THREE.BoxGeometry(48, 70, 48), mats.formex);
      kitchen.position.set(30, 37.5 + 35, -30);
      kitchen.castShadow = true;
      kitchen.receiveShadow = true;
      group.add(kitchen);

      // Countertop & stainless basin accent
      const counter = new THREE.Mesh(new THREE.BoxGeometry(49, 2, 49), mats.bambooDark);
      counter.position.set(30, 37.5 + 70.5, -30);
      group.add(counter);

      const sink = new THREE.Mesh(new THREE.BoxGeometry(16, 1.5, 14), mats.steel);
      sink.position.set(36, 37.5 + 71.5, -24);
      group.add(sink);

      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 09: Tấm tường, cửa lưới mắt cáo & sàn hiên (Pinwheel 4 faces)
    // ---------------------------------------------------------
    (function buildStep09() {
      const spec = ns.SPECS.getPartById('step-09');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);

      const faceAngles = [
        { rotY: 0, normal: [0, 0, 1], hasOpenDoor: false },             // +Z (Front-Right)
        { rotY: Math.PI / 2, normal: [1, 0, 0], hasOpenDoor: false },   // +X (Back-Right)
        { rotY: Math.PI, normal: [0, 0, -1], hasOpenDoor: false },      // -Z (Back-Left)
        { rotY: -Math.PI / 2, normal: [-1, 0, 0], hasOpenDoor: true }   // -X (Front-Left, open hinged leaf visible in hero)
      ];

      const subFaces = [];

      faceAngles.forEach(function (fa) {
        const faceGroup = new THREE.Group();
        faceGroup.rotation.y = fa.rotY;
        const col = makeCollector(mats);

        function toFace(u, v, outOffset) {
          return [u, v, 130.5 + (outOffset || 0)];
        }

        // 1) CLOSED WALL HALF: u in [-129 .. -3] (126 mm wide)
        // Top lintel & bottom sill
        addPole(col, toFace(-129, 143, 0), toFace(-3, 143, 0), 1.4, 'bambooDark', false);
        addPole(col, toFace(-129, 123, 0), toFace(-3, 123, 0), 1.4, 'bambooDark', false);
        addPole(col, toFace(-129, 47, 0), toFace(-3, 47, 0), 1.4, 'bambooDark', false);
        addPole(col, toFace(-129, 38.5, 0), toFace(-3, 38.5, 0), 1.4, 'bambooDark', false);

        // 18 horizontal bamboo wall slats (Y = 49..121, ~4.1 mm spacing)
        for (let s = 0; s < 18; s++) {
          const vy = 49.5 + s * 4.2;
          addPole(col, toFace(-128.5, vy, 0.2), toFace(-3.5, vy, 0.2), 1.35, 'bamboo', false);
        }

        // Translucent warm screen backing behind slats for crisp architectural contrast
        const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(124, 74), mats.screen);
        wallBack.position.set(-66, 85, 129.3);
        faceGroup.add(wallBack);

        // Upper 45-deg diamond lattice frieze (Y = 124..142)
        addDiamondLatticeRect(col, toFace, -128, -4, 124, 142, 8.2, 0.72);
        // Lower decorative diamond lattice band (Y = 39..46.5)
        addDiamondLatticeRect(col, toFace, -128, -4, 39, 46.5, 7.5, 0.65);

        // 2) OPEN DOORWAY + VERANDA DECK HALF: u in [3 .. 129] (126 mm wide)
        // Lintel beam at height 80 mm above floor (Y = 117.5)
        addPole(col, toFace(3, 117.5, 0), toFace(129, 117.5, 0), 1.5, 'bambooDark', false);
        addPole(col, toFace(3, 143, 0), toFace(129, 143, 0), 1.4, 'bambooDark', false);

        // Door jambs framing central doorway [36 .. 96] (60 mm clear opening)
        addPole(col, toFace(36, 37.5, 0), toFace(36, 117.5, 0), 1.5, 'bambooDark', false);
        addPole(col, toFace(96, 37.5, 0), toFace(96, 117.5, 0), 1.5, 'bambooDark', false);
        addPole(col, toFace(20, 37.5, 0), toFace(20, 117.5, 0), 1.2, 'bambooDark', false);
        addPole(col, toFace(112, 37.5, 0), toFace(112, 117.5, 0), 1.2, 'bambooDark', false);

        // Tall flanking 45-deg diamond lattice sidelights
        addDiamondLatticeRect(col, toFace, 4, 35, 38.5, 116.5, 8.2, 0.72);
        addDiamondLatticeRect(col, toFace, 97, 128, 38.5, 116.5, 8.2, 0.72);

        // Transom slats above lintel (Y = 120..141)
        for (let t = 0; t < 5; t++) {
          const vy = 121.5 + t * 4.6;
          addPole(col, toFace(4, vy, 0.1), toFace(128, vy, 0.1), 1.3, 'bamboo', false);
        }

        // Open hinged lattice door leaf on Front-Left (-X) bay matching hero photo
        if (fa.hasOpenDoor) {
          const doorPivot = new THREE.Group();
          doorPivot.position.set(36, 37.5, 130.5);
          doorPivot.rotation.y = -Math.PI * 0.44;
          const dCol = makeCollector(mats);
          const toDoor = function (u, v, o) { return [u, v, o || 0]; };
          addPole(dCol, toDoor(0, 1, 0), toDoor(29, 1, 0), 1.3, 'bambooDark', false);
          addPole(dCol, toDoor(0, 78, 0), toDoor(29, 78, 0), 1.3, 'bambooDark', false);
          addPole(dCol, toDoor(0, 1, 0), toDoor(0, 78, 0), 1.3, 'bambooDark', false);
          addPole(dCol, toDoor(29, 1, 0), toDoor(29, 78, 0), 1.3, 'bambooDark', false);
          addPole(dCol, toDoor(0, 40, 0), toDoor(29, 40, 0), 1.2, 'bambooDark', false);
          addDiamondLatticeRect(dCol, toDoor, 1, 28, 2, 39, 8.0, 0.68);
          addDiamondLatticeRect(dCol, toDoor, 1, 28, 41, 77, 8.0, 0.68);
          flushCollector(dCol, doorPivot, spec.id);
          faceGroup.add(doorPivot);
        }

        // 3) FLIP-DOWN VERANDA DECK (96 x 48 mm projecting outward at Y = 37.5 mm)
        // Centered on doorway u = 66 => u in [18 .. 114], out z in [132 .. 180]
        addPole(col, [18, 37.5, 132], [114, 37.5, 132], 1.5, 'bambooDark', false);
        addPole(col, [18, 37.5, 178.5], [114, 37.5, 178.5], 1.5, 'bambooDark', false);
        addPole(col, [18, 37.5, 132], [18, 37.5, 178.5], 1.5, 'bambooDark', false);
        addPole(col, [114, 37.5, 132], [114, 37.5, 178.5], 1.5, 'bambooDark', false);

        // Closely spaced deck slats (step ~3.5 mm)
        for (let u = 21; u <= 111; u += 3.6) {
          addPole(col, [u, 38.8, 133], [u, 38.8, 177.5], 1.25, 'bamboo', false);
        }

        // 2 diagonal under-struts (40 mm) supporting veranda deck
        addPole(col, [24, 15, 132], [24, 36.5, 166], 1.45, 'bambooDark', false);
        addPole(col, [108, 15, 132], [108, 36.5, 166], 1.45, 'bambooDark', false);

        flushCollector(col, faceGroup, spec.id);
        group.add(faceGroup);
        subFaces.push({
          group: faceGroup,
          dir: new THREE.Vector3(fa.normal[0], 0, fa.normal[2])
        });
      });

      registerPart(spec, group, mats, function (explodeFactor, mode) {
        const dist = mode === 'exploded-3d' ? spec.faceRadialExplode * explodeFactor : 0;
        subFaces.forEach(function (sf) {
          sf.group.position.copy(sf.dir).multiplyScalar(dist);
        });
      });
    })();

    // ---------------------------------------------------------
    // STEP 10: Mái bằng, 4 mái hiên lật & ống thông gió
    // ---------------------------------------------------------
    (function buildStep10() {
      const spec = ns.SPECS.getPartById('step-10');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);

      // 3 Flat Roof panels (140 x 140 x 1.2 mm) leaving SE quadrant open double-height
      const flatCoords = [
        [-68, -68], // NW
        [-68, 68],  // SW
        [68, -68]   // NE
      ];
      flatCoords.forEach(function (c) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(138, 1.4, 138), mats.floorMat);
        slab.position.set(c[0], 151.7, c[1]);
        slab.castShadow = true;
        slab.receiveShadow = true;
        group.add(slab);
      });

      // Central Ventilation Pipe (Ø5 x 90 mm, protruding 70 mm above flat roof)
      const pipeGroup = new THREE.Group();
      const pipeOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 90, 14), mats.bambooDark);
      pipeOuter.position.set(-18, 132 + 45, -14);
      pipeOuter.castShadow = true;
      pipeGroup.add(pipeOuter);

      const pipeRim = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 3, 14), mats.steel);
      pipeRim.position.set(-18, 152.5, -14);
      pipeGroup.add(pipeRim);
      group.add(pipeGroup);

      // 4 Lifted Awnings (96 x 48 mm, tilted ~17 deg, propped by 2x 45mm struts)
      const faceAngles = [
        { rotY: 0, normal: [0, 0, 1] },
        { rotY: Math.PI / 2, normal: [1, 0, 0] },
        { rotY: Math.PI, normal: [0, 0, -1] },
        { rotY: -Math.PI / 2, normal: [-1, 0, 0] }
      ];
      const subAwnings = [];

      faceAngles.forEach(function (fa) {
        const awnGroup = new THREE.Group();
        awnGroup.rotation.y = fa.rotY;
        const col = makeCollector(mats);

        const hingeY = 123.5;
        const hingeZ = 132;
        const tiltRad = 0.29; // ~16.6 deg downward
        const outZ = hingeZ + Math.cos(tiltRad) * 48;
        const outY = hingeY - Math.sin(tiltRad) * 48;

        // 2 longitudinal edge poles (96 mm) + 2 side arms
        addPole(col, [18, hingeY, hingeZ], [114, hingeY, hingeZ], 1.45, 'bambooDark', false);
        addPole(col, [18, outY, outZ], [114, outY, outZ], 1.45, 'bambooDark', false);
        addPole(col, [18, hingeY, hingeZ], [18, outY, outZ], 1.45, 'bambooDark', false);
        addPole(col, [114, hingeY, hingeZ], [114, outY, outZ], 1.45, 'bambooDark', false);

        // Awning slats (step ~6 mm)
        for (let u = 24; u <= 108; u += 6.2) {
          addPole(col, [u, hingeY + 0.5, hingeZ], [u, outY + 0.5, outZ], 1.15, 'bamboo', false);
        }

        // Kraft shade cover on top of awning frame
        const cover = new THREE.Mesh(new THREE.PlaneGeometry(96, 48), mats.kraft);
        cover.position.set(66, (hingeY + outY) * 0.5 + 1.1, (hingeZ + outZ) * 0.5);
        cover.rotation.x = -Math.PI / 2 + tiltRad;
        cover.castShadow = true;
        cover.receiveShadow = true;
        awnGroup.add(cover);

        // 2 diagonal prop struts (45 mm) from outer corners back to jambs
        addPole(col, [22, 86, 132], [22, outY - 0.5, outZ - 6], 1.3, 'bambooDark', false);
        addPole(col, [110, 86, 132], [110, outY - 0.5, outZ - 6], 1.3, 'bambooDark', false);

        flushCollector(col, awnGroup, spec.id);
        group.add(awnGroup);
        subAwnings.push({ group: awnGroup, dir: new THREE.Vector3(fa.normal[0], 0, fa.normal[2]) });
      });

      registerPart(spec, group, mats, function (explodeFactor, mode) {
        const dist = mode === 'exploded-3d' ? spec.awningRadialExplode * explodeFactor : 0;
        subAwnings.forEach(function (sa) {
          sa.group.position.copy(sa.dir).multiplyScalar(dist);
        });
      });
    })();

    // ---------------------------------------------------------
    // STEP 11: Khung mái chóp (4 chóp) & Vành đỉnh trung tâm
    // ---------------------------------------------------------
    (function buildStep11() {
      const spec = ns.SPECS.getPartById('step-11');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      // Each quadrant pyramid spans from inner valley (0) to outer eave (±144), apex at (±66, 213, ±66)
      const pyramids = [
        { x0: -144, x1: 0, z0: -144, z1: 0, ax: -66, az: -66 },
        { x0: -144, x1: 0, z0: 0, z1: 144, ax: -66, az: 66 },
        { x0: 0, x1: 144, z0: -144, z1: 0, ax: 66, az: -66 },
        { x0: 0, x1: 144, z0: 0, z1: 144, ax: 66, az: 66 }
      ];

      const baseY = 153;
      const apexY = 213;
      const midY = 183;

      pyramids.forEach(function (p) {
        const c1 = [p.x0, baseY, p.z0];
        const c2 = [p.x1, baseY, p.z0];
        const c3 = [p.x1, baseY, p.z1];
        const c4 = [p.x0, baseY, p.z1];
        const apex = [p.ax, apexY, p.az];

        // 4 base rim poles
        addPole(col, c1, c2, 1.45, 'bambooDark', true);
        addPole(col, c2, c3, 1.45, 'bambooDark', true);
        addPole(col, c3, c4, 1.45, 'bambooDark', true);
        addPole(col, c4, c1, 1.45, 'bambooDark', true);

        // 4 corner hip rafters (kèo góc)
        addPole(col, c1, apex, 1.45, 'bamboo', true);
        addPole(col, c2, apex, 1.45, 'bamboo', true);
        addPole(col, c3, apex, 1.45, 'bamboo', true);
        addPole(col, c4, apex, 1.45, 'bamboo', true);

        // 4 mid-edge common rafters (kèo giữa cạnh)
        const mx0 = (p.x0 + p.x1) * 0.5;
        const mz0 = (p.z0 + p.z1) * 0.5;
        addPole(col, [mx0, baseY, p.z0], apex, 1.3, 'bamboo', false);
        addPole(col, [mx0, baseY, p.z1], apex, 1.3, 'bamboo', false);
        addPole(col, [p.x0, baseY, mz0], apex, 1.3, 'bamboo', false);
        addPole(col, [p.x1, baseY, mz0], apex, 1.3, 'bamboo', false);

        // 4 mid-slope collar purlins (xà gồ vòng giữa dốc)
        const m1 = [(c1[0] + apex[0]) * 0.5, midY, (c1[2] + apex[2]) * 0.5];
        const m2 = [(c2[0] + apex[0]) * 0.5, midY, (c2[2] + apex[2]) * 0.5];
        const m3 = [(c3[0] + apex[0]) * 0.5, midY, (c3[2] + apex[2]) * 0.5];
        const m4 = [(c4[0] + apex[0]) * 0.5, midY, (c4[2] + apex[2]) * 0.5];
        addPole(col, m1, m2, 1.25, 'bambooDark', false);
        addPole(col, m2, m3, 1.25, 'bambooDark', false);
        addPole(col, m3, m4, 1.25, 'bambooDark', false);
        addPole(col, m4, m1, 1.25, 'bambooDark', false);
      });

      // Central Crown Support Columns (4 x 72 mm) & Crown Ring (64 x 64 mm at Y = 225)
      const rHalf = 32;
      [
        [-rHalf, -rHalf],
        [rHalf, -rHalf],
        [rHalf, rHalf],
        [-rHalf, rHalf]
      ].forEach(function (pt) {
        addPole(col, [pt[0] * 0.38, 151, pt[1] * 0.38], [pt[0], 225, pt[1]], 1.5, 'bambooDark', false);
      });

      addPole(col, [-rHalf, 225, -rHalf], [rHalf, 225, -rHalf], 1.5, 'bamboo', false);
      addPole(col, [rHalf, 225, -rHalf], [rHalf, 225, rHalf], 1.5, 'bamboo', false);
      addPole(col, [rHalf, 225, rHalf], [-rHalf, 225, rHalf], 1.5, 'bamboo', false);
      addPole(col, [-rHalf, 225, rHalf], [-rHalf, 225, -rHalf], 1.5, 'bamboo', false);

      // Tie beams linking 4 pyramid apexes
      addPole(col, [-66, 213, -66], [66, 213, -66], 1.35, 'bambooDark', false);
      addPole(col, [-66, 213, 66], [66, 213, 66], 1.35, 'bambooDark', false);
      addPole(col, [-66, 213, -66], [-66, 213, 66], 1.35, 'bambooDark', false);
      addPole(col, [66, 213, -66], [66, 213, 66], 1.35, 'bambooDark', false);

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 12: Tấm lợp mái chóp (chỉ lợp 2 mặt ngoài, mở lỗ tam giác trong)
    // ---------------------------------------------------------
    (function buildStep12() {
      const spec = ns.SPECS.getPartById('step-12');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);

      const pyramids = [
        // NW: outer faces are -X and -Z
        {
          apex: [-66, 213.9, -66],
          faces: [
            [[-144.8, 153, -144.8], [-144.8, 153, 0], [-66, 213.9, -66]], // -X outer
            [[0, 153, -144.8], [-144.8, 153, -144.8], [-66, 213.9, -66]]  // -Z outer
          ]
        },
        // SW: outer faces are -X and +Z
        {
          apex: [-66, 213.9, 66],
          faces: [
            [[-144.8, 153, 0], [-144.8, 153, 144.8], [-66, 213.9, 66]],   // -X outer
            [[-144.8, 153, 144.8], [0, 153, 144.8], [-66, 213.9, 66]]     // +Z outer
          ]
        },
        // NE: outer faces are +X and -Z
        {
          apex: [66, 213.9, -66],
          faces: [
            [[144.8, 153, 0], [144.8, 153, -144.8], [66, 213.9, -66]],    // +X outer
            [[144.8, 153, -144.8], [0, 153, -144.8], [66, 213.9, -66]]    // -Z outer
          ]
        },
        // SE: outer faces are +X and +Z
        {
          apex: [66, 213.9, 66],
          faces: [
            [[144.8, 153, 144.8], [144.8, 153, 0], [66, 213.9, 66]],      // +X outer
            [[0, 153, 144.8], [144.8, 153, 144.8], [66, 213.9, 66]]       // +Z outer
          ]
        }
      ];

      pyramids.forEach(function (p) {
        p.faces.forEach(function (tri) {
          addTriangleMesh(group, tri[0], tri[1], tri[2], mats.kraft, spec.id);
        });
      });

      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 13: Tán mái hình sao 360 mm & 4 dây giằng chỉ cước
    // ---------------------------------------------------------
    (function buildStep13() {
      const spec = ns.SPECS.getPartById('step-13');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      const center = [0, 234, 0];
      const tips = [
        [0, 216, 180],   // +Z tip
        [180, 216, 0],   // +X tip
        [0, 216, -180],  // -Z tip
        [-180, 216, 0]   // -X tip
      ];
      const valleys = [
        [66, 224, 66],   // SE indent
        [66, 224, -66],  // NE indent
        [-66, 224, -66], // NW indent
        [-66, 224, 66]   // SW indent
      ];

      // 2 main cross spines (360 mm tip to tip, arched slightly through center)
      addPole(col, tips[3], center, 1.55, 'bambooDark', true);
      addPole(col, center, tips[1], 1.55, 'bambooDark', true);
      addPole(col, tips[2], center, 1.55, 'bambooDark', true);
      addPole(col, center, tips[0], 1.55, 'bambooDark', true);

      // 8 star edge bamboo poles & 8 membrane triangles
      for (let i = 0; i < 4; i++) {
        const t = tips[i];
        const vRight = valleys[i];
        const vLeft = valleys[(i + 3) % 4];

        addPole(col, t, vRight, 1.4, 'bamboo', false);
        addPole(col, t, vLeft, 1.4, 'bamboo', false);

        // Subtle upward offset +0.6 mm for crisp canvas above poles
        const cUp = [center[0], center[1] + 0.7, center[2]];
        const tUp = [t[0], t[1] + 0.7, t[2]];
        const vrUp = [vRight[0], vRight[1] + 0.7, vRight[2]];
        const vlUp = [vLeft[0], vLeft[1] + 0.7, vLeft[2]];

        addTriangleMesh(group, cUp, tUp, vrUp, mats.kraft, spec.id);
        addTriangleMesh(group, cUp, vlUp, tUp, mats.kraft, spec.id);
      }

      // 4 short vertical auxiliary struts (15 mm) from pyramid apexes up to star indents
      valleys.forEach(function (v) {
        addPole(col, [v[0], 213, v[2]], v, 1.35, 'bambooDark', false);
      });

      // 4 taut grey guy-wires from sharp star tips down to valley eave corners
      const anchors = [
        [0, 153, 144],
        [144, 153, 0],
        [0, 153, -144],
        [-144, 153, 0]
      ];
      for (let i = 0; i < 4; i++) {
        addPole(col, tips[i], anchors[i], 0.55, 'cord', false);
      }

      flushCollector(col, group, spec.id);
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // STEP 14 (OPTIONAL): 8-Member Family Extension along +X
    // ---------------------------------------------------------
    (function buildStep14() {
      const spec = ns.SPECS.getPartById('step-14');
      const group = new THREE.Group();
      const mats = createPartMaterials(spec.id);
      const col = makeCollector(mats);

      // Footprint: X in [132 .. 264], Z in [-132 .. 132]
      // 1) Sleepers & stub columns & floor beams
      [176, 264].forEach(function (x) {
        addPole(col, [x - 1.5, 1.5, -132], [x - 1.5, 1.5, 132], 1.5, 'bambooDark', true);
        addPole(col, [x + 1.5, 1.5, -132], [x + 1.5, 1.5, 132], 1.5, 'bambooDark', true);
        [-132, -66, 0, 66, 132].forEach(function (z) {
          addPole(col, [x, 3, z], [x, 27, z], 1.5, 'bamboo', false);
        });
        addPole(col, [x, 28.5, -132], [x, 28.5, 132], 1.5, 'bambooDark', true);
      });

      [-132, -66, 0, 66, 132].forEach(function (z) {
        addPole(col, [132, 31.5, z], [280, 31.5, z], 1.5, 'bamboo', true);
      });

      // V-braces on +X face (X = 264)
      [[-132, -66], [-66, 0], [0, 66], [66, 132]].forEach(function (b) {
        const zm = (b[0] + b[1]) * 0.5;
        addPole(col, [264, 3.5, zm], [264, 27, b[0] + 2], 1.3, 'bambooDark', false);
        addPole(col, [264, 3.5, zm], [264, 27, b[1] - 2], 1.3, 'bambooDark', false);
      });

      // 8 Oil drums (2 x 4)
      const drumGeo = new THREE.CylinderGeometry(11.5, 11.5, 35, 16);
      drumGeo.rotateX(Math.PI / 2);
      const drumIM = new THREE.InstancedMesh(drumGeo, mats.drumBlue, 8);
      let dIdx = 0;
      const m4 = new THREE.Matrix4();
      [154, 220].forEach(function (x) {
        [-99, -33, 33, 99].forEach(function (z) {
          m4.makeTranslation(x, 15, z);
          drumIM.setMatrixAt(dIdx++, m4);
        });
      });
      drumIM.instanceMatrix.needsUpdate = true;
      drumIM.computeBoundingBox();
      drumIM.computeBoundingSphere();
      drumIM.castShadow = true;
      group.add(drumIM);

      // Floor joists & deck
      for (let x = 154; x <= 264; x += 22) {
        addPole(col, [x, 34.5, -132], [x, 34.5, 132], 1.45, 'bambooDark', false);
      }
      const extFloor = new THREE.Mesh(new THREE.BoxGeometry(132, 1.5, 264), mats.floorMat);
      extFloor.position.set(198, 36.75, 0);
      extFloor.castShadow = true;
      extFloor.receiveShadow = true;
      group.add(extFloor);

      // 6 Module columns & top pergola
      [134, 262.2].forEach(function (x) {
        [-130.2, -1.8, 1.8, 130.2].forEach(function (z) {
          addPole(col, [x, 33, z], [x, 145, z], 1.55, 'bamboo', true);
        });
      });
      [[-132, 0], [0, 132]].forEach(function (zb) {
        addPole(col, [134, 146.5, zb[0] + 1.8], [262.2, 146.5, zb[0] + 1.8], 1.5, 'bambooDark', false);
        addPole(col, [134, 146.5, zb[1] - 1.8], [262.2, 146.5, zb[1] - 1.8], 1.5, 'bambooDark', false);
        addPole(col, [262.2, 146.5, zb[0] + 1.8], [262.2, 146.5, zb[1] - 1.8], 1.5, 'bambooDark', false);
        for (let i = 0; i < 7; i++) {
          const px = 136 + i * 20.6;
          addPole(col, [px, 149.5, zb[0]], [px, 149.5, zb[1]], 1.4, 'bamboo', false);
        }
      });

      // Flat roofs on extension
      [-66, 66].forEach(function (cz) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(132, 1.4, 132), mats.floorMat);
        slab.position.set(198, 151.7, cz);
        slab.castShadow = true;
        group.add(slab);
      });

      // Outer slatted wall on +X (SE half) & doorway + veranda on +X (NE half)
      for (let s = 0; s < 18; s++) {
        const vy = 49.5 + s * 4.2;
        addPole(col, [263, vy, 3], [263, vy, 129], 1.3, 'bamboo', false);
      }
      addPole(col, [263, 117.5, -129], [263, 117.5, -3], 1.4, 'bambooDark', false);
      addPole(col, [263, 37.5, -96], [263, 117.5, -96], 1.4, 'bambooDark', false);
      addPole(col, [263, 37.5, -36], [263, 117.5, -36], 1.4, 'bambooDark', false);
      // Extension veranda deck
      addPole(col, [264, 37.5, -114], [310, 37.5, -114], 1.4, 'bambooDark', false);
      addPole(col, [264, 37.5, -18], [310, 37.5, -18], 1.4, 'bambooDark', false);
      addPole(col, [310, 37.5, -114], [310, 37.5, -18], 1.4, 'bambooDark', false);
      for (let z = -111; z <= -21; z += 4.2) {
        addPole(col, [265, 38.8, z], [309, 38.8, z], 1.2, 'bamboo', false);
      }

      // 2 Extension pyramid roofs + outer cladding
      [
        { z0: -144, z1: 0, az: -66 },
        { z0: 0, z1: 144, az: 66 }
      ].forEach(function (ep) {
        const apex = [198, 213, ep.az];
        const c1 = [132, 153, ep.z0];
        const c2 = [276, 153, ep.z0];
        const c3 = [276, 153, ep.z1];
        const c4 = [132, 153, ep.z1];
        addPole(col, c1, c2, 1.45, 'bambooDark', false);
        addPole(col, c2, c3, 1.45, 'bambooDark', false);
        addPole(col, c3, c4, 1.45, 'bambooDark', false);
        addPole(col, c4, c1, 1.45, 'bambooDark', false);
        [c1, c2, c3, c4].forEach(function (c) {
          addPole(col, c, apex, 1.4, 'bamboo', false);
        });
        addTriangleMesh(group, [276.6, 153, ep.z1], [276.6, 153, ep.z0], [198, 213.8, ep.az], mats.kraft, spec.id);
      });

      // Extended star canopy tip
      const extCenter = [132, 232, 0];
      const extTip = [308, 216, 0];
      addPole(col, [0, 234, 0], extCenter, 1.5, 'bambooDark', false);
      addPole(col, extCenter, extTip, 1.5, 'bambooDark', false);
      addPole(col, extTip, [198, 224, 66], 1.4, 'bamboo', false);
      addPole(col, extTip, [198, 224, -66], 1.4, 'bamboo', false);
      addPole(col, [198, 213, 66], [198, 224, 66], 1.35, 'bambooDark', false);
      addPole(col, [198, 213, -66], [198, 224, -66], 1.35, 'bambooDark', false);
      addTriangleMesh(group, [132, 232.7, 0], [308, 216.7, 0], [198, 224.7, 66], mats.kraft, spec.id);
      addTriangleMesh(group, [132, 232.7, 0], [198, 224.7, -66], [308, 216.7, 0], mats.kraft, spec.id);

      flushCollector(col, group, spec.id);
      group.visible = false;
      registerPart(spec, group, mats);
    })();

    // ---------------------------------------------------------
    // Guide lines group (shown during Exploded 3D mode)
    // ---------------------------------------------------------
    const guideLinesGroup = new THREE.Group();
    guideLinesGroup.name = 'ExplodeGuideLines';
    guideLinesGroup.visible = false;
    const guideMat = new THREE.LineDashedMaterial({
      color: 0xf0be6f,
      dashSize: 6,
      gapSize: 5,
      transparent: true,
      opacity: 0.48
    });

    function createGuideLine(from, to) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(from[0], from[1], from[2]),
        new THREE.Vector3(to[0], to[1], to[2])
      ]);
      const line = new THREE.Line(geo, guideMat);
      line.computeLineDistances();
      guideLinesGroup.add(line);
    }

    // Vertical centerline & 4 corner alignment guides
    [
      [-132, -132],
      [-132, 132],
      [132, -132],
      [132, 132]
    ].forEach(function (pt) {
      createGuideLine([pt[0], -120, pt[1]], [pt[0], 560, pt[1]]);
    });
    // Horizontal radial guides for oil drums & WC/kitchen
    createGuideLine([-100, 15, 0], [-265, -12, 45]);
    createGuideLine([40, 65, 0], [245, 72, 45]);
    root.add(guideLinesGroup);

    // Unused unitBox retained only if needed later; clean up if unused
    unitBox.dispose();

    return {
      root,
      partsMap,
      guideLinesGroup,
      basePlate,
      setExtensionVisible: function (visible) {
        if (partsMap['step-14']) {
          partsMap['step-14'].group.visible = !!visible;
        }
      }
    };
  };
})(window.BambooHouse);
