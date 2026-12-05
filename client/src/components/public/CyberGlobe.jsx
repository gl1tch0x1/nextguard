import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';

// Premier Global Hubs (Coordinates & Metadata)
const HUBS = [
  { id: 'sf', name: 'San Francisco', lat: 37.77, lon: -122.41, type: 'Security Operations' },
  { id: 'nyc', name: 'New York', lat: 40.71, lon: -74.00, type: 'Financial Defense' },
  { id: 'lon', name: 'London', lat: 51.50, lon: -0.12, type: 'Threat Research' },
  { id: 'fra', name: 'Frankfurt', lat: 50.11, lon: 8.68, type: 'EU Intelligence Core' },
  { id: 'tyo', name: 'Tokyo', lat: 35.67, lon: 139.65, type: 'APAC Sensor Mesh' },
  { id: 'sin', name: 'Singapore', lat: 1.35, lon: 103.81, type: 'Telemetry Gateway' },
  { id: 'syd', name: 'Sydney', lat: -33.86, lon: 151.20, type: 'Oceania Relay' }
];

// Clean network connection routes between hubs
const ROUTES = [
  ['sf', 'nyc'],
  ['sf', 'tyo'],
  ['nyc', 'lon'],
  ['lon', 'fra'],
  ['fra', 'sin'],
  ['sin', 'tyo'],
  ['sin', 'syd']
];

export default function CyberGlobe() {
  const mountRef = useRef(null);
  const [hoveredHub, setHoveredHub] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 520;
    let height = container.clientHeight || 520;

    // 1. Scene & Perspective Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 0, 2.65);

    // 2. High-Performance Anti-aliased Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Master Globe Group
    const globeGroup = new THREE.Group();
    globeGroup.rotation.x = 0.22;
    globeGroup.rotation.y = -0.5;
    scene.add(globeGroup);

    const RADIUS = 1.0;

    // 3. High-Resolution Dark Earth Map Texture
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load('/earth_cyber_map.jpg', (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
    });

    // Layer 1: Core Oceanic Planet Sphere
    const earthGeo = new THREE.SphereGeometry(RADIUS, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.65,
      metalness: 0.15,
      color: 0xffffff,
      emissive: 0x041c12,
      emissiveIntensity: 0.4
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // Layer 2: Subtle Fibonacci Dot-Matrix Depth Layer
    const particleCount = 1200;
    const particlePositions = new Float32Array(particleCount * 3);
    const phiStep = Math.PI * (3 - Math.sqrt(5)); // Golden angle

    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phiStep * i;

      const r = RADIUS * 1.004;
      particlePositions[i * 3] = Math.cos(theta) * radiusAtY * r;
      particlePositions[i * 3 + 1] = y * r;
      particlePositions[i * 3 + 2] = Math.sin(theta) * radiusAtY * r;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.012,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    globeGroup.add(particlePoints);

    // Layer 3: Soft, Elegant Atmospheric Fresnel Rim Shader
    const atmosphereVertexShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const atmosphereFragmentShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vec3 viewDir = normalize(-vPosition);
        float fresnel = 1.0 - max(dot(viewDir, vNormal), 0.0);
        float intensity = pow(fresnel, 2.6);
        gl_FragColor = vec4(0.06, 0.85, 0.55, intensity * 0.65);
      }
    `;

    const atmoGeo = new THREE.SphereGeometry(RADIUS * 1.018, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    globeGroup.add(atmoMesh);

    // 4. Subtle, Professional Lighting
    const ambientLight = new THREE.AmbientLight(0x061e14, 2.2);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.6);
    mainLight.position.set(-3, 4, 3);
    scene.add(mainLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 2.8);
    rimLight.position.set(4, -2, -3);
    scene.add(rimLight);

    // 5. Geographic Coordinate Conversion
    const latLonToVector3 = (lat, lon, r = RADIUS * 1.008) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
    };

    // 6. Hub Beacons & Subtle Pulsing Rings
    const hubMap = {};
    const pulsingRings = [];
    const raycastTargets = [];

    HUBS.forEach((hub) => {
      const pos = latLonToVector3(hub.lat, hub.lon);
      hubMap[hub.id] = pos;

      // Hub Beacon Core
      const coreGeo = new THREE.SphereGeometry(0.016, 16, 16);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.copy(pos);
      coreMesh.userData = { hub };
      globeGroup.add(coreMesh);
      raycastTargets.push(coreMesh);

      // Subtle Breathing Ring
      const ringGeo = new THREE.RingGeometry(0.02, 0.03, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos);
      ringMesh.lookAt(new THREE.Vector3(0, 0, 0));
      globeGroup.add(ringMesh);

      pulsingRings.push({
        mesh: ringMesh,
        phase: Math.random() * Math.PI * 2
      });
    });

    // 7. Clean Global Network Arcs with Smooth Traveling Photons
    const arcPulses = [];

    ROUTES.forEach(([startId, endId], idx) => {
      const p1 = hubMap[startId];
      const p2 = hubMap[endId];
      if (!p1 || !p2) return;

      // Great-circle elevated mid-point
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dist = p1.distanceTo(p2);
      const altitude = RADIUS * (1.12 + dist * 0.12);
      mid.normalize().multiplyScalar(altitude);

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const points = curve.getPoints(48);
      const curveGeo = new THREE.BufferGeometry().setFromPoints(points);

      // Clean glowing arc line
      const curveMat = new THREE.LineBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.35
      });
      const arcLine = new THREE.Line(curveGeo, curveMat);
      globeGroup.add(arcLine);

      // Traveling Photon Pulse
      const pulseGeo = new THREE.SphereGeometry(0.012, 12, 12);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0x6ee7b7
      });
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      globeGroup.add(pulseMesh);

      arcPulses.push({
        mesh: pulseMesh,
        curve,
        speed: 0.0035 + (idx % 3) * 0.001,
        t: (idx * 0.18) % 1
      });
    });

    // 8. Silky Smooth Drag & Orbit Controls with Damping
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let velX = 0;
    let velY = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      container.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        velY = deltaX * 0.004;
        velX = deltaY * 0.004;
        globeGroup.rotation.y += velY;
        globeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, globeGroup.rotation.x + velX));
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }

      // Raycasting for Hub Hover Tooltip
      const rect = container.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / width) * 2 - 1,
        -((e.clientY - rect.top) / height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(raycastTargets);

      if (intersects.length > 0) {
        const target = intersects[0].object;
        if (target.userData?.hub) {
          setHoveredHub(target.userData.hub);
          setTooltipPos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
          });
        }
      } else {
        setHoveredHub(null);
      }
    };

    const onPointerUp = () => {
      isDragging = false;
      container.style.cursor = 'grab';
    };

    container.style.cursor = 'grab';
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 9. Resize Handling
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 520;
      height = container.clientHeight || 520;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 10. Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Ambient Slow Natural Planetary Rotation
      if (!isDragging) {
        velY *= 0.94;
        velX *= 0.94;
        globeGroup.rotation.y += 0.0012 + velY;
        globeGroup.rotation.x += velX;
      }

      // Breathing Hub Rings
      pulsingRings.forEach(({ mesh, phase }) => {
        const s = 1.0 + 0.35 * Math.sin(time * 3 + phase);
        mesh.scale.set(s, s, s);
        mesh.material.opacity = 0.6 - 0.25 * Math.sin(time * 3 + phase);
      });

      // Traveling Photon Packets
      arcPulses.forEach((pulse) => {
        pulse.t += pulse.speed;
        if (pulse.t > 1) pulse.t = 0;
        const pos = pulse.curve.getPoint(pulse.t);
        pulse.mesh.position.copy(pos);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="pro-globe-container" ref={mountRef}>
      {/* Subtle, Professional Hover Tooltip */}
      {hoveredHub && (
        <div
          className="pro-globe-tooltip"
          style={{
            left: `${tooltipPos.x + 12}px`,
            top: `${tooltipPos.y - 12}px`
          }}
        >
          <div className="tooltip-title">{hoveredHub.name}</div>
          <div className="tooltip-desc">{hoveredHub.type}</div>
        </div>
      )}

      {/* Understated Status Chip */}
      <div className="pro-globe-status">
        <span className="status-indicator-dot" />
        <span>GLOBAL THREAT RADAR ACTIVE</span>
      </div>
    </div>
  );
}
