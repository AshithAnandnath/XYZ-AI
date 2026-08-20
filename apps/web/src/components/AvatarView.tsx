import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRM, VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

export type AvatarState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

interface AvatarViewProps {
  state: AvatarState;
  vrmUrl?: string;
  isSpeaking?: boolean;
  audioVolume?: number; // 0.0 to 1.0 real-time audio volume
}

export function AvatarView({ state, vrmUrl = '/avatars/sample.vrm', isSpeaking = false, audioVolume = 0 }: AvatarViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const vrmRef = useRef<VRM | null>(null);
  const headMeshRef = useRef<THREE.Mesh | null>(null);
  const mouthMeshRef = useRef<THREE.Mesh | null>(null);
  const eyeLeftRef = useRef<THREE.Mesh | null>(null);
  const eyeRightRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Bright Light Studio Setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 20.0);
    camera.position.set(0.0, 1.38, 1.2);

    // Warm Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfacc15, 1.4);
    keyLight.position.set(1.2, 2.0, 1.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    fillLight.position.set(-1.2, 1.0, 1.0);
    scene.add(fillLight);

    // 2. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Simple & Clean Yellow 3D Character Group
    const fallbackGroup = new THREE.Group();
    fallbackGroup.position.set(0.0, 1.35, 0.0);

    // Friendly Yellow Head Sphere
    const headGeo = new THREE.SphereGeometry(0.19, 32, 32);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.25,
      metalness: 0.1,
    });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    headMeshRef.current = headMesh;
    fallbackGroup.add(headMesh);

    // Cheeks
    const cheekGeo = new THREE.SphereGeometry(0.03, 16, 16);
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.6 });
    
    const cheekLeft = new THREE.Mesh(cheekGeo, cheekMat);
    cheekLeft.position.set(-0.11, -0.02, 0.16);
    fallbackGroup.add(cheekLeft);

    const cheekRight = new THREE.Mesh(cheekGeo, cheekMat);
    cheekRight.position.set(0.11, -0.02, 0.16);
    fallbackGroup.add(cheekRight);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.024, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    
    const eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
    eyeLeft.position.set(-0.065, 0.04, 0.17);
    eyeLeftRef.current = eyeLeft;
    fallbackGroup.add(eyeLeft);

    const eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
    eyeRight.position.set(0.065, 0.04, 0.17);
    eyeRightRef.current = eyeRight;
    fallbackGroup.add(eyeRight);

    // Viseme Mouth Mesh
    const mouthGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.01, 16);
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0xe11d48 });
    const mouthMesh = new THREE.Mesh(mouthGeo, mouthMat);
    mouthMesh.rotation.x = Math.PI / 2;
    mouthMesh.position.set(0.0, -0.065, 0.17);
    mouthMeshRef.current = mouthMesh;
    fallbackGroup.add(mouthMesh);

    scene.add(fallbackGroup);

    // 4. VRM Model Loader
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));

    loader.load(
      vrmUrl,
      (gltf) => {
        const vrm = gltf.userData.vrm as VRM;
        if (vrm) {
          VRMUtils.removeUnnecessaryJoints(gltf.scene);
          VRMUtils.rotateVRM0(vrm);
          vrm.scene.position.set(0.0, 0.0, 0.0);
          scene.add(vrm.scene);
          vrmRef.current = vrm;
          fallbackGroup.visible = false;
        }
      },
      undefined,
      () => {
        // Fallback active cleanly
      }
    );

    // 5. Animation Loop
    const clock = new THREE.Clock();
    let animFrameId: number;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Breathing animation
      const breathOffset = Math.sin(time * 2.2) * 0.008;
      fallbackGroup.position.y = 1.35 + breathOffset;

      if (vrmRef.current) {
        vrmRef.current.scene.position.y = breathOffset;
        vrmRef.current.update(delta);
      }

      // State-specific motion
      if (state === 'listening') {
        fallbackGroup.rotation.z = Math.sin(time * 3.0) * 0.04;
      } else if (state === 'thinking') {
        fallbackGroup.rotation.y = Math.sin(time * 2.5) * 0.14;
      } else {
        fallbackGroup.rotation.y = 0;
        fallbackGroup.rotation.z = 0;
      }

      // Blink animation
      const blinkCycle = Math.sin(time * 1.5);
      const isBlinking = blinkCycle > 0.96;
      if (eyeLeftRef.current && eyeRightRef.current) {
        eyeLeftRef.current.scale.y = isBlinking ? 0.1 : 1.0;
        eyeRightRef.current.scale.y = isBlinking ? 0.1 : 1.0;
      }

      // Audio-Driven Mouth Sync when Speaking
      if (mouthMeshRef.current) {
        if (isSpeaking || state === 'speaking') {
          // Dynamic scale based on real audio amplitude or time oscillation
          const amplitudeScale = audioVolume > 0.05 ? audioVolume * 2.5 : (0.2 + Math.abs(Math.sin(time * 14.0)) * 0.5);
          mouthMeshRef.current.scale.y = Math.min(3.5, 1.0 + amplitudeScale * 2.0);
        } else {
          mouthMeshRef.current.scale.y = 1.0;
        }
      }

      // VRM Blendshape Sync
      if (vrmRef.current && vrmRef.current.expressionManager) {
        const em = vrmRef.current.expressionManager;
        if (isSpeaking || state === 'speaking') {
          const val = audioVolume > 0.05 ? audioVolume * 1.5 : Math.abs(Math.sin(time * 12.0));
          em.setValue('aa', Math.min(1.0, val));
        } else {
          em.setValue('aa', 0.0);
        }
        em.setValue('blink', isBlinking ? 1.0 : 0.0);
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) return;
      const newW = containerRef.current.clientWidth;
      const newH = containerRef.current.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, [vrmUrl, state, isSpeaking, audioVolume]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '260px' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-md)', overflow: 'hidden' }} />
      
      {/* License & State Overlay */}
      <div style={{ position: 'absolute', bottom: '8px', left: '8px', right: '8px', background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(8px)', padding: '0.35rem 0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
        <span style={{ color: state === 'speaking' ? 'var(--accent-amber)' : state === 'thinking' ? 'var(--accent-cyan)' : 'var(--text-primary)', fontWeight: 700, textTransform: 'capitalize' }}>
          • Yellow Assistant: {state}
        </span>
        <span>Three.js VRM Viewport</span>
      </div>
    </div>
  );
}
