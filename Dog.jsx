import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Dog({ position=[0,0.25,0], rotationY=0, walking=false }){
  const group = useRef()
  const tail = useRef()
  const bobRef = useRef(0)
  useFrame((s,dt)=>{
    if (!group.current) return
    const target = new THREE.Vector3(...position)
    group.current.position.lerp(target, 0.18)
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, rotationY, 0.12)
    const t = s.clock.elapsedTime
    if (tail.current) tail.current.rotation.z = Math.sin(t*10) * (walking ? 0.6 : 0.25)
    bobRef.current += dt
    group.current.position.y = 0.25 + Math.sin(bobRef.current*8)*(walking?0.06:0.02)
  })

  return (
    <group ref={group} position={position}>
      <mesh position={[0,0.45,0]} castShadow><boxGeometry args={[1.2,0.6,0.9]} /><meshStandardMaterial color="#c08b4f" /></mesh>
      <mesh position={[0.8,0.9,0]} castShadow><boxGeometry args={[0.6,0.6,0.6]} /><meshStandardMaterial color="#c08b4f" /></mesh>
      <mesh position={[1.14,0.8,0]}><boxGeometry args={[0.28,0.26,0.26]} /><meshStandardMaterial color="#a86d3a" /></mesh>
      <mesh position={[-0.35,0.1,0.28]}><boxGeometry args={[0.18,0.4,0.18]} /><meshStandardMaterial color="#8e5a33" /></mesh>
      <mesh position={[0.35,0.1,0.28]}><boxGeometry args={[0.18,0.4,0.18]} /><meshStandardMaterial color="#8e5a33" /></mesh>
      <mesh position={[-0.35,0.1,-0.28]}><boxGeometry args={[0.18,0.4,0.18]} /><meshStandardMaterial color="#8e5a33" /></mesh>
      <mesh position={[0.35,0.1,-0.28]}><boxGeometry args={[0.18,0.4,0.18]} /><meshStandardMaterial color="#8e5a33" /></mesh>
      <group ref={tail} position={[-0.7,0.65,0]}><mesh position={[0,0,0]}><boxGeometry args={[0.12,0.12,0.4]} /><meshStandardMaterial color="#8e5a33" /></mesh></group>
      <mesh position={[0.95,1.0,0.18]}><boxGeometry args={[0.05,0.05,0.05]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0.95,1.0,-0.18]}><boxGeometry args={[0.05,0.05,0.05]} /><meshStandardMaterial color="#111" /></mesh>
    </group>
  )
}
