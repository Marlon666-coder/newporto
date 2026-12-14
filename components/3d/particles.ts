import * as THREE from "three";

/**
 * Champagne-gold dust — the signature particle system.
 * A single THREE.Points draw call; all motion (drift, wind, orbit, ring, convergence,
 * mouse repulsion, light response) is computed on the GPU from per-particle seeds.
 */
export const PALETTE = [
  { c: new THREE.Color("#D9BC7A"), w: 0.3 }, // champagne gold
  { c: new THREE.Color("#B8913A"), w: 0.3 }, // soft metallic gold
  { c: new THREE.Color("#EEDDB0"), w: 0.18 }, // pale gold
  { c: new THREE.Color("#F6E7C4"), w: 0.07 }, // warm golden white
  { c: new THREE.Color("#D4973A"), w: 0.15 }, // amber highlight
];

function pickColor(r: number) {
  let acc = 0;
  for (const p of PALETTE) {
    acc += p.w;
    if (r <= acc) return p.c;
  }
  return PALETTE[0].c;
}

export function createGoldDust(count: number, beams: number) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  const size = new Float32Array(count);
  const color = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = Math.random() * 2 - 1;
    pos[i * 3 + 1] = Math.random() * 2 - 1;
    pos[i * 3 + 2] = Math.random() * 2 - 1;
    for (let j = 0; j < 4; j++) seed[i * 4 + j] = Math.random();
    // mostly tiny, a few larger glints
    const r = Math.random();
    size[i] = r > 0.975 ? 0.1 + Math.random() * 0.08 : 0.022 + Math.pow(r, 3) * 0.06;
    const c = pickColor(Math.random());
    color[i * 3] = c.r;
    color[i * 3 + 1] = c.g;
    color[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uScale: { value: 1000 },
    uAspect: { value: 1 },
    uBox: { value: new THREE.Vector3(8, 5, 6) },
    uBoxZ: { value: -1.5 },
    uMouse: { value: new THREE.Vector2(10, 10) },
    uMouseStrength: { value: 0 },
    uBlob: { value: new THREE.Vector3() },
    uBlobR: { value: 1.5 },
    uOrbit: { value: 1 },
    uFocus: { value: new THREE.Vector3() },
    uFocusR: { value: 3 },
    uClear: { value: 0 },
    uRing: { value: 0 },
    uRingR: { value: new THREE.Vector3(4, -1.5, 2) },
    uConverge: { value: 0 },
    uAlpha: { value: 1 },
    uSwirl: { value: 0 },
    uScrollVel: { value: 0 },
    uBeamO: { value: Array.from({ length: beams }, () => new THREE.Vector2()) },
    uBeamD: { value: Array.from({ length: beams }, () => new THREE.Vector2(0, -1)) },
    uBeamL: { value: new Float32Array(beams) },
    uBeamW: { value: new Float32Array(beams) },
    uBeamI: { value: new Float32Array(beams) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    blending: THREE.NormalBlending,
    defines: { NB: beams },
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; attribute float aSize; attribute vec3 aColor;
      uniform float uTime, uPixelRatio, uScale, uAspect, uBoxZ;
      uniform vec3 uBox;
      uniform vec2 uMouse; uniform float uMouseStrength;
      uniform vec3 uBlob; uniform float uBlobR, uOrbit;
      uniform vec3 uFocus; uniform float uFocusR;
      uniform float uClear, uRing, uConverge, uAlpha, uSwirl, uScrollVel;
      uniform vec3 uRingR;
      uniform vec2 uBeamO[NB]; uniform vec2 uBeamD[NB];
      uniform float uBeamL[NB]; uniform float uBeamW[NB]; uniform float uBeamI[NB];
      varying float vAlpha; varying vec3 vColor; varying float vSoft; varying float vLight;

      vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
      mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

      void main(){
        float t = uTime;
        vec3 p = position * uBox + vec3(0.0, 0.0, uBoxZ);

        // 1. slow buoyant rise with wrap-around, gentle wind and a whisper of global rotation
        float sp = 0.04 + aSeed.y * 0.1;
        p.y = mod(p.y + t * sp + uBox.y, 2.0 * uBox.y) - uBox.y;
        p.x += sin(t * 0.13 + aSeed.x * 6.2831 + p.y * 0.35) * 0.42 + sin(t * 0.05 + aSeed.z * 6.2831) * 0.28;
        p.z += cos(t * 0.11 + aSeed.w * 6.2831) * 0.3;
        p = rotY(p - vec3(0.0,0.0,uBoxZ), t * 0.012 * (0.4 + aSeed.z)) + vec3(0.0,0.0,uBoxZ);

        // 2. cinematic swirl during transitions + scroll parallax by depth
        p.xy = rot(uSwirl * (0.15 + aSeed.x * 0.35)) * p.xy;
        p.y += uScrollVel * (0.25 + aSeed.y * 0.9);

        // 3. a share of particles orbit the liquid glass object
        if (aSeed.w < 0.16) {
          float a = aSeed.x * 6.2831 + t * (0.18 + aSeed.y * 0.22);
          float el = (aSeed.z - 0.5) * 2.2;
          float r = uBlobR * (1.18 + aSeed.y * 1.1);
          vec3 o = uBlob + vec3(cos(a) * cos(el) * r, sin(el) * r * 0.8, sin(a) * cos(el) * r);
          p = mix(p, o, uOrbit);
        }

        // 4. skills: a tilted ring of dust around the technology interface
        if (aSeed.w >= 0.16 && aSeed.w < 0.52) {
          float a = aSeed.x * 6.2831 + t * 0.1 * (0.6 + aSeed.y);
          float jitter = (aSeed.z - 0.5) * 0.9;
          vec3 o = vec3(cos(a) * (uRingR.x + jitter), uRingR.y + sin(a * 3.0 + t * 0.4) * 0.18 + jitter * 0.2, sin(a) * (uRingR.z + jitter) - 1.0);
          p = mix(p, o, uRing);
        }

        // 5. contact: everything gathers into a slowly turning golden nebula
        vec3 dir = normalize(aSeed.xyz * 2.0 - 1.0 + 1e-4);
        dir = rotY(dir, t * 0.07 * (0.5 + aSeed.w));
        vec3 tgt = uFocus + dir * uFocusR * (0.28 + pow(aSeed.y, 0.75) * 0.95) * vec3(1.35, 0.9, 1.0);
        p = mix(p, tgt, uConverge * (0.55 + aSeed.z * 0.45));

        // never sit inside the glass
        vec3 rel = p - uBlob;
        float dl = length(rel);
        if (dl < uBlobR * 1.06 && uBlobR > 0.05) p = uBlob + rel / max(dl, 1e-4) * uBlobR * 1.06;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mv;
        vec2 ndc = clip.xy / clip.w;

        // 6. mouse repulsion in screen space
        vec2 c = vec2(ndc.x * uAspect, ndc.y);
        vec2 m = vec2(uMouse.x * uAspect, uMouse.y);
        vec2 dm = c - m;
        float md = length(dm);
        float push = smoothstep(0.34, 0.0, md) * uMouseStrength * (0.5 + aSeed.y);
        c += (dm / max(md, 1e-4)) * push * 0.11;
        clip.xy = vec2(c.x / uAspect, c.y) * clip.w;
        gl_Position = clip;

        // 7. Tyndall response: particles brighten inside the light shafts
        float light = 0.0;
        for (int i = 0; i < NB; i++) {
          vec2 r2 = c - uBeamO[i];
          float al = dot(r2, uBeamD[i]) / uBeamL[i];
          float pr = abs(r2.x * uBeamD[i].y - r2.y * uBeamD[i].x);
          float w = uBeamW[i] * mix(0.16, 1.0, clamp(al, 0.0, 1.0)) + 1e-3;
          float q = pr / w;
          light += exp(-q * q * 2.4) * smoothstep(0.0, 0.1, al) * pow(clamp(1.0 - al, 0.0, 1.0), 1.35) * uBeamI[i];
        }
        light = clamp(light * 1.6, 0.0, 1.0);
        vLight = light;

        float depth = -mv.z;
        float fsize = aSize * (1.0 + light * 0.8) * (1.0 + push * 1.5);
        gl_PointSize = clamp(fsize * uPixelRatio * uScale / depth, 0.0, 48.0 * uPixelRatio);

        vSoft = max(smoothstep(6.5, 3.0, depth), smoothstep(0.07, 0.14, aSize) * 0.85);
        float far = smoothstep(19.0, 9.5, depth);
        float focus = smoothstep(uFocusR * 2.4, 0.0, length(p - uFocus));
        float clearF = mix(1.0, smoothstep(0.12, 0.62, abs(ndc.x)), uClear);
        float tw = 0.62 + 0.38 * sin(t * (0.8 + aSeed.z * 2.4) + aSeed.x * 40.0);
        vAlpha = uAlpha * (0.4 + 0.6 * far) * (0.62 + 0.45 * focus + light * 0.9) * tw * clearF;
        vColor = mix(aColor, vec3(1.0, 0.93, 0.78), light * 0.25);
      }`,
    fragmentShader: /* glsl */ `
      varying float vAlpha; varying vec3 vColor; varying float vSoft; varying float vLight;
      void main(){
        vec2 uv = gl_PointCoord - 0.5;
        float r = length(uv);
        if (r > 0.5) discard;
        float core = smoothstep(mix(0.2, 0.06, vSoft), 0.0, r);
        float halo = pow(smoothstep(0.5, 0.0, r), mix(2.4, 1.3, vSoft));
        float a = (core * 1.0 + halo * (0.35 + vLight * 0.35)) * vAlpha * mix(1.25, 0.55, vSoft);
        vec3 col = mix(vColor * 0.9, vColor * 1.12, core);
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }`,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, uniforms, dispose: () => { geo.dispose(); mat.dispose(); } };
}
