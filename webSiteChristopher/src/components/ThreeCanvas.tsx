import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeCanvasProps {
  className?: string;
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect software WebGL as per guidelines
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // Setup scene & camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020408, 0.04);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 7.5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x0a192f, 1.2);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x06b6d4, 0x020408, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x10b981, 2.5);
    keyLight.position.set(5, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    fillLight.position.set(-5, -3, 3);
    scene.add(fillLight);

    // Composite 3D Model: Group with 360° Bio-Medical Shield & Rings
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Central Medical Cross (Procedural 3D cross)
    const crossGroup = new THREE.Group();

    const crossMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0x04432a,
      emissiveIntensity: 0.5,
    });

    // Vertical bar
    const vBarGeo = new THREE.BoxGeometry(0.5, 1.5, 0.35);
    const vBar = new THREE.Mesh(vBarGeo, crossMat);
    crossGroup.add(vBar);

    // Horizontal bar
    const hBarGeo = new THREE.BoxGeometry(1.5, 0.5, 0.35);
    const hBar = new THREE.Mesh(hBarGeo, crossMat);
    crossGroup.add(hBar);

    // Center jewel core
    const coreGeo = new THREE.OctahedronGeometry(0.35, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.9,
      roughness: 0.1,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.8,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    crossGroup.add(coreMesh);

    rootGroup.add(crossGroup);

    // 2. Shield Ring 1 (Emerald Torus ring)
    const ring1Geo = new THREE.TorusGeometry(2.0, 0.035, 16, 100);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0x083344,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 4;
    rootGroup.add(ring1);

    // 3. Shield Ring 2 (Teal Outer Gimbal with ticks)
    const ring2Geo = new THREE.TorusGeometry(2.35, 0.025, 16, 100);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0x022c22,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 3;
    rootGroup.add(ring2);

    // 4. Hexagonal Bio-Shield Perimeter (Wireframe Octagon / Icosahedron cage)
    const cageGeo = new THREE.IcosahedronGeometry(2.65, 1);
    const cageMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    rootGroup.add(cage);

    // 5. Orbiting Bio-particles (Instanced-like points constellation)
    const particlesCount = 75;
    const particlePositions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      const radius = 2.4 + Math.random() * 0.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particlesMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.06,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const particlePoints = new THREE.Points(particlesGeo, particlesMat);
    rootGroup.add(particlePoints);

    // Pointer move listener
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mousePos.current.targetX = x * 0.45;
      mousePos.current.targetY = y * 0.45;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      const dt = clock.getDelta();
      const time = clock.getElapsedTime();

      // Smooth mouse damping
      mousePos.current.x += (mousePos.current.targetX - mousePos.current.x) * 0.05;
      mousePos.current.y += (mousePos.current.targetY - mousePos.current.y) * 0.05;

      // Group rotation
      rootGroup.rotation.y = time * 0.35 + mousePos.current.x;
      rootGroup.rotation.x = Math.sin(time * 0.25) * 0.15 + mousePos.current.y;

      // Gimbal sub-rotations
      ring1.rotation.z = time * 0.2;
      ring2.rotation.x = -time * 0.25;
      cage.rotation.y = -time * 0.15;
      coreMesh.rotation.x = time * 0.8;
      coreMesh.rotation.y = time * 0.8;

      // Gentle floating bob
      rootGroup.position.y = Math.sin(time * 1.2) * 0.12;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      vBarGeo.dispose();
      hBarGeo.dispose();
      coreGeo.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      cageGeo.dispose();
      particlesGeo.dispose();
      crossMat.dispose();
      coreMat.dispose();
      ring1Mat.dispose();
      ring2Mat.dispose();
      cageMat.dispose();
      particlesMat.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none z-0 ${className}`}
      aria-hidden="true"
    />
  );
};
