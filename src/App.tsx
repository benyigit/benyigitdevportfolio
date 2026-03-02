import React, { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html, useCursor, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

function Windows98App({ onClose }: { onClose: () => void }) {
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="windows-98" onPointerDown={(e) => e.stopPropagation()}>
      <div className="w98-desktop">
        <div className="w98-icon" onClick={() => window.open('https://github.com/benyigit', '_blank')}>
          <img src="https://win98icons.alexmeub.com/icons/png/computer_explorer-4.png" alt="My Computer" />
          <span>My Computer</span>
        </div>
        <div className="w98-icon" onClick={() => window.open('https://github.com/benyigit', '_blank')}>
          <img src="https://win98icons.alexmeub.com/icons/png/directory_open_file_mydocs-4.png" alt="My Projects" />
          <span>My Projects</span>
        </div>
        <div className="w98-icon">
          <img src="https://win98icons.alexmeub.com/icons/png/recycle_bin_empty-4.png" alt="Recycle Bin" />
          <span>Recycle Bin</span>
        </div>

        <div className="w98-window">
          <div className="w98-titlebar">
            <div className="w98-title-text">
              <img src="https://win98icons.alexmeub.com/icons/png/notepad-1.png" alt="Notepad" />
              <span>benyigidev.txt - Notepad</span>
            </div>
            <div className="w98-titlebar-controls">
              <button>_</button>
              <button>□</button>
              <button onClick={onClose}>X</button>
            </div>
          </div>
          <div className="w98-content" style={{ height: '300px' }}>
            <p>Welcome to Benyigit Dev Portfolio.</p>
            <p>I am a software developer.</p>
            <p>I build 3D, interactive web experiences just like this one!</p>
            <br />
            <p>{`console.log("Hello, World!");`}</p>
          </div>
        </div>
      </div>

      <div className="w98-taskbar">
        <button className="w98-start-btn">
          <img src="https://win98icons.alexmeub.com/icons/png/windows-0.png" alt="Start" />
          Start
        </button>
        <div style={{ flex: 1, borderLeft: '1px solid grey', borderRight: '1px solid white', margin: '0 4px', paddingLeft: 4 }}>
          {/* Active tasks */}
        </div>
        <div style={{ padding: '0 8px', borderLeft: '1px solid white', borderTop: '1px solid grey', boxShadow: 'inset -1px -1px #fff, inset 1px 1px grey' }}>
          {time}
        </div>
      </div>
    </div>
  );
}

function CVViewer({ onClose }: { onClose: () => void }) {
  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
      background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{ width: '80%', height: '80%', background: 'white', position: 'relative', borderRadius: 8, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: -40, right: 0, padding: '10px 20px', cursor: 'pointer', fontFamily: 'sans-serif' }}>Close CV</button>
        <iframe src="/cv.pdf" width="100%" height="100%" style={{ border: 'none', borderRadius: 8 }} />
      </div>
    </div>
  );
}

function Scene({ setHovered, onOpenMonitor, onOpenCV, chairPos }: any) {
  const { nodes, materials, scene } = useGLTF('/benyigidev.glb') as any;
  const chairRef = useRef<THREE.Group>(null);
  
  // Create references and events dynamically
  useEffect(() => {
    // Find interesting meshes and add tags to them
    scene.traverse((child: any) => {
      if (child.isMesh) {
        // Tag interactive objects
        const name = child.name.toLowerCase();
        if (name.includes('monitor') || name.includes('pc')) {
          child.userData.interactive = 'monitor';
        } else if (name.includes('chair')) {
          child.userData.interactive = 'chair';
        } else if (name.includes('cabinet') || name.includes('drawer') || name.includes('printer')) {
          child.userData.interactive = 'printer'; // Assumed as printer/CV
        }
      }
    });
  }, [scene]);

  const pointerOver = (e: any) => {
    e.stopPropagation();
    const type = e.object.userData.interactive;
    if (type) setHovered(type);
  };

  const pointerOut = (e: any) => {
    e.stopPropagation();
    setHovered(null);
  };

  const pointerClick = (e: any) => {
    e.stopPropagation();
    const type = e.object.userData.interactive;
    if (type === 'monitor') {
      onOpenMonitor();
    } else if (type === 'printer') {
      onOpenCV();
    } else if (type === 'chair') {
      // Chair click animates position
      if (chairRef.current) {
        gsap.to(chairRef.current.position, {
          x: chairRef.current.position.x + (Math.random() - 0.5) * 1,
          z: chairRef.current.position.z + (Math.random() - 0.5) * 1,
          duration: 1,
          ease: 'power2.out'
        });
        gsap.to(chairRef.current.rotation, {
          y: chairRef.current.rotation.y + Math.PI,
          duration: 1,
          ease: 'power2.out'
        });
      }
    }
  };

  // Extract chair to animate independently
  const mainGroup = useRef<THREE.Group>(null);
  
  // Wait to split objects out
  return (
    <group ref={mainGroup} dispose={null} onPointerOver={pointerOver} onPointerOut={pointerOut} onClick={pointerClick}>
      <primitive object={scene} />
      
      {/* Invisible bounding boxes for clearer interaction, based on blender locations */}
      <mesh position={[1.5, 3.6, 0.6]} visible={false} userData={{ interactive: 'monitor' }}>
        <boxGeometry args={[1, 1, 0.5]} />
        <meshBasicMaterial />
      </mesh>

      <mesh position={[2, 2.5, 0.8]} ref={chairRef as any} visible={false} userData={{ interactive: 'chair' }}>
        <cylinderGeometry args={[0.5, 0.5, 1]} />
        <meshBasicMaterial />
      </mesh>

      <mesh position={[-0.5, 1.5, 1.5]} visible={false} userData={{ interactive: 'printer' }}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

useGLTF.preload('/benyigidev.glb');

function CameraRig({ isMonitorOpen }: { isMonitorOpen: boolean }) {
  const { camera } = useThree();
  
  useEffect(() => {
    if (isMonitorOpen) {
      // Zoom into monitor
      gsap.to(camera.position, {
        x: 1.5,
        y: 3.6,
        z: 2.5,
        duration: 1.5,
        ease: 'power3.inOut'
      });
      // gsap.to(camera.rotation ... depends on looking target)
    } else {
      // Reset
      gsap.to(camera.position, {
        x: 6,
        y: 5,
        z: 6,
        duration: 1.5,
        ease: 'power3.inOut'
      });
    }
  }, [isMonitorOpen, camera]);
  
  return null;
}

export default function App() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [showMonitor, setShowMonitor] = useState(false);
  const [showCV, setShowCV] = useState(false);
  
  useCursor(hovered !== null, 'pointer', 'auto');

  let tip = '';
  if (hovered === 'monitor') tip = 'Click to open my Digital PC 💻';
  if (hovered === 'printer') tip = 'Click to print my CV 📄';
  if (hovered === 'chair') tip = 'Spin the chair 🪑';

  return (
    <>
      <Canvas camera={{ position: [6, 5, 6], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <Environment preset="city" />
        
        <Suspense fallback={null}>
          <Scene 
            setHovered={setHovered} 
            onOpenMonitor={() => setShowMonitor(true)} 
            onOpenCV={() => setShowCV(true)}
          />
        </Suspense>

        <ContactShadows position={[0, -0.1, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
        
        <CameraRig isMonitorOpen={showMonitor} />
        <OrbitControls 
          enablePan={!showMonitor} 
          enableZoom={!showMonitor} 
          enableRotate={!showMonitor}
          target={[0, 1.5, 0]}
        />
      </Canvas>

      {/* Overlay UI */}
      {showMonitor && (
        <div style={{ position: 'absolute', top: '10%', left: '10%', width: '80%', height: '80%', zIndex: 100, transform: 'scale(0)', animation: 'popIn 1s forwards ease-in-out' }}>
          <Windows98App onClose={() => setShowMonitor(false)} />
        </div>
      )}

      {showCV && <CVViewer onClose={() => setShowCV(false)} />}

      <style>{`
        @keyframes popIn {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {!showMonitor && tip && (
        <div className="overlay">
          <div className="badge">{tip}</div>
        </div>
      )}
    </>
  );
}
