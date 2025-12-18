import React, { useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, Float, Sphere, ContactShadows } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField, Vignette, Noise } from '@react-three/postprocessing'
import { useControls } from 'leva'
import * as THREE from 'three'

// ----------------------------------------------------
// 1. THE SCENE (The Actors)
// ----------------------------------------------------
function Scene() {
  return (
    <>
      {/* HDRI Environment (The Lighting) */}
      {/* background={false} means we don't see the city, but we see the reflections */}
      <Environment preset="city" background={false} />

      {/* HERO OBJECT: The Chrome Sphere */}
      <Float speed={2} rotationIntensity={1.5}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[1, 64, 64]} />
          <meshStandardMaterial 
            color="black"        // Black base allows pure reflection
            emissive="black"     // No self-glow, so reflections stay sharp
            roughness={0}        // 0 = Perfect Mirror (Sharp Reflection)
            metalness={1}        // 100% Metal
            envMapIntensity={1} 
          />
        </mesh>
      </Float>

      {/* BACKGROUND PARTICLES: The "Lights" */}
      {/* These exist to show off the Bloom and Depth of Field */}
      {Array.from({ length: 40 }).map((_, i) => (
        <Sphere 
            key={i} 
            args={[0.15, 16, 16]} 
            position={[
                (Math.random() - 0.5) * 15, 
                (Math.random() - 0.5) * 10, 
                (Math.random() - 0.5) * 15 - 5 // Push them back for DoF blur
            ]}
        >
            <meshStandardMaterial 
                color={[10, 1, 0]} // R,G,B values > 1 = SUPER BRIGHT (Orange)
                emissive={[10, 1, 0]} 
                emissiveIntensity={2}
                toneMapped={false} // IMPORTANT: Tells Three.js "Don't clamp brightness"
            />
        </Sphere>
      ))}

      {/* Ground Shadow */}
      <ContactShadows position={[0, -2, 0]} opacity={0.5} blur={2.5} far={4} />
    </>
  )
}

// ----------------------------------------------------
// 2. THE LENS (The Effects)
// ----------------------------------------------------
function PostProcessing() {
  const { enableEffects } = useControls('Camera Lens', {
    enableEffects: true
  })

  if (!enableEffects) return null

  return (
    <EffectComposer disableNormalPass>
      
      {/* 1. APERTURE (Blurry Background) */}
      <DepthOfField 
        target={[0, 0, 0]} // Focus on the center sphere
        focalLength={0.02} // Lens size
        bokehScale={8}     // Blur intensity
        height={480} 
      />

      {/* 2. EXPOSURE (Glow) */}
      {/* luminanceThreshold=1 means only things brighter than white (the particles) will glow */}
      <Bloom 
        luminanceThreshold={1.1} 
        mipmapBlur 
        intensity={1.5} 
        radius={0.6} 
      />

      {/* 3. LENS CHARACTERISTICS */}
      <Vignette eskil={false} offset={0.1} darkness={1.1} />
      <Noise opacity={0.05} />

    </EffectComposer>
  )
}

// ----------------------------------------------------
// 3. THE APP
// ----------------------------------------------------
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#050505' }}>
      <Canvas 
        dpr={[1, 2]} 
        camera={{ position: [0, 0, 6], fov: 35 }}
        gl={{ toneMapping: THREE.ReinhardToneMapping }}
      >
        <color attach="background" args={['#050505']} />
        
        {/* Render Scene */}
        <Scene />
        
        {/* Render Effects (Controlled by Toggle) */}
        <PostProcessing />

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  )
}