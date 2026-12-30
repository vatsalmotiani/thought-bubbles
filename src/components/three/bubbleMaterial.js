import * as THREE from "three";

// One cheap shader for every bubble on the site. It fakes glass instead of
// computing it: a brand-blue core that fades toward the edge (like the bubble
// artwork), a thin-film rim, and two studio highlights fixed to the camera.
// No transmission pass, no environment map, no lights: a single draw per bubble.

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vView;

  float wobble(vec3 p, float t) {
    return sin(p.x * 2.6 + t * 1.1) * sin(p.y * 2.2 + t * 1.4) * sin(p.z * 2.4 + t * 0.8)
         + 0.5 * sin(p.x * 4.1 - t * 1.7 + p.y * 3.3);
  }

  void main() {
    // Seeded by the bubble's position, so bubbles sharing a material wobble differently.
    vec3 seed = modelMatrix[3].xyz * 0.7;
    vec3 p = position + normal * wobble(position + seed, uTime) * uAmp;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uEdge;
  uniform vec3 uRimColor;
  uniform float uCoreAlpha;
  uniform float uGlowPower;
  uniform float uRim;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    float facing = clamp(dot(n, v), 0.0, 1.0);
    float fres = pow(1.0 - facing, 3.0);

    // Core: deepest colour facing the viewer, fading out toward the edge.
    vec3 core = mix(uEdge, uCore, pow(facing, uGlowPower));
    float coreA = uCoreAlpha * smoothstep(0.0, 0.85, facing);

    // Thin-film rim: a soft shift of hue around the silhouette.
    vec3 film = 0.5 + 0.5 * cos(6.2831 * (fres * 1.3 + vec3(0.0, 0.33, 0.67)));
    vec3 rim = mix(uRimColor, film, 0.3);
    float rimA = fres * uRim;

    // Highlights: a sharp key top-left, a soft fill bottom-right.
    vec3 r = reflect(-v, n);
    float key = pow(max(dot(r, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 90.0) * 0.95;
    float fill = pow(max(dot(r, normalize(vec3(0.6, -0.4, 0.7))), 0.0), 14.0) * 0.2;

    vec3 color = core * coreA + rim * rimA + vec3(key + fill);
    float alpha = clamp(coreA + rimA + key + fill, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha) * uOpacity;
    #include <colorspace_fragment>
  }
`;

export const BUBBLE_LOOKS = {
  // On the white page: brand-blue core, pale cyan edge, cyan rim for definition.
  page: { core: "#00b6e7", edge: "#9fe6fa", rimColor: "#5fcdee", coreAlpha: 0.95, glowPower: 0.9, rim: 0.9 },
  // On the blue Creative panel: brand-blue middle, pale cyan toward the rim.
  light: { core: "#12b9ec", edge: "#d4f6ff", rimColor: "#ffffff", coreAlpha: 0.72, glowPower: 1.5, rim: 0.9 },
  // On the charcoal Tech panel: bright brand-blue glow.
  dark: { core: "#5fd8f7", edge: "#0a7fa6", rimColor: "#ffffff", coreAlpha: 0.92, glowPower: 0.9, rim: 0.6 },
};

export function createBubbleMaterial(look = "page", amp = 0.04) {
  const l = BUBBLE_LOOKS[look];
  const m = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: amp },
      uCore: { value: new THREE.Color(l.core) },
      uEdge: { value: new THREE.Color(l.edge) },
      uRimColor: { value: new THREE.Color(l.rimColor) },
      uCoreAlpha: { value: l.coreAlpha },
      uGlowPower: { value: l.glowPower },
      uRim: { value: l.rim },
      uOpacity: { value: 1 },
    },
  });
  // The shader outputs colour already multiplied by alpha.
  m.premultipliedAlpha = true;
  return m;
}

// Hit-test against the bounding sphere instead of thousands of triangles, so pointer
// moves stay cheap. Assign to mesh.raycast.
const hitSphere = new THREE.Sphere();
const hitPoint = new THREE.Vector3();
export function sphereRaycast(raycaster, intersects) {
  this.getWorldPosition(hitSphere.center);
  hitSphere.radius = this.getWorldScale(hitPoint).x * 1.05;
  if (raycaster.ray.intersectSphere(hitSphere, hitPoint)) {
    intersects.push({ distance: raycaster.ray.origin.distanceTo(hitPoint), point: hitPoint.clone(), object: this });
  }
}
