import * as THREE from "three";
import type { SceneKF } from "./keyframes";

/**
 * Screen-space backdrop: soft silver-white gradient, ambient glow and vignette.
 * Rendered as an "opaque" object so the glass transmission pass can refract it.
 */
export function createBackdrop() {
  const uniforms = {
    uWarm: { value: 0 },
    uGlow: { value: new THREE.Vector3(0.5, 0.8, 0.8) },
    uAspect: { value: 1 },
    uTime: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uWarm; uniform vec3 uGlow; uniform float uAspect; uniform float uTime;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 uv = vUv;
        vec3 top = vec3(0.945, 0.952, 0.960);
        vec3 bottom = vec3(0.886, 0.896, 0.912);
        vec3 col = mix(bottom, top, smoothstep(0.0, 1.0, uv.y));
        vec2 g = vec2((uGlow.x*0.5+0.5), (uGlow.y*0.5+0.5));
        vec2 d = (uv - g) * vec2(uAspect, 1.0);
        float glow = exp(-dot(d,d) * 2.6) * uGlow.z;
        vec3 warmWhite = mix(vec3(1.0), vec3(1.0, 0.972, 0.918), uWarm);
        col = mix(col, warmWhite, clamp(glow, 0.0, 1.0) * 0.7);
        vec2 v = (uv - 0.5) * vec2(uAspect, 1.0);
        float vig = smoothstep(0.35, 1.25, length(v));
        col = mix(col, vec3(0.85, 0.862, 0.88), vig * 0.6);
        col += (hash(uv * 900.0 + fract(uTime)) - 0.5) * 0.006;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

const BEAMS = 7;

/**
 * Tyndall light shafts: soft white cones with drifting scattering bands.
 * Uses custom blending on a non-transparent material so the beams are part of the
 * opaque list — the glass then refracts the light passing behind it.
 */
export function createRays() {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1, 1, 1, 1);
  geo.translate(0, -0.5, 0);
  const beams: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; w: number; i: number; phase: number; jitter: number; slot: number }[] = [];
  // hand-tuned irregular layout: a broad wash, a few medium shafts and two thin bright ones
  const LAYOUT = [
    { w: 2.6, i: 0.42, jitter: 0.0, slot: 0.2 },
    { w: 0.55, i: 0.9, jitter: -0.012, slot: -2.4 },
    { w: 1.1, i: 0.62, jitter: 0.018, slot: -1.3 },
    { w: 0.4, i: 1.0, jitter: -0.02, slot: 0.6 },
    { w: 1.3, i: 0.5, jitter: 0.01, slot: 1.5 },
    { w: 0.7, i: 0.75, jitter: 0.025, slot: 2.6 },
    { w: 1.8, i: 0.32, jitter: -0.03, slot: -0.6 },
  ];
  for (let i = 0; i < BEAMS; i++) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 1 },
        uSeed: { value: Math.random() },
        uWarm: { value: 0 },
      },
      transparent: false,
      depthWrite: false,
      depthTest: true,
      toneMapped: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform float uTime, uIntensity, uSeed, uWarm;
        void main(){
          float along = 1.0 - vUv.y;
          float w = mix(0.22, 1.0, along);
          float x = (vUv.x - 0.5) / (0.5 * w);
          float across = exp(-x * x * 1.7);
          float start = smoothstep(0.0, 0.14, along);
          float end = pow(1.0 - along, 1.7);
          // slow scattering structure inside the shaft — dust drifting through light
          float s1 = sin(vUv.x * 19.0 + uSeed * 40.0 + uTime * 0.12);
          float s2 = sin(along * 6.0 - uTime * 0.32 + uSeed * 9.0);
          float s3 = sin((vUv.x * 5.0 - along * 3.0) + uTime * 0.07 + uSeed * 3.0);
          float scatter = 0.62 + 0.22 * s1 * s2 + 0.16 * s3;
          float a = across * start * end * scatter * uIntensity;
          vec3 col = mix(vec3(1.0), vec3(1.0, 0.95, 0.85), uWarm);
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = -5;
    mesh.frustumCulled = false;
    group.add(mesh);
    beams.push({ mesh, mat, ...LAYOUT[i], phase: Math.random() * 10 });
  }

  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpC = new THREE.Vector3();
  const v2e = new THREE.Vector2();
  const v2s = new THREE.Vector2();
  const v2d = new THREE.Vector2();
  /** Beam data in aspect-corrected NDC, fed to the particle shader for light-dependent visibility. */
  const ndc = {
    origin: Array.from({ length: BEAMS }, () => new THREE.Vector2()),
    dir: Array.from({ length: BEAMS }, () => new THREE.Vector2()),
    len: new Float32Array(BEAMS),
    width: new Float32Array(BEAMS),
    intensity: new Float32Array(BEAMS),
  };

  function update(k: SceneKF["rays"], t: number, hw: number, hh: number, camera: THREE.Camera, aspect: number, reduced: boolean) {
    const z = -3.5;
    const depthScale = (camera.position.z - z) / camera.position.z;
    const ox = k.ox * hw * depthScale;
    const oy = k.oy * hh * depthScale;
    beams.forEach((b, i) => {
      const off = b.slot;
      const sway = reduced ? 0 : Math.sin(t * 0.12 + b.phase) * 0.02;
      const angle = k.angle + off * k.spread + b.jitter + sway;
      const width = k.width * b.w * 0.75;
      const breathe = reduced ? 1 : 0.78 + 0.22 * Math.sin(t * 0.27 + b.phase * 2);
      b.mesh.position.set(ox + off * 0.55, oy, z - Math.abs(off) * 0.3);
      b.mesh.rotation.z = angle;
      b.mesh.scale.set(width, k.len, 1);
      b.mat.uniforms.uTime.value = t;
      b.mat.uniforms.uIntensity.value = k.intensity * b.i * breathe * 0.5;
      b.mat.uniforms.uWarm.value = k.warm;
      b.mesh.visible = k.intensity > 0.01;

      // projected beam (origin, direction, length, end half-width) for particles
      b.mesh.updateMatrixWorld();
      tmpA.set(0, 0, 0).applyMatrix4(b.mesh.matrixWorld).project(camera);
      tmpB.set(0, -1, 0).applyMatrix4(b.mesh.matrixWorld).project(camera);
      tmpC.set(0.5, -1, 0).applyMatrix4(b.mesh.matrixWorld).project(camera);
      const o = ndc.origin[i].set(tmpA.x * aspect, tmpA.y);
      const e = v2e.set(tmpB.x * aspect, tmpB.y);
      const side = v2s.set(tmpC.x * aspect, tmpC.y);
      const d = v2d.copy(e).sub(o);
      ndc.len[i] = Math.max(d.length(), 0.001);
      ndc.width[i] = side.distanceTo(e);
      ndc.dir[i].copy(d.normalize());
      ndc.intensity[i] = b.mat.uniforms.uIntensity.value;
    });
  }

  function dispose() {
    geo.dispose();
    beams.forEach((b) => b.mat.dispose());
  }

  return { group, update, ndc, count: BEAMS, dispose };
}
