import React, { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stats, Environment } from '@react-three/drei'
import Dog from './Dog'
import Shop from './Shop'
import { loadState, saveState } from './utils/storage'

function Confetti({ trigger }){
  const ref = useRef(null)
  useEffect(()=>{
    if (!trigger) return
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let W = canvas.width = window.innerWidth
    let H = canvas.height = window.innerHeight
    const particles = []
    for(let i=0;i<80;i++) particles.push({ x:W/2, y:H/3, vx:(Math.random()-0.5)*8, vy:(Math.random()-4)*5, r:Math.random()*6+4, c:['#f97316','#fb7185','#60a5fa','#34d399'][Math.floor(Math.random()*4)] })
    let raf=true
    function step(){ if(!raf) return; ctx.clearRect(0,0,W,H); particles.forEach(p=>{ p.vy += 0.2; p.x += p.vx; p.y += p.vy; ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); }); requestAnimationFrame(step)}
    step()
    const t = setTimeout(()=>{ raf=false; ctx.clearRect(0,0,W,H) },2000)
    return ()=>{ raf=false; clearTimeout(t) }
  },[trigger])
  return <canvas ref={ref} className='confetti-canvas' />
}

export default function App(){
  const [snacks,setSnacks] = useState(0)
  const [owned,setOwned] = useState(['bed','desk'])
  const [shopOpen,setShopOpen] = useState(false)
  const [prompt,setPrompt] = useState(false)
  const [session,setSession] = useState(null)
  const [devMode,setDevMode] = useState(true)
  const [dogPos,setDogPos] = useState([0,0.25,0])
  const [dirY,setDirY] = useState(0)
  const [walking,setWalking] = useState(false)
  const [confettiTrigger,setConfettiTrigger] = useState(false)
  const keys = useRef({})

  useEffect(()=>{ const s = loadState(); if(s){ setSnacks(s.snacks||0); setOwned(s.owned||['bed','desk']); setDevMode(s.devMode===true) } },[])
  useEffect(()=> saveState({snacks,owned,devMode}), [snacks,owned,devMode])

  useEffect(()=>{ let t; const schedule=()=>{ const minMs = devMode ? 20000 : 2*60*60*1000; const maxMs = devMode ? 60000 : 4*60*60*1000; const wait = Math.floor(Math.random()*(maxMs-minMs))+minMs; t = setTimeout(()=> setPrompt(true), wait) }; if(!session) schedule(); return ()=> clearTimeout(t) },[session,devMode])

  useEffect(()=>{ if(!session) return; const onBlur=()=> failSession('You left the app — pupper came back sad.'); const onVis=()=>{ if(document.hidden) failSession('Screen hidden — pupper came back sad.') }; window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis); const tick=setInterval(()=>{ if(!session) return; if(Date.now()>=session.endAt) completeSession() },300); return ()=>{ window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); clearInterval(tick) } },[session])

  useEffect(()=>{ const down=(e)=> keys.current[e.key.toLowerCase()]=true; const up=(e)=> keys.current[e.key.toLowerCase()]=false; window.addEventListener('keydown',down); window.addEventListener('keyup',up); const loop = setInterval(()=>{ const k=keys.current; const speed=0.12; let moved=false; setDogPos(([x,y,z])=>{ let nx=x, nz=z; if(k['w']||k['arrowup']){ nz-=speed; setDirY(0); moved=true } if(k['s']||k['arrowdown']){ nz+=speed; setDirY(Math.PI); moved=true } if(k['a']||k['arrowleft']){ nx-=speed; setDirY(-Math.PI/2); moved=true } if(k['d']||k['arrowright']){ nx+=speed; setDirY(Math.PI/2); moved=true } nx=Math.max(-8.5,Math.min(8.5,nx)); nz=Math.max(-8.5,Math.min(8.5,nz)); return [nx,y,nz] }); setWalking(moved) },40); return ()=>{ window.removeEventListener('keydown',down); window.removeEventListener('keyup',up); clearInterval(loop) } },[])

  const startSession = ()=>{ setPrompt(false); const dur = devMode ? 0.05 : 5; const durationMs = Math.floor((Math.random()* (devMode?60000:30*60000)) + (devMode?20000:2*60000)); const now=Date.now(); setSession({startedAt:now,endAt:now+durationMs,durationMs}); alert('Pupper is outside. Stay on the app!') }
  const failSession = (msg)=>{ setSession(null); alert(msg) }
  const completeSession = ()=>{ if(!session) return; const reward = Math.max(1, Math.round((session.durationMs/60000)/5)); setSession(null); setSnacks(s=>s+reward); setConfettiTrigger(t=>!t); playChime() }
  const onBuy=(it)=>{ if(owned.includes(it.id)) return; if(snacks < it.cost) return alert('Not enough snacks'); setSnacks(s=>s-it.cost); setOwned(o=>[...o,it.id]); alert('Bought '+it.name) }
  const playChime = ()=>{ try{ const ctx = new (window.AudioContext||window.webkitAudioContext)(); const o = ctx.createOscillator(); const g = ctx.createGain(); o.type='sine'; o.frequency.value=880; o.connect(g); g.connect(ctx.destination); g.gain.value=0.0001; o.start(); g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime+0.02); g.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime+0.6); o.stop(ctx.currentTime+0.7) }catch(e){} }

  return (
    <div style={{width:'100%',height:'100%',position:'relative'}}>
      <div className='overlay'>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <strong>🐶 Pupper Room</strong>
          <span className='badge'>🍖 {snacks}</span>
          <button className='btn' onClick={()=>setShopOpen(true)}>Open Shop</button>
          <button className='btn' onClick={()=>{ setOwned(['bed','desk']); setSnacks(0); alert('Reset') }}>Reset</button>
        </div>
        <div style={{marginTop:8,display:'flex',gap:8,alignItems:'center'}}>
          <label style={{fontSize:13}}><input type='checkbox' checked={devMode} onChange={(e)=>setDevMode(e.target.checked)} /> Demo speed</label>
          <div style={{marginLeft:6,fontSize:13}}>Move: WASD / Arrows</div>
        </div>
        {prompt && !session && (
          <div style={{marginTop:8}}>
            <span>Ruff! Can I go outside?</span>
            <button className='btn' style={{marginLeft:8}} onClick={startSession}>Let Out</button>
            <button className='btn' style={{marginLeft:6}} onClick={()=>{ setPrompt(false); alert('Not now') }}>Not Now</button>
          </div>
        )}
      </div>

      {shopOpen && <Shop snacks={snacks} owned={owned} onBuy={onBuy} onClose={()=>setShopOpen(false)} />}

      <div style={{position:'absolute',right:16,top:16}}>
        {session ? <div className='badge'>Outside • {Math.max(0, Math.round((session.endAt-Date.now())/1000))}s</div> : <div className='badge'>Inside</div>}
      </div>

      <Canvas shadows camera={{position:[8,8,12],fov:50}}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[10,20,10]} intensity={1.1} castShadow />
        <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
          <planeGeometry args={[40,40]} />
          <meshStandardMaterial color='#d8d2c4' />
        </mesh>
        <mesh position={[-6,0.4,-8]}>
          <boxGeometry args={[4,0.6,2]} /><meshStandardMaterial color='#b3d1ff' />
        </mesh>
        <mesh position={[6,0.5,-8]}>
          <boxGeometry args={[4,0.2,1.6]} /><meshStandardMaterial color='#caa06b' />
        </mesh>
        <mesh position={[0,1,9.4]} onClick={()=>setShopOpen(true)}>
          <boxGeometry args={[2.4,1.6,0.2]} /><meshStandardMaterial emissive='#5eead4' color='#c0fff6' emissiveIntensity={0.8} />
        </mesh>
        {owned.includes('poster') && <mesh position={[0,1.6,-9.8]}><boxGeometry args={[3,1.5,0.05]} /><meshStandardMaterial color='#ffb4b4' /></mesh>}
        {owned.includes('speakers') && <><mesh position={[5.2,0.6,-7.7]}><boxGeometry args={[0.6,1,0.6]} /><meshStandardMaterial color='#111' /></mesh><mesh position={[6.7,0.6,-7.7]}><boxGeometry args={[0.6,1,0.6]} /><meshStandardMaterial color='#111' /></mesh></>}
        {owned.includes('video_games') && <mesh position={[6,0.65,-8]}><boxGeometry args={[0.9,0.12,0.6]} /><meshStandardMaterial color='#6b7280' /></mesh>}
        {owned.includes('ball') && <mesh position={[0.8,0.25,1]}><sphereGeometry args={[0.26,16,16]} /><meshStandardMaterial color='#22c55e' /></mesh>}
        <Dog position={dogPos} rotationY={dirY} walking={walking} />
        <OrbitControls enablePan={false} maxPolarAngle={Math.PI/2.2} minDistance={6} maxDistance={20} />
        <Environment preset='sunset' />
        <Stats />
      </Canvas>

      <div className='hint'>Tip: Stay on tab while dog is outside to earn snacks</div>
      <Confetti trigger={confettiTrigger} />
    </div>
  )
}
