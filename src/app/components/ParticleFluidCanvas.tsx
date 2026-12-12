import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Theme } from "./Navbar";

// 64x64 soft spherical grey matcap PNG data URI
const MATCAP_DATA_URI =
  "data:image/png;base64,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";

const SIM_RES = 256;
const DYE_RES = 512;
const VELOCITY_DISSIPATION = 0.98;
const DENSITY_DISSIPATION = 0.97;
const PRESSURE_DISSIPATION = 0.95;
const PRESSURE_ITERATIONS = 5;
const CURL_STRENGTH = 30.0;
const FLUID_DT = 1 / 60;

export function clampMap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const t = Math.max(0, Math.min(1, (value - inMin) / (inMax - inMin)));
  return outMin + t * (outMax - outMin);
}

interface DoubleFBO {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  swap: () => void;
  dispose: () => void;
}

function createFBO(
  width: number,
  height: number,
  type: THREE.TextureDataType,
  filter: THREE.MagnificationTextureFilter
): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, {
    type,
    format: THREE.RGBAFormat,
    minFilter: filter,
    magFilter: filter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

function createDoubleFBO(
  width: number,
  height: number,
  type: THREE.TextureDataType,
  filter: THREE.MagnificationTextureFilter
): DoubleFBO {
  let read = createFBO(width, height, type, filter);
  let write = createFBO(width, height, type, filter);
  return {
    get read() {
      return read;
    },
    get write() {
      return write;
    },
    swap() {
      const tmp = read;
      read = write;
      write = tmp;
    },
    dispose() {
      read.dispose();
      write.dispose();
    },
  };
}

const QUAD_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const SPLAT_FRAG = `
uniform sampler2D uTarget;
uniform vec2 uPointA;
uniform vec2 uPointB;
uniform vec3 uColor;
uniform float uRadius;
uniform float uAspect;
uniform float uAdditive;
varying vec2 vUv;

void main() {
  vec2 ab = uPointB - uPointA;
  ab.x *= uAspect;
  vec2 ap = vUv - uPointA;
  ap.x *= uAspect;
  float lenSq = dot(ab, ab);
  float t = lenSq > 1e-8 ? clamp(dot(ap, ab) / lenSq, 0.0, 1.0) : 0.0;
  vec2 d = ap - ab * t;
  float r = max(uRadius, 0.0005);
  float splat = exp(-dot(d, d) / (r * r * 0.35));
  vec4 base = texture2D(uTarget, vUv);
  vec3 res = uAdditive > 0.5
    ? base.rgb + splat * uColor
    : min(vec3(1.0), base.rgb + splat * uColor);
  gl_FragColor = vec4(res, 1.0);
}
`;

const CURL_FRAG = `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = 0.5 * ((R - L) - (T - B));
  gl_FragColor = vec4(vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAG = `
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
varying vec2 vUv;

void main() {
  float L = texture2D(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture2D(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(L) - abs(R));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;

  vec2 vel = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(vel + force * uDt, 0.0, 1.0);
}
`;

const DIVERGENCE_FRAG = `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  vec2 uvL = vUv - vec2(uTexelSize.x, 0.0);
  vec2 uvR = vUv + vec2(uTexelSize.x, 0.0);
  vec2 uvT = vUv + vec2(0.0, uTexelSize.y);
  vec2 uvB = vUv - vec2(0.0, uTexelSize.y);

  float L = texture2D(uVelocity, uvL).x;
  float R = texture2D(uVelocity, uvR).x;
  float T = texture2D(uVelocity, uvT).y;
  float B = texture2D(uVelocity, uvB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;

  if (uvL.x < 0.0) L = -C.x;
  if (uvR.x > 1.0) R = -C.x;
  if (uvT.y > 1.0) T = -C.y;
  if (uvB.y < 0.0) B = -C.y;

  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CLEAR_FRAG = `
uniform sampler2D uTexture;
uniform float uValue;
varying vec2 vUv;

void main() {
  gl_FragColor = uValue * texture2D(uTexture, vUv);
}
`;

const PRESSURE_FRAG = `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - div) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUBTRACT_FRAG = `
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vel -= 0.5 * vec2(R - L, T - B);
  gl_FragColor = vec4(vel, 0.0, 1.0);
}
`;

const ADVECT_FRAG = `
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
varying vec2 vUv;

void main() {
  vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexelSize;
  gl_FragColor = uDissipation * texture2D(uSource, coord);
}
`;

const DISPLAY_MASK_FRAG = `
uniform sampler2D uDensity;
varying vec2 vUv;

void main() {
  vec3 c = texture2D(uDensity, vUv).rgb;
  float a = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c, a);
}
`;

const COPY_ORIGIN_FRAG = `
uniform sampler2D uOrigin;
varying vec2 vUv;

void main() {
  gl_FragColor = texture2D(uOrigin, vUv);
}
`;

const PARTICLE_SIM_FRAG = `
uniform sampler2D uPositions;
uniform sampler2D uOrigin;
uniform sampler2D uFluidVelocity;
uniform sampler2D uFluidDensity;
uniform mat4 uProj;
uniform mat4 uModel;
uniform mat4 uNormalMatrix;
uniform mat3 uInvGroupRot;
uniform float uTime;
uniform float uHz;
varying vec2 vUv;

vec3 potential(vec3 p) {
  return vec3(
    sin(p.y * 2.1 + p.z * 1.7) + 0.5 * cos(p.z * 3.7 - p.y * 2.9),
    sin(p.z * 2.3 + p.x * 1.9) + 0.5 * cos(p.x * 3.5 - p.z * 2.7),
    sin(p.x * 2.0 + p.y * 2.2) + 0.5 * cos(p.y * 3.9 - p.x * 2.5)
  );
}

vec3 curlNoise(vec3 p) {
  const float e = 0.01;
  vec3 px1 = potential(p + vec3(e, 0.0, 0.0));
  vec3 px0 = potential(p - vec3(e, 0.0, 0.0));
  vec3 py1 = potential(p + vec3(0.0, e, 0.0));
  vec3 py0 = potential(p - vec3(0.0, e, 0.0));
  vec3 pz1 = potential(p + vec3(0.0, 0.0, e));
  vec3 pz0 = potential(p - vec3(0.0, 0.0, e));

  float x = (py1.z - py0.z - pz1.y + pz0.y) / (2.0 * e);
  float y = (pz1.x - pz0.x - px1.z + px0.z) / (2.0 * e);
  float z = (px1.y - px0.y - py1.x + py0.x) / (2.0 * e);
  return normalize(vec3(x, y, z) + vec3(1e-6));
}

vec3 rotateQuat(vec3 p, vec4 q) {
  return p + 2.0 * cross(q.xyz, cross(q.xyz, p) + q.w * p);
}

float sdfShape(vec3 p) {
  p.z = sqrt(p.z * p.z + 0.0215) - sqrt(0.012);
  p = rotateQuat(p, vec4(0.5, 0.5, 0.5, 0.5));
  if (length(p) > 0.8) {
    return length(p) - 0.7;
  }
  float twist = p.y * 1.8;
  float c = cos(twist);
  float s = sin(twist);
  vec3 q = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
  q.z += 0.045 * sin(q.x * 5.0 + q.y * 3.0);
  vec2 ring = vec2(length(q.xz) - 0.24, q.y);
  float base = length(ring) - 0.095;
  float lobes = 0.018 * (sin(q.x * 9.0) * cos(q.y * 9.0) + sin(q.z * 9.0));
  return base + lobes;
}

vec3 sdfNormal(vec3 p) {
  const float e = 0.001;
  return normalize(vec3(
    sdfShape(p + vec3(e, 0.0, 0.0)) - sdfShape(p - vec3(e, 0.0, 0.0)),
    sdfShape(p + vec3(0.0, e, 0.0)) - sdfShape(p - vec3(0.0, e, 0.0)),
    sdfShape(p + vec3(0.0, 0.0, e)) - sdfShape(p - vec3(0.0, 0.0, e))
  ) + vec3(1e-6));
}

void main() {
  vec3 pos = texture2D(uPositions, vUv).xyz;
  vec3 origin = texture2D(uOrigin, vUv).xyz;

  if (length(pos) > 0.7) {
    pos /= 2.0;
  }

  pos += curlNoise(pos * 0.1 + uTime * 0.05) * 1.0 * 0.0002 * uHz;
  vec3 gradient = sdfNormal(pos);
  float sdf = sdfShape(pos);
  pos += cross(normalize(pos + vec3(1e-6)), normalize(gradient + 1e-6)) * 0.0005;
  pos += -gradient * sdf * 0.5;
  pos += (origin - pos) * 0.0002 * uHz;

  vec4 clip = uProj * uModel * vec4(pos, 1.0);
  vec2 screenUV = (clip.xy / max(clip.w, 0.0001)) * 0.5 + 0.5;
  if (screenUV.x >= 0.0 && screenUV.x <= 1.0 && screenUV.y >= 0.0 && screenUV.y <= 1.0) {
    vec2 fVel = texture2D(uFluidVelocity, screenUV).xy;
    float fDens = texture2D(uFluidDensity, screenUV).a;
    vec3 flow = mat3(uNormalMatrix) * vec3(fVel, 0.0);
    flow = uInvGroupRot * flow;
    pos += flow * 0.0001 * uHz * 0.4 * fDens;
  }

  gl_FragColor = vec4(pos, 1.0);
}
`;

const PARTICLE_RENDER_VERT = `
uniform sampler2D uPositions;
uniform float uDpr;
attribute vec4 aRandom;
varying vec4 vRandom;
varying float vScale;

void main() {
  vec3 pos = texture2D(uPositions, position.xy).xyz;
  pos *= mix(1.0, 1.5, pow(aRandom.y, 150.0));

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float distToCamera = length(mvPosition.xyz);
  float scale = smoothstep(3.0, 15.0, distToCamera) * mix(0.5, 1.0, aRandom.z);
  gl_PointSize = 0.04 * uDpr * 2.0 * scale * (1000.0 / max(-mvPosition.z, 0.1));

  vRandom = aRandom;
  vScale = scale;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const PARTICLE_RENDER_FRAG = `
uniform sampler2D uMatcap;
uniform float uTime;
uniform float uIsDark;
varying vec4 vRandom;
varying float vScale;

float blendOverlayCh(float base, float blend) {
  return base < 0.5
    ? (2.0 * base * blend)
    : (1.0 - 2.0 * (1.0 - base) * (1.0 - blend));
}

vec3 blendOverlay(vec3 base, vec3 blend, float opacity) {
  vec3 res = vec3(
    blendOverlayCh(base.r, blend.r),
    blendOverlayCh(base.g, blend.g),
    blendOverlayCh(base.b, blend.b)
  );
  return mix(base, res, opacity);
}

float blendSoftLightCh(float base, float blend) {
  return blend < 0.5
    ? (2.0 * base * blend + base * base * (1.0 - 2.0 * blend))
    : (sqrt(max(base, 0.0)) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend));
}

vec3 blendSoftLight(vec3 base, vec3 blend, float opacity) {
  vec3 res = vec3(
    blendSoftLightCh(base.r, blend.r),
    blendSoftLightCh(base.g, blend.g),
    blendSoftLightCh(base.b, blend.b)
  );
  return mix(base, res, opacity);
}

void main() {
  vec2 uv = gl_PointCoord;
  if (length(uv - 0.5) > 0.5) discard;
  if (vScale < 0.1) discard;

  vec3 base = vec3(mix(0.0, 0.2, vRandom.x));
  base = mix(base, vec3(0.6, 0.45, 1.0), pow(vRandom.z, 100.0));
  float sparkle = 0.5 + (0.4 + sin(uTime * 4.0 + vRandom.y * 20.0)) * pow(vRandom.z, 10.0) * 2.5;

  float ang = sin(uTime + vRandom.z * 20.0) * 0.5 + 1.0;
  float c = cos(ang);
  float s = sin(ang);
  vec2 centered = uv - 0.5;
  vec2 rotUv = clamp(
    vec2(centered.x * c - centered.y * s, centered.x * s + centered.y * c) + 0.5,
    0.0,
    1.0
  );

  vec3 matcap = texture2D(uMatcap, rotUv).rgb;
  vec3 col = blendSoftLight(base, matcap, 0.8);
  col = blendOverlay(col, matcap, 0.2);
  col *= sparkle;

  if (uIsDark > 0.5) {
    gl_FragColor = vec4(col, 1.0);
  } else {
    // Cool frosted slate-indigo tint over the silver-white light glass gradient
    vec3 lightTint = mix(vec3(0.11, 0.15, 0.22), vec3(0.24, 0.30, 0.43), vRandom.x);
    lightTint = mix(lightTint, vec3(0.55, 0.38, 0.88), pow(vRandom.z, 100.0));
    float alpha = clamp(length(col) * 0.42, 0.06, 0.45);
    gl_FragColor = vec4(lightTint * (0.65 + matcap * 0.45), alpha);
  }
}
`;

export default function ParticleFluidCanvas({
  theme,
  motionPaused,
}: {
  theme: Theme;
  motionPaused: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  const pausedRef = useRef(motionPaused);
  const applyThemeRef = useRef<((next: Theme) => void) | null>(null);
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeRef.current?.(theme);
    syncLoopRef.current?.();
  }, [theme]);

  useEffect(() => {
    pausedRef.current = motionPaused;
    syncLoopRef.current?.();
  }, [motionPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const isWebGL2 = renderer.capabilities.isWebGL2;
    const hasFloatRT = Boolean(gl.getExtension("EXT_color_buffer_float"));
    const hasHalfFloatRT =
      hasFloatRT || Boolean(gl.getExtension("EXT_color_buffer_half_float"));
    const hasHalfFloatLinear =
      isWebGL2 || Boolean(gl.getExtension("OES_texture_half_float_linear"));

    const simType = hasHalfFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const simLinearFilter =
      hasHalfFloatRT && hasHalfFloatLinear
        ? THREE.LinearFilter
        : THREE.NearestFilter;
    const posType = hasFloatRT
      ? THREE.FloatType
      : hasHalfFloatRT
        ? THREE.HalfFloatType
        : THREE.UnsignedByteType;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = width <= 760;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);

    // Main particle scene & gaze camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      30,
      width / Math.max(height, 1),
      0.1,
      1000
    );
    const baseCamPos = new THREE.Vector3(-1.17, 0, 6);
    camera.position.copy(baseCamPos);
    camera.lookAt(0, 0, 0);

    const pointsGroup = new THREE.Group();
    pointsGroup.position.set(0.343, 0.16, -1);
    pointsGroup.rotation.set(
      THREE.MathUtils.degToRad(-28.4),
      THREE.MathUtils.degToRad(390),
      THREE.MathUtils.degToRad(4.92)
    );
    pointsGroup.scale.set(5, 5, 6);
    pointsGroup.updateMatrixWorld(true);
    scene.add(pointsGroup);

    const invGroupRot = new THREE.Matrix3().setFromMatrix4(
      new THREE.Matrix4().makeRotationFromEuler(pointsGroup.rotation).invert()
    );

    const simScene = new THREE.Scene();
    const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMesh = new THREE.Mesh(quadGeo);
    simScene.add(quadMesh);

    const makeSimMat = (
      fragmentShader: string,
      uniforms: Record<string, THREE.IUniform>
    ) =>
      new THREE.ShaderMaterial({
        vertexShader: QUAD_VERT,
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
      });

    const renderPass = (
      mat: THREE.ShaderMaterial,
      target: THREE.WebGLRenderTarget
    ) => {
      quadMesh.material = mat;
      renderer!.setRenderTarget(target);
      renderer!.render(simScene, simCamera);
    };

    const velocity = createDoubleFBO(SIM_RES, SIM_RES, simType, simLinearFilter);
    const pressure = createDoubleFBO(
      SIM_RES,
      SIM_RES,
      simType,
      THREE.NearestFilter
    );
    const divergence = createFBO(SIM_RES, SIM_RES, simType, THREE.NearestFilter);
    const curl = createFBO(SIM_RES, SIM_RES, simType, THREE.NearestFilter);
    const density = createDoubleFBO(DYE_RES, DYE_RES, simType, simLinearFilter);
    let displayMask = createFBO(
      Math.max(1, Math.floor(width)),
      Math.max(1, Math.floor(height)),
      simType,
      simLinearFilter
    );

    const simTexel = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);

    const splatMat = makeSimMat(SPLAT_FRAG, {
      uTarget: { value: null },
      uPointA: { value: new THREE.Vector2() },
      uPointB: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Vector3() },
      uRadius: { value: 0.05 },
      uAspect: { value: width / Math.max(height, 1) },
      uAdditive: { value: 1 },
    });
    const curlMat = makeSimMat(CURL_FRAG, {
      uVelocity: { value: null },
      uTexelSize: { value: simTexel },
    });
    const vorticityMat = makeSimMat(VORTICITY_FRAG, {
      uVelocity: { value: null },
      uCurl: { value: curl.texture },
      uTexelSize: { value: simTexel },
      uCurlStrength: { value: CURL_STRENGTH },
      uDt: { value: FLUID_DT },
    });
    const divergenceMat = makeSimMat(DIVERGENCE_FRAG, {
      uVelocity: { value: null },
      uTexelSize: { value: simTexel },
    });
    const clearMat = makeSimMat(CLEAR_FRAG, {
      uTexture: { value: null },
      uValue: { value: PRESSURE_DISSIPATION },
    });
    const pressureMat = makeSimMat(PRESSURE_FRAG, {
      uPressure: { value: null },
      uDivergence: { value: divergence.texture },
      uTexelSize: { value: simTexel },
    });
    const gradSubtractMat = makeSimMat(GRADIENT_SUBTRACT_FRAG, {
      uPressure: { value: null },
      uVelocity: { value: null },
      uTexelSize: { value: simTexel },
    });
    const advectMat = makeSimMat(ADVECT_FRAG, {
      uVelocity: { value: null },
      uSource: { value: null },
      uTexelSize: { value: simTexel },
      uDt: { value: FLUID_DT },
      uDissipation: { value: VELOCITY_DISSIPATION },
    });
    const displayMaskMat = makeSimMat(DISPLAY_MASK_FRAG, {
      uDensity: { value: null },
    });

    const texSize = isMobile ? 128 : 512;
    const count = texSize * texSize;
    const originData = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const i4 = i * 4;
      originData[i4] = Math.random() * 2 - 1;
      originData[i4 + 1] = Math.random() * 2 - 1;
      originData[i4 + 2] = Math.random() * 2 - 1;
      originData[i4 + 3] = 1;
    }

    const originTexture = new THREE.DataTexture(
      originData,
      texSize,
      texSize,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    originTexture.minFilter = THREE.NearestFilter;
    originTexture.magFilter = THREE.NearestFilter;
    originTexture.needsUpdate = true;

    const posFBO = createDoubleFBO(
      texSize,
      texSize,
      posType,
      THREE.NearestFilter
    );

    const copyOriginMat = makeSimMat(COPY_ORIGIN_FRAG, {
      uOrigin: { value: originTexture },
    });
    renderPass(copyOriginMat, posFBO.read);
    renderPass(copyOriginMat, posFBO.write);
    renderer.setRenderTarget(null);

    const projMatrix = new THREE.Matrix4();
    const particleSimMat = makeSimMat(PARTICLE_SIM_FRAG, {
      uPositions: { value: posFBO.read.texture },
      uOrigin: { value: originTexture },
      uFluidVelocity: { value: velocity.read.texture },
      uFluidDensity: { value: displayMask.texture },
      uProj: { value: projMatrix },
      uModel: { value: pointsGroup.matrixWorld },
      uNormalMatrix: { value: camera.matrixWorld },
      uInvGroupRot: { value: invGroupRot },
      uTime: { value: 0 },
      uHz: { value: 1 },
    });

    const positionsAttr = new Float32Array(count * 3);
    const randomAttr = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const x = i % texSize;
      const y = Math.floor(i / texSize);
      const i3 = i * 3;
      positionsAttr[i3] = (x + 0.5) / texSize;
      positionsAttr[i3 + 1] = (y + 0.5) / texSize;
      positionsAttr[i3 + 2] = 0;

      const i4 = i * 4;
      randomAttr[i4] = Math.random();
      randomAttr[i4 + 1] = Math.random();
      randomAttr[i4 + 2] = Math.random();
      randomAttr[i4 + 3] = Math.random();
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positionsAttr, 3)
    );
    pointsGeo.setAttribute(
      "aRandom",
      new THREE.BufferAttribute(randomAttr, 4)
    );

    const matcapTex = new THREE.TextureLoader().load(MATCAP_DATA_URI);
    matcapTex.minFilter = THREE.LinearFilter;
    matcapTex.magFilter = THREE.LinearFilter;

    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_RENDER_VERT,
      fragmentShader: PARTICLE_RENDER_FRAG,
      uniforms: {
        uPositions: { value: posFBO.read.texture },
        uMatcap: { value: matcapTex },
        uDpr: { value: dpr },
        uTime: { value: 0 },
        uIsDark: { value: themeRef.current === "dark" ? 1 : 0 },
      },
      blending:
        themeRef.current === "dark"
          ? THREE.AdditiveBlending
          : THREE.NormalBlending,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });

    const applyTheme = (next: Theme) => {
      const isDark = next === "dark";
      pointsMat.uniforms.uIsDark.value = isDark ? 1 : 0;
      pointsMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    };
    applyThemeRef.current = applyTheme;

    const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
    pointsMesh.frustumCulled = false;
    pointsGroup.add(pointsMesh);

    const mousePx = { x: width * 0.5, y: height * 0.5 };
    const prevSplatPx = { x: width * 0.5, y: height * 0.5 };
    let pendingMove = false;
    let lastSplatAt = 0;

    const updateCursor = (clientX: number, clientY: number) => {
      mousePx.x = clientX;
      mousePx.y = clientY;
      pendingMove = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateCursor(e.clientX, e.clientY);
    };
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      prevSplatPx.x = t.clientX;
      prevSplatPx.y = t.clientY;
      updateCursor(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateCursor(t.clientX, t.clientY);
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer?.setPixelRatio(dpr);
      renderer?.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      pointsMat.uniforms.uDpr.value = dpr;
      splatMat.uniforms.uAspect.value = width / Math.max(height, 1);
      displayMask.dispose();
      displayMask = createFBO(
        Math.max(1, Math.floor(width)),
        Math.max(1, Math.floor(height)),
        simType,
        simLinearFilter
      );
      renderer?.setRenderTarget(null);
      renderer?.render(scene, camera);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", onResize);

    const camTarget = new THREE.Vector3();
    let rafId = 0;
    let simTime = 0;
    let lastNow = performance.now();

    const stepFluid = (now: number) => {
      if (pendingMove) {
        pendingMove = false;
        const dx = mousePx.x - prevSplatPx.x;
        const dy = mousePx.y - prevSplatPx.y;
        const len = Math.hypot(dx, dy);

        if (len > 0.01) {
          const startPx = now - lastSplatAt > 50 ? mousePx : prevSplatPx;
          const pointA = new THREE.Vector2(
            startPx.x / Math.max(width, 1),
            1 - startPx.y / Math.max(height, 1)
          );
          const pointB = new THREE.Vector2(
            mousePx.x / Math.max(width, 1),
            1 - mousePx.y / Math.max(height, 1)
          );
          const splatRadius =
            clampMap(len, 0, 5, 0, 60) * 0.6 * (isMobile ? 0.8 : 1.0);
          const mult = clampMap(len, 0, 15, 0, 10);

          splatMat.uniforms.uPointA.value.copy(pointA);
          splatMat.uniforms.uPointB.value.copy(pointB);
          splatMat.uniforms.uRadius.value = splatRadius / 200;

          splatMat.uniforms.uTarget.value = velocity.read.texture;
          splatMat.uniforms.uColor.value.set(dx * mult, -dy * mult, 1);
          splatMat.uniforms.uAdditive.value = 1;
          renderPass(splatMat, velocity.write);
          velocity.swap();

          splatMat.uniforms.uTarget.value = density.read.texture;
          splatMat.uniforms.uColor.value.set(1, 1, 1);
          splatMat.uniforms.uAdditive.value = 0;
          renderPass(splatMat, density.write);
          density.swap();

          lastSplatAt = now;
        }
        prevSplatPx.x = mousePx.x;
        prevSplatPx.y = mousePx.y;
      }

      curlMat.uniforms.uVelocity.value = velocity.read.texture;
      renderPass(curlMat, curl);

      vorticityMat.uniforms.uVelocity.value = velocity.read.texture;
      vorticityMat.uniforms.uCurl.value = curl.texture;
      renderPass(vorticityMat, velocity.write);
      velocity.swap();

      divergenceMat.uniforms.uVelocity.value = velocity.read.texture;
      renderPass(divergenceMat, divergence);

      clearMat.uniforms.uTexture.value = pressure.read.texture;
      renderPass(clearMat, pressure.write);
      pressure.swap();

      pressureMat.uniforms.uDivergence.value = divergence.texture;
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        pressureMat.uniforms.uPressure.value = pressure.read.texture;
        renderPass(pressureMat, pressure.write);
        pressure.swap();
      }

      gradSubtractMat.uniforms.uPressure.value = pressure.read.texture;
      gradSubtractMat.uniforms.uVelocity.value = velocity.read.texture;
      renderPass(gradSubtractMat, velocity.write);
      velocity.swap();

      advectMat.uniforms.uVelocity.value = velocity.read.texture;
      advectMat.uniforms.uSource.value = velocity.read.texture;
      advectMat.uniforms.uDissipation.value = VELOCITY_DISSIPATION;
      renderPass(advectMat, velocity.write);
      velocity.swap();

      advectMat.uniforms.uVelocity.value = velocity.read.texture;
      advectMat.uniforms.uSource.value = density.read.texture;
      advectMat.uniforms.uDissipation.value = DENSITY_DISSIPATION;
      renderPass(advectMat, density.write);
      density.swap();

      displayMaskMat.uniforms.uDensity.value = density.read.texture;
      renderPass(displayMaskMat, displayMask);
    };

    const stepAndRender = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      if (!pausedRef.current) {
        simTime += dt;
        const hz = dt * 60;

        const nx = (mousePx.x / Math.max(width, 1)) * 2 - 1;
        const ny = (mousePx.y / Math.max(height, 1)) * 2 - 1;
        camTarget.set(
          baseCamPos.x + nx * -1,
          baseCamPos.y + ny * 2,
          baseCamPos.z
        );
        camera.position.lerp(camTarget, 0.05);
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();
        projMatrix.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse
        );

        stepFluid(now);

        particleSimMat.uniforms.uPositions.value = posFBO.read.texture;
        particleSimMat.uniforms.uFluidVelocity.value = velocity.read.texture;
        particleSimMat.uniforms.uFluidDensity.value = displayMask.texture;
        particleSimMat.uniforms.uTime.value = simTime;
        particleSimMat.uniforms.uHz.value = hz;
        renderPass(particleSimMat, posFBO.write);
        posFBO.swap();
      }

      pointsMat.uniforms.uPositions.value = posFBO.read.texture;
      pointsMat.uniforms.uTime.value = simTime;
      renderer!.setRenderTarget(null);
      renderer!.render(scene, camera);
    };

    const frame = (now: number) => {
      stepAndRender(now);
      rafId = pausedRef.current ? 0 : window.requestAnimationFrame(frame);
    };

    const syncLoop = () => {
      if (pausedRef.current) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderer?.setRenderTarget(null);
        renderer?.render(scene, camera);
      } else if (!rafId) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    syncLoopRef.current = syncLoop;
    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      applyThemeRef.current = null;
      syncLoopRef.current = null;

      velocity.dispose();
      pressure.dispose();
      divergence.dispose();
      curl.dispose();
      density.dispose();
      displayMask.dispose();
      posFBO.dispose();
      originTexture.dispose();
      matcapTex.dispose();

      quadGeo.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      splatMat.dispose();
      curlMat.dispose();
      vorticityMat.dispose();
      divergenceMat.dispose();
      clearMat.dispose();
      pressureMat.dispose();
      gradSubtractMat.dispose();
      advectMat.dispose();
      displayMaskMat.dispose();
      copyOriginMat.dispose();
      particleSimMat.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <canvas
      id="bg"
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 1,
        mixBlendMode: theme === "dark" ? "screen" : "normal",
      }}
    />
  );
}
