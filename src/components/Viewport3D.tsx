import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ViewMode } from '../types';

interface Viewport3DProps {
  geometry: THREE.BufferGeometry | null;
  modelColor: string;
  backgroundColor: string;
  viewMode: ViewMode;
}

function setCameraView(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  geometry: THREE.BufferGeometry,
  viewMode: ViewMode,
) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) return;

  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxSize = Math.max(size.x, size.y, size.z, 10);
  const distance = maxSize * 1.65;

  const positions: Record<ViewMode, THREE.Vector3> = {
    iso: new THREE.Vector3(distance, -distance, distance),
    front: new THREE.Vector3(0, 0, distance),
    back: new THREE.Vector3(0, 0, -distance),
    top: new THREE.Vector3(0, -distance, Math.max(size.z * 2, distance * 0.25)),
    right: new THREE.Vector3(distance, 0, Math.max(size.z, distance * 0.08)),
  };

  camera.position.copy(center).add(positions[viewMode]);
  camera.near = Math.max(0.01, distance / 1000);
  camera.far = distance * 20;
  camera.updateProjectionMatrix();
  controls.target.copy(center);
  controls.update();
}

export function Viewport3D({ geometry, modelColor, backgroundColor, viewMode }: Viewport3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    mesh: THREE.Mesh | null;
    material: THREE.MeshStandardMaterial;
    grid: THREE.GridHelper;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.screenSpacePanning = true;

    const material = new THREE.MeshStandardMaterial({
      color: modelColor,
      roughness: 0.42,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const ambient = new THREE.HemisphereLight(0xffffff, 0x20242c, 2.2);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.5);
    keyLight.position.set(250, -180, 350);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xb9d7ff, 1.4);
    fillLight.position.set(-250, 120, 100);
    scene.add(fillLight);

    const grid = new THREE.GridHelper(1000, 50, 0x6b7280, 0x374151);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.1;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((gridMaterial) => {
      gridMaterial.transparent = true;
      gridMaterial.opacity = 0.28;
    });
    scene.add(grid);

    const runtime = { scene, camera, controls, renderer, mesh: null, material, grid };
    runtimeRef.current = runtime;

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    let frameId = 0;
    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      runtimeRef.current = null;
    };
  }, []);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.scene.background = new THREE.Color(backgroundColor);
  }, [backgroundColor]);

  useEffect(() => {
    runtimeRef.current?.material.color.set(modelColor);
  }, [modelColor]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;

    if (runtime.mesh) {
      runtime.scene.remove(runtime.mesh);
      runtime.mesh = null;
    }

    if (!geometry) return;

    const mesh = new THREE.Mesh(geometry, runtime.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    runtime.scene.add(mesh);
    runtime.mesh = mesh;
    setCameraView(runtime.camera, runtime.controls, geometry, viewMode);
  }, [geometry]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime || !geometry) return;
    setCameraView(runtime.camera, runtime.controls, geometry, viewMode);
  }, [geometry, viewMode]);

  return (
    <div ref={containerRef} className="viewport-canvas">
      {!geometry && (
        <div className="viewport-placeholder">
          <div className="placeholder-shape" aria-hidden="true" />
          <strong>El modelo 3D aparecerá acá</strong>
          <span>Cargá un SVG con figuras cerradas y relleno.</span>
        </div>
      )}
    </div>
  );
}
