"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1,0)), u.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for(int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  float grain(vec2 uv, float t) {
    vec2 p = uv * uResolution * 0.5;
    return fract(sin(dot(p + t * 0.1, vec2(127.1, 311.7))) * 43758.5453) - 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.18;

    vec2 center = uv - 0.5;
    float dist = length(center);

    vec2 warp = vec2(
      fbm(uv * 1.8 + vec2(t * 0.4, t * 0.3)),
      fbm(uv * 1.8 + vec2(t * 0.3 + 3.2, t * 0.25 + 1.7))
    );
    vec2 warped = uv + warp * 0.35;

    float n1 = fbm(warped * 2.2 + vec2(t * 0.5, t * 0.4));
    float n2 = fbm(warped * 1.4 - vec2(t * 0.3, t * 0.35));

    vec3 col0 = vec3(0.01, 0.01, 0.02);
    vec3 col1 = vec3(0.0,  0.12, 0.22);
    vec3 col2 = vec3(0.0,  0.42, 0.68);
    vec3 col3 = vec3(0.16, 0.82, 0.95);
    vec3 col4 = vec3(0.45, 0.94, 1.0);

    float blend = n1 * 0.6 + n2 * 0.4;
    blend = clamp(blend, 0.0, 1.0);

    vec3 col;
    if (blend < 0.25) {
      col = mix(col0, col1, blend / 0.25);
    } else if (blend < 0.5) {
      col = mix(col1, col2, (blend - 0.25) / 0.25);
    } else if (blend < 0.75) {
      col = mix(col2, col3, (blend - 0.5) / 0.25);
    } else {
      col = mix(col3, col4, (blend - 0.75) / 0.25);
    }

    float vignette = smoothstep(0.0, 0.75, dist);
    col = mix(col0, col, vignette * 0.85 + 0.15);

    float cornerGlow = pow(max(abs(center.x), abs(center.y)) * 1.6, 2.2);
    col += col3 * cornerGlow * 0.12;

    float g = grain(uv, uTime) * 0.045;
    col += g;

    float edgeDark = smoothstep(0.0, 0.25, uv.y) * smoothstep(0.0, 0.25, 1.0 - uv.y);
    col *= 0.6 + edgeDark * 0.4;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export default function ShaderHero() {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const w = el.clientWidth;
    const h = el.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(w, h) },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms });
    scene.add(new THREE.Mesh(geo, mat));

    const clock = new THREE.Clock();
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      uniforms.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w2 = el.clientWidth;
      const h2 = el.clientHeight;
      renderer.setSize(w2, h2);
      uniforms.uResolution.value.set(w2, h2);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ position: "absolute", inset: 0, zIndex: 0 }} />;
}
