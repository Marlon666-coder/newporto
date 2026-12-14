import * as THREE from "three";
import { universe } from "@/lib/universe-store";
import type { DeviceTier } from "@/lib/motion";
import { KEYFRAMES_NARROW, KEYFRAMES_WIDE, sampleKF, type SceneKF } from "./keyframes";
import { createGlass, createLiquidGlass, createSilver, createFrameGeometry, radialTexture } from "./materials";
import { createBackdrop, createRays } from "./atmosphere";
import { createGoldDust } from "./particles";

export interface UniverseOptions {
  tier: DeviceTier;
  reducedMotion: boolean;
  onReady?: () => void;
  onContextLost?: () => void;
}

const FOV = 35;
const ORB_SIZES = [0.34, 0.22, 0.16, 0.28, 0.12, 0.2, 0.14];
const ABOUT_SPOTS: [number, number, number][] = [
  [0.62, -0.55, -0.5], [0.95, 0.05, -1.5], [-0.92, 0.72, -2], [0.4, 0.85, -2.5], [-0.15, -0.86, -1], [0.78, -0.9, -0.4], [-0.6, -0.8, -2.2],
];
const PROJECT_SPOTS: [number, number, number][] = [
  [-0.95, 0.8, -4], [0.95, 0.75, -4.5], [-0.9, -0.85, -3.5], [0.92, -0.8, -4], [0.05, 0.95, -5], [-0.5, -0.95, -4.5], [0.55, 0.95, -5],
];

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
const damp = (dt: number, lambda: number) => 1 - Math.exp(-dt * lambda);

function createStudio() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0xd2d6dc, side: THREE.BackSide }));
  env.add(room);
  const panel = (w: number, h: number, color: THREE.ColorRepresentation, intensity: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  // softboxes
  panel(16, 7, 0xffffff, 3.2, [0, 14, 4]);
  panel(6, 14, 0xfff6e6, 2.4, [-14, 3, 6]);
  panel(5, 12, 0xffffff, 1.8, [14, 2, 3]);
  // dark flags → crisp edge definition
  panel(4, 28, 0x1d1f24, 1, [-11, 0, -10]);
  panel(3, 28, 0x2a2d33, 1, [12, 0, -8]);
  panel(40, 8, 0x5c616b, 1, [0, -12, 0]);
  panel(2.5, 22, 0x30333a, 1, [4, 0, 14]);
  panel(2, 22, 0x3a3d44, 1, [-6, 0, 13]);
  return env;
}

export function createUniverse(canvas: HTMLCanvasElement, opts: UniverseOptions) {
  const { tier } = opts;
  let reduced = opts.reducedMotion;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: tier !== "low",
    alpha: false,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setClearColor("#F3F4F6", 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const r = renderer as THREE.WebGLRenderer & { transmissionResolutionScale?: number };
  if ("transmissionResolutionScale" in r) r.transmissionResolutionScale = tier === "high" ? 1 : 0.5;

  const maxDpr = tier === "high" ? 1.75 : tier === "mid" ? 1.4 : 1.2;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  camera.position.set(0, 0, 10);

  // Studio environment for physically based reflections — generated procedurally (no network fetch).
  // Bright softboxes + a few dark flags give the clear glass crisp, readable edges on a white set.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = createStudio();
  const envTex = pmrem.fromScene(room, 0.025).texture;
  scene.environment = envTex;

  const sun = new THREE.DirectionalLight(0xfff6e8, 1.8);
  sun.position.set(5, 8, 6);
  scene.add(sun);
  const cursorLight = new THREE.PointLight(0xffffff, 18, 0, 2);
  cursorLight.position.set(0, 0, 5);
  scene.add(cursorLight);

  // ── atmosphere ────────────────────────────────────────────────
  const backdrop = createBackdrop();
  scene.add(backdrop.mesh);
  const rays = createRays();
  scene.add(rays.group);

  const glowTex = radialTexture([[0, "rgba(255,252,244,0.9)"], [0.25, "rgba(255,252,244,0.45)"], [0.55, "rgba(255,252,244,0.12)"], [1, "rgba(255,252,244,0)"]]);
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex, transparent: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    opacity: 0.9,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat);
  glow.renderOrder = -4;
  scene.add(glow);

  const shadowTex = radialTexture([[0, "rgba(40,40,46,0.5)"], [0.4, "rgba(40,40,46,0.2)"], [1, "rgba(40,40,46,0)"]]);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex, transparent: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadow.renderOrder = -3;
  scene.add(shadow);

  // ── glass objects ─────────────────────────────────────────────
  const seg = tier === "high" ? 160 : tier === "mid" ? 110 : 72;
  const blobGeo = new THREE.SphereGeometry(1, seg, seg);
  const liquid = createLiquidGlass(tier);
  const blob = new THREE.Mesh(blobGeo, liquid.material);
  scene.add(blob);

  const silver = createSilver();
  const ringGeo = new THREE.TorusGeometry(1.62, 0.0055, 12, 260);
  const ring = new THREE.Mesh(ringGeo, silver);
  scene.add(ring);

  const glassMat = createGlass(tier);
  const frameGeo = createFrameGeometry();
  const frame = new THREE.Mesh(frameGeo, createGlass(tier, { thickness: 0.45, roughness: 0.05 }, 0.5));
  scene.add(frame);

  const orbGeo = new THREE.SphereGeometry(1, 48, 48);
  const orbs = ORB_SIZES.map((s) => {
    const m = new THREE.Mesh(orbGeo, glassMat);
    m.userData.size = s;
    m.scale.setScalar(0.001);
    scene.add(m);
    return m;
  });

  // ── gold dust ─────────────────────────────────────────────────
  const count = reduced ? 1400 : tier === "high" ? 5200 : tier === "mid" ? 2800 : 1200;
  const dust = createGoldDust(count, rays.count);
  scene.add(dust.points);

  // ── scroll → scene mapping ────────────────────────────────────
  let anchors: { top: number; id: number }[] = [];
  function computeAnchors() {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    anchors = els
      .map((el) => ({ top: el.getBoundingClientRect().top + window.scrollY, id: Number(el.dataset.scene) || 0 }))
      .sort((a, b) => a.top - b.top);
    universe.anchorsDirty = false;
  }
  function sceneFromScroll() {
    if (!anchors.length) return 0;
    const vh = window.innerHeight;
    const p = window.scrollY + vh * 0.5;
    let s = anchors[0].id;
    for (let j = 1; j < anchors.length; j++) {
      const t = anchors[j].top;
      s += smoothstep(t - vh * 0.6, t + vh * 0.12, p) * (anchors[j].id - anchors[j - 1].id);
    }
    return s;
  }

  // ── sizing ────────────────────────────────────────────────────
  let width = 0, height = 0, aspect = 1;
  function resize(force = false) {
    const w = window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (!force && w === width && Math.abs(h - height) < 120) return;
    width = w; height = h; aspect = w / h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    backdrop.uniforms.uAspect.value = aspect;
    dust.uniforms.uAspect.value = aspect;
    dust.uniforms.uPixelRatio.value = dpr;
    dust.uniforms.uScale.value = h / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    universe.anchorsDirty = true;
  }
  const onResize = () => resize();
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(() => (universe.anchorsDirty = true));
  ro.observe(document.body);
  resize(true);

  // ── state ─────────────────────────────────────────────────────
  const kf = {} as SceneKF;
  computeAnchors();
  let curS = sceneFromScroll();
  let t = Math.random() * 20;
  let lastScroll = window.scrollY;
  let vel = 0;
  const mouse = new THREE.Vector2();
  let mouseStrength = 0;
  let hoverBlob = 0;
  let swirl = 0;
  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const orbTarget = new THREE.Vector3();
  const orbA = new THREE.Vector3();
  const orbB = new THREE.Vector3();
  const blobPos = new THREE.Vector3();
  let last = performance.now();
  let ready = false;
  let disposed = false;
  let frameTimes = 0, frameCount = 0;

  function orbScene(sc: number, i: number, narrow: boolean, hw: number, hh: number, out: THREE.Vector3): number {
    const n = orbs.length;
    const k = narrow ? 0.62 : 1;
    switch (sc) {
      case 0: {
        const a = (i / n) * Math.PI * 2 + t * 0.06 + i * 0.3;
        const rr = (2.25 + (i % 3) * 0.55) * kf.blob.s / 1.55 * k + 0.4;
        out.set(blobPos.x + Math.cos(a) * rr * 1.25, blobPos.y + Math.sin(a) * rr * 0.72, -0.8 + ((i * 37) % 5) * 0.35 - 0.6);
        return 1;
      }
      case 1: {
        const s = ABOUT_SPOTS[i];
        out.set(s[0] * hw, s[1] * hh + Math.sin(t * 0.5 + i) * 0.12, s[2]);
        return 0.7;
      }
      case 2: {
        const s = PROJECT_SPOTS[i];
        out.set(s[0] * hw * 1.05, s[1] * hh, s[2]);
        return 0.65;
      }
      case 3: {
        const a = (i / n) * Math.PI * 2 + t * 0.22;
        const R = Math.min(hw * 0.84, 5.4);
        out.set(Math.cos(a) * R, -0.05 * hh + Math.sin(a) * R * 0.16, Math.sin(a) * R * 0.5 - 1);
        return 0.85;
      }
      case 4: {
        out.set(-hw * (narrow ? 0.93 : 0.88) + Math.sin(t * 0.4 + i) * 0.08, hh * (0.78 - i * 0.26), -0.8 - (i % 2) * 0.6);
        return 0.55;
      }
      default: {
        const a = (i / n) * Math.PI * 2 + t * 0.3;
        const rr = Math.max(kf.blob.s, 0.4) * 1.9 + (i % 2) * 0.35;
        out.set(blobPos.x + Math.cos(a) * rr, blobPos.y + Math.sin(a) * rr * 0.34 + ((i % 3) - 1) * 0.25, blobPos.z + Math.sin(a) * rr * 0.8);
        return 0.72;
      }
    }
  }

  function frameLoop() {
    if (disposed) return;
    const now = performance.now();
    const dtRaw = (now - last) / 1000;
    last = now;
    if (document.hidden) return;
    const dt = Math.min(dtRaw, 1 / 20);
    const speed = reduced ? 0.2 : 1;
    t += dt * speed;

    // adaptive resolution: drop DPR if we can't hold ~45fps
    frameTimes += dtRaw; frameCount++;
    if (frameCount >= 90) {
      const avg = frameTimes / frameCount;
      if (avg > 0.024 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25);
        resize(true);
      }
      frameTimes = 0; frameCount = 0;
    }

    if (universe.anchorsDirty) computeAnchors();
    const targetS = sceneFromScroll();
    curS += (targetS - curS) * damp(dt, reduced ? 14 : 3.4);
    universe.scene = curS;

    const narrow = aspect < 0.95;
    sampleKF(narrow ? KEYFRAMES_NARROW : KEYFRAMES_WIDE, curS, kf);

    // scroll velocity
    const sy = window.scrollY;
    vel += (sy - lastScroll - vel) * damp(dt, 6);
    lastScroll = sy;
    universe.velocity = vel;

    // pointer
    const p = universe.pointer;
    const pointerOn = p.active && p.fine && !reduced;
    mouse.x += (p.nx - mouse.x) * damp(dt, 5);
    mouse.y += (p.ny - mouse.y) * damp(dt, 5);
    mouseStrength += ((pointerOn ? 1 : 0) - mouseStrength) * damp(dt, 3);

    universe.pulse *= Math.exp(-dt * 1.4);
    swirl += (universe.pulse - swirl) * damp(dt, 4);

    // camera with subtle spatial parallax
    const camZ = kf.camZ;
    camera.position.set(mouse.x * 0.35 * mouseStrength, mouse.y * 0.22 * mouseStrength, camZ);
    camera.lookAt(0, 0, -1);
    const hh = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camZ;
    const hw = hh * aspect;

    // cursor light
    cursorLight.position.set(mouse.x * hw, mouse.y * hh, 4.5);
    cursorLight.intensity = 6 + 16 * mouseStrength;

    // ── liquid glass centrepiece
    const bs = kf.blob.s * (1 + swirl * 0.05);
    blobPos.set(
      kf.blob.fx * hw + mouse.x * 0.18 * mouseStrength,
      kf.blob.fy * hh + Math.sin(t * 0.7) * 0.09 + mouse.y * 0.12 * mouseStrength,
      kf.blob.z
    );
    blob.position.copy(blobPos);
    blob.scale.setScalar(Math.max(bs, 0.0001));
    blob.visible = bs > 0.01;
    blob.rotation.y += dt * 0.12 * speed;
    blob.rotation.x += (-mouse.y * 0.35 * mouseStrength - blob.rotation.x) * damp(dt, 3);
    blob.rotation.z += (mouse.x * 0.12 * mouseStrength - blob.rotation.z) * damp(dt, 3);

    // hover attraction: wobble more when the pointer approaches the glass
    tmpV.copy(blobPos).project(camera);
    const dx = (tmpV.x - p.nx) * aspect, dy = tmpV.y - p.ny;
    const near = pointerOn ? smoothstep(0.75, 0.1, Math.hypot(dx, dy)) : 0;
    hoverBlob += (near - hoverBlob) * damp(dt, 3);
    liquid.uniforms.uTime.value = t;
    liquid.uniforms.uAmp.value = (reduced ? 0.03 : 0.05) + swirl * 0.06 + hoverBlob * 0.04;
    tmpQ.copy(blob.quaternion).invert();
    const ms = Math.min(Math.hypot(mouse.x, mouse.y), 1) * mouseStrength + 0.001;
    liquid.uniforms.uMouse.value.set(mouse.x, mouse.y, 0.7).normalize().applyQuaternion(tmpQ).multiplyScalar(ms);

    ring.position.copy(blobPos);
    const rs = bs * kf.ring;
    ring.scale.setScalar(Math.max(rs, 0.0001));
    ring.visible = rs > 0.01;
    ring.rotation.set(1.3 + Math.sin(t * 0.21) * 0.06 + mouse.y * 0.12 * mouseStrength, 0.22 + Math.cos(t * 0.17) * 0.05 + mouse.x * 0.1 * mouseStrength, t * 0.05);

    glow.position.set(blobPos.x - 0.35, blobPos.y + 0.35, blobPos.z - 1.6);
    glow.scale.setScalar(Math.max(bs * 3.4, 0.0001));
    glowMat.opacity = 0.4 * Math.min(bs / 0.6, 1);
    glow.visible = bs > 0.02;

    shadow.position.set(blobPos.x + 0.1, blobPos.y - bs * 1.42, blobPos.z - 0.4);
    shadow.scale.set(Math.max(bs * 2.6, 0.0001), Math.max(bs * 0.5, 0.0001), 1);
    shadowMat.opacity = 0.5 * Math.min(bs / 0.8, 1) * (0.85 + Math.sin(t * 0.7) * 0.08);
    shadow.visible = bs > 0.05;

    // ── glass frame
    const fs = kf.frame.s;
    frame.visible = fs > 0.01;
    frame.position.set(kf.frame.fx * hw, kf.frame.fy * hh + Math.sin(t * 0.5) * 0.05, kf.frame.z);
    frame.scale.setScalar(Math.max(fs, 0.0001));
    frame.rotation.set(kf.frame.rx + mouse.y * 0.08 * mouseStrength, kf.frame.ry + mouse.x * 0.14 * mouseStrength + Math.sin(t * 0.21) * 0.04, Math.sin(t * 0.17) * 0.015);

    // ── satellites
    const s0 = Math.floor(Math.min(curS, 4.999));
    const f = curS - s0;
    orbs.forEach((o, i) => {
      const scA = orbScene(s0, i, narrow, hw, hh, orbA);
      const scB = orbScene(Math.min(s0 + 1, 5), i, narrow, hw, hh, orbB);
      orbTarget.copy(orbA).lerp(orbB, f);
      orbTarget.y += Math.sin(t * 0.8 + i * 1.7) * 0.06;
      const sc = (scA + (scB - scA) * f) * o.userData.size * (narrow ? 0.65 : 1);
      o.position.lerp(orbTarget, damp(dt, reduced ? 12 : 4.5));
      const cur = o.scale.x;
      o.scale.setScalar(cur + (sc - cur) * damp(dt, 4));
      o.rotation.y += dt * 0.2;
    });

    // ── light & atmosphere
    rays.update(kf.rays, t, hw, hh, camera, aspect, reduced);
    backdrop.uniforms.uWarm.value = kf.bg.warm;
    backdrop.uniforms.uGlow.value.set(kf.bg.gx, kf.bg.gy, kf.bg.glow);
    backdrop.uniforms.uTime.value = t;

    // ── gold dust
    const u = dust.uniforms;
    u.uTime.value = t;
    u.uBox.value.set(hw * 1.35 + 1, hh * 1.3 + 0.5, 5.5);
    u.uMouse.value.set(p.nx, p.ny);
    u.uMouseStrength.value = mouseStrength;
    u.uBlob.value.copy(blobPos);
    u.uBlobR.value = blob.visible ? bs : 0;
    u.uOrbit.value = Math.min(1, kf.particles.orbit * (1 + hoverBlob * 0.5)) * smoothstep(0.05, 0.4, bs);
    u.uFocus.value.set(kf.particles.fx * hw, kf.particles.fy * hh, blobPos.z * kf.particles.converge);
    u.uFocusR.value = kf.particles.r;
    u.uClear.value = kf.particles.clear;
    u.uRing.value = kf.particles.ring;
    u.uRingR.value.set(Math.min(hw * 0.72, 4.8), -0.05 * hh, Math.min(hw * 0.42, 3));
    u.uConverge.value = kf.particles.converge;
    u.uAlpha.value = kf.particles.alpha * (tier === "low" ? 1.1 : 1);
    u.uSwirl.value = reduced ? 0 : swirl;
    u.uScrollVel.value = reduced ? 0 : THREE.MathUtils.clamp(vel * 0.0035, -0.7, 0.7);
    for (let i = 0; i < rays.count; i++) {
      u.uBeamO.value[i].copy(rays.ndc.origin[i]);
      u.uBeamD.value[i].copy(rays.ndc.dir[i]);
      u.uBeamL.value[i] = rays.ndc.len[i];
      u.uBeamW.value[i] = rays.ndc.width[i];
      u.uBeamI.value[i] = rays.ndc.intensity[i];
    }

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      opts.onReady?.();
    }
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  renderer.setAnimationLoop(frameLoop);

  return {
    setReducedMotion(v: boolean) {
      reduced = v;
    },
    /** Render a single frame at a given time (used for testing / screenshots). */
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onLost);
      ro.disconnect();
      rays.dispose();
      dust.dispose();
      [blobGeo, ringGeo, frameGeo, orbGeo, glow.geometry, shadow.geometry, backdrop.mesh.geometry].forEach((g) => g.dispose());
      [liquid.material, silver, glassMat, frame.material as THREE.Material, glowMat, shadowMat, backdrop.mesh.material as THREE.Material].forEach((m) => m.dispose());
      [glowTex, shadowTex, envTex].forEach((tx) => tx.dispose());
      pmrem.dispose();
      room.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
      renderer.dispose();
    },
  };
}

export type UniverseHandle = ReturnType<typeof createUniverse>;
