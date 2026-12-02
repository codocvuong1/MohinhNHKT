/**
 * Tạo bộ texture thủ công bằng Canvas2D và Studio Environment Map (PMREM)
 * giúp tre, sàn nan, vải kraft và thùng phi lên khối tự nhiên không cần tài nguyên ngoài.
 */
window.BambooHouse = window.BambooHouse || {};

(function (ns) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function configureTexture(tex, THREE, repeatX, repeatY, isColor) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function createBambooTextures(THREE, variant) {
    const w = 256;
    const h = 512;
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = w;
    colorCanvas.height = h;
    const ctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = w;
    bumpCanvas.height = h;
    const bctx = bumpCanvas.getContext('2d');

    const rand = mulberry32(variant === 'dark' ? 9127 : 4401);

    // Base gradient across circumference
    const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
    if (variant === 'dark') {
      baseGrad.addColorStop(0, '#b58d52');
      baseGrad.addColorStop(0.5, '#c79f62');
      baseGrad.addColorStop(1, '#b58d52');
    } else {
      baseGrad.addColorStop(0, '#cfb075');
      baseGrad.addColorStop(0.48, '#e1c58c');
      baseGrad.addColorStop(1, '#cfb075');
    }
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    // Longitudinal bamboo vascular fibers
    for (let i = 0; i < 420; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 35 + rand() * 140;
      const lw = 0.6 + rand() * 1.4;
      const dark = rand() > 0.42;
      ctx.strokeStyle = dark
        ? (variant === 'dark' ? 'rgba(95, 65, 28, 0.19)' : 'rgba(128, 92, 42, 0.16)')
        : 'rgba(255, 244, 214, 0.14)';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 1.5, y + len);
      ctx.stroke();

      bctx.strokeStyle = dark ? 'rgba(92,92,92,0.25)' : 'rgba(170,170,170,0.2)';
      bctx.lineWidth = lw;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x, y + len);
      bctx.stroke();
    }

    // Subtle transverse bamboo node bands
    const nodes = [128, 384];
    nodes.forEach(function (ny) {
      const nGrad = ctx.createLinearGradient(0, ny - 10, 0, ny + 10);
      nGrad.addColorStop(0, 'rgba(105, 72, 32, 0)');
      nGrad.addColorStop(0.45, 'rgba(92, 61, 24, 0.34)');
      nGrad.addColorStop(0.55, 'rgba(245, 224, 178, 0.28)');
      nGrad.addColorStop(1, 'rgba(105, 72, 32, 0)');
      ctx.fillStyle = nGrad;
      ctx.fillRect(0, ny - 10, w, 20);

      bctx.fillStyle = '#c8c8c8';
      bctx.fillRect(0, ny - 2, w, 4);
    });

    return {
      color: configureTexture(new THREE.CanvasTexture(colorCanvas), THREE, 1, 1, true),
      bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), THREE, 1, 1, false)
    };
  }

  function createFloorPlankTextures(THREE) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const bump = document.createElement('canvas');
    bump.width = size;
    bump.height = size;
    const bctx = bump.getContext('2d');

    const rand = mulberry32(2026);
    const planks = 44; // ~3mm groove intervals across half-span texture repeat
    const pw = size / planks;

    for (let i = 0; i < planks; i++) {
      const x = i * pw;
      const shade = Math.floor((rand() - 0.5) * 14);
      ctx.fillStyle = `rgb(${214 + shade}, ${184 + shade}, ${130 + Math.floor(shade * 0.7)})`;
      ctx.fillRect(x, 0, pw, size);

      bctx.fillStyle = '#9e9e9e';
      bctx.fillRect(x, 0, pw, size);

      // Plank bevel seam
      ctx.fillStyle = 'rgba(106, 77, 36, 0.45)';
      ctx.fillRect(x, 0, 1.4, size);

      bctx.fillStyle = '#383838';
      bctx.fillRect(x, 0, 1.8, size);

      // Subtle wood grain lines inside plank
      for (let g = 0; g < 6; g++) {
        const gx = x + 2 + rand() * Math.max(1, pw - 3);
        ctx.fillStyle = 'rgba(130, 96, 48, 0.11)';
        ctx.fillRect(gx, 0, 0.8, size);
      }
    }

    return {
      color: configureTexture(new THREE.CanvasTexture(canvas), THREE, 2, 2, true),
      bump: configureTexture(new THREE.CanvasTexture(bump), THREE, 2, 2, false)
    };
  }

  function createKraftRoofTextures(THREE) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const bump = document.createElement('canvas');
    bump.width = size;
    bump.height = size;
    const bctx = bump.getContext('2d');

    const rand = mulberry32(7731);

    ctx.fillStyle = '#e2d6b5';
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, size, size);

    // Fine woven canvas / raw kraft fibers
    for (let y = 0; y < size; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,250,235,0.16)' : 'rgba(148,125,84,0.08)';
      ctx.fillRect(0, y, size, 1.5);
      bctx.fillStyle = y % 6 === 0 ? '#969696' : '#7a7a7a';
      bctx.fillRect(0, y, size, 1.5);
    }
    for (let x = 0; x < size; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(255,250,235,0.12)' : 'rgba(138,116,78,0.07)';
      ctx.fillRect(x, 0, 1.5, size);
    }

    // Subtle organic paper flecks
    for (let i = 0; i < 1600; i++) {
      const fx = rand() * size;
      const fy = rand() * size;
      const fs = 0.8 + rand() * 1.8;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(122, 98, 58, 0.14)' : 'rgba(255, 248, 228, 0.18)';
      ctx.fillRect(fx, fy, fs, fs);
    }

    return {
      color: configureTexture(new THREE.CanvasTexture(canvas), THREE, 2, 2, true),
      bump: configureTexture(new THREE.CanvasTexture(bump), THREE, 2, 2, false)
    };
  }

  function createOilDrumTextures(THREE) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#2c5988');
    grad.addColorStop(0.32, '#3d74ab');
    grad.addColorStop(0.55, '#34689c');
    grad.addColorStop(1, '#264f78');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const rand = mulberry32(5512);
    for (let i = 0; i < 320; i++) {
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(10,20,38,0.06)';
      ctx.fillRect(0, y, size, 1 + rand() * 2);
    }

    return {
      color: configureTexture(new THREE.CanvasTexture(canvas), THREE, 1, 1, true)
    };
  }

  function createPlinthTexture(THREE) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1d242e';
    ctx.fillRect(0, 0, size, size);

    // Subtle architectural grid lines
    ctx.strokeStyle = 'rgba(218, 179, 108, 0.08)';
    ctx.lineWidth = 1;
    const step = size / 8;
    for (let i = 1; i < 8; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 24);
      ctx.lineTo(p, size - 24);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(24, p);
      ctx.lineTo(size - 24, p);
      ctx.stroke();
    }

    // Outer technical border
    ctx.strokeStyle = 'rgba(218, 179, 108, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, size - 36, size - 36);

    return configureTexture(new THREE.CanvasTexture(canvas), THREE, 1, 1, true);
  }

  function createStudioEnvironment(THREE, renderer) {
    const w = 512;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Warm upper hemisphere + cool lower bounce
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0.0, '#ffe8c7');
    sky.addColorStop(0.35, '#8fa6c4');
    sky.addColorStop(0.52, '#283242');
    sky.addColorStop(1.0, '#11161f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Softbox key highlight
    const key = ctx.createRadialGradient(w * 0.28, h * 0.26, 6, w * 0.28, h * 0.26, 95);
    key.addColorStop(0, 'rgba(255, 248, 228, 0.95)');
    key.addColorStop(0.45, 'rgba(255, 226, 176, 0.45)');
    key.addColorStop(1, 'rgba(255, 226, 176, 0)');
    ctx.fillStyle = key;
    ctx.fillRect(0, 0, w, h);

    // Cool rim strip
    const rim = ctx.createRadialGradient(w * 0.78, h * 0.3, 6, w * 0.78, h * 0.3, 85);
    rim.addColorStop(0, 'rgba(195, 225, 255, 0.8)');
    rim.addColorStop(1, 'rgba(195, 225, 255, 0)');
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, w, h);

    const equirect = new THREE.CanvasTexture(canvas);
    equirect.mapping = THREE.EquirectangularReflectionMapping;
    equirect.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(equirect);
    equirect.dispose();
    pmrem.dispose();
    return envRT.texture;
  }

  ns.createTextures = function (THREE, renderer) {
    const bambooLight = createBambooTextures(THREE, 'light');
    const bambooDark = createBambooTextures(THREE, 'dark');
    const floor = createFloorPlankTextures(THREE);
    const kraft = createKraftRoofTextures(THREE);
    const drum = createOilDrumTextures(THREE);
    const plinth = createPlinthTexture(THREE);
    const envMap = renderer ? createStudioEnvironment(THREE, renderer) : null;

    return {
      bambooLight,
      bambooDark,
      floor,
      kraft,
      drum,
      plinth,
      envMap
    };
  };
})(window.BambooHouse);
