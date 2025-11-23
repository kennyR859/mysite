import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text3D, Center, Stars } from '@react-three/drei'
import * as THREE from 'three'
import './App.css'

// Mock data for Nov 21, 2025
const marketData = {
  us: {
    name: 'US Market',
    sentiment: 'positive',
    indices: [
      { name: 'S&P 500', change: 1.0 },
      { name: 'Dow', change: 1.1 },
      { name: 'Nasdaq', change: 0.9 },
    ],
    stocks: [
      { name: 'GOOGL', change: 8.4 },
      { name: 'NVDA', change: -5.9, volatile: true },
      { name: 'AAPL', change: -0.3 },
    ],
    position: [-8, 0, 0],
    color: '#FFD700', // Gold
  },
  korea: {
    name: 'Korea Market',
    sentiment: 'negative',
    indices: [
      { name: 'KOSPI', change: -3.79 },
      { name: 'KOSDAQ', change: -3.14 },
    ],
    stocks: [
      { name: 'Samsung', change: -3.0 },
      { name: 'SK Hynix', change: -4.0 },
    ],
    position: [8, 0, 0],
    color: '#6A5ACD', // Blue-Purple
  },
}

// Nebula particle system component
function NebulaCloud({ position, color, data, sentiment }) {
  const particlesRef = useRef()
  const waveRef = useRef(0)

  const particleCount = 2000

  const [positions, velocities, sizes, opacities] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3)
    const vel = new Float32Array(particleCount * 3)
    const size = new Float32Array(particleCount)
    const opacity = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      // Create spherical cloud distribution
      const radius = Math.random() * 4 + 2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = radius * Math.cos(phi)

      // Velocity based on market change
      const avgChange = [...data.indices, ...data.stocks].reduce((sum, item) =>
        sum + Math.abs(item.change), 0) / (data.indices.length + data.stocks.length)

      const speed = avgChange / 10
      vel[i * 3] = (Math.random() - 0.5) * speed
      vel[i * 3 + 1] = (Math.random() - 0.5) * speed
      vel[i * 3 + 2] = (Math.random() - 0.5) * speed

      // Size and opacity based on change magnitude
      size[i] = Math.random() * 0.15 + 0.05
      opacity[i] = Math.random() * 0.6 + 0.4
    }

    return [pos, vel, size, opacity]
  }, [data])

  useFrame((state) => {
    if (!particlesRef.current) return

    const positions = particlesRef.current.attributes.position.array
    const time = state.clock.getElapsedTime()
    waveRef.current = time

    for (let i = 0; i < particleCount; i++) {
      // Apply velocity
      positions[i * 3] += velocities[i * 3] * 0.01
      positions[i * 3 + 1] += velocities[i * 3 + 1] * 0.01
      positions[i * 3 + 2] += velocities[i * 3 + 2] * 0.01

      // Movement waves - pulsing effect
      const waveSpeed = sentiment === 'positive' ? 1.5 : 2.0
      const waveAmplitude = sentiment === 'positive' ? 0.3 : 0.5
      const distance = Math.sqrt(
        positions[i * 3] ** 2 +
        positions[i * 3 + 1] ** 2 +
        positions[i * 3 + 2] ** 2
      )

      const wave = Math.sin(time * waveSpeed - distance * 0.5) * waveAmplitude
      positions[i * 3] += wave * 0.01
      positions[i * 3 + 1] += wave * 0.01

      // Keep particles within bounds
      const maxDist = 6
      if (distance > maxDist) {
        const factor = maxDist / distance
        positions[i * 3] *= factor
        positions[i * 3 + 1] *= factor
        positions[i * 3 + 2] *= factor
      }
    }

    particlesRef.current.attributes.position.needsUpdate = true
  })

  const colorObj = new THREE.Color(color)

  return (
    <points position={position}>
      <bufferGeometry>
        <bufferAttribute
          ref={particlesRef}
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particleCount}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color={colorObj}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

// Text label component
function MarketLabel({ text, position, color, size = 0.5 }) {
  return (
    <Center position={position}>
      <Text3D
        font="/fonts/helvetiker_regular.typeface.json"
        size={size}
        height={0.1}
        curveSegments={12}
      >
        {text}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
        />
      </Text3D>
    </Center>
  )
}

// Stock/Index labels
function StockLabels({ market }) {
  const labels = []
  const { position, color } = market

  // Market name
  labels.push(
    <MarketLabel
      key={`${market.name}-title`}
      text={market.name}
      position={[position[0], position[1] + 8, position[2]]}
      color={color}
      size={0.7}
    />
  )

  // Indices
  market.indices.forEach((index, i) => {
    const sign = index.change >= 0 ? '+' : ''
    labels.push(
      <MarketLabel
        key={`${market.name}-index-${i}`}
        text={`${index.name}: ${sign}${index.change.toFixed(2)}%`}
        position={[position[0], position[1] + 6 - i * 0.8, position[2]]}
        color={color}
        size={0.3}
      />
    )
  })

  // Stocks
  market.stocks.forEach((stock, i) => {
    const sign = stock.change >= 0 ? '+' : ''
    const yOffset = 6 - market.indices.length * 0.8 - (i + 1) * 0.8
    labels.push(
      <MarketLabel
        key={`${market.name}-stock-${i}`}
        text={`${stock.name}: ${sign}${stock.change.toFixed(1)}%`}
        position={[position[0], position[1] + yOffset, position[2]]}
        color={stock.volatile ? '#FF6347' : color}
        size={0.3}
      />
    )
  })

  return <>{labels}</>
}

// Energy waves component
function EnergyWaves({ position, color, sentiment }) {
  const wavesRef = useRef([])

  useFrame((state) => {
    wavesRef.current.forEach((wave, i) => {
      if (wave) {
        const time = state.clock.getElapsedTime()
        const scale = 1 + Math.sin(time * (sentiment === 'positive' ? 1 : 1.5) + i) * 0.3
        wave.scale.set(scale, scale, scale)
        wave.rotation.z = time * 0.2 * (i + 1)
      }
    })
  })

  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => (wavesRef.current[i] = el)}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[3 + i, 0.05, 16, 100]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
            transparent
            opacity={0.3 - i * 0.08}
          />
        </mesh>
      ))}
    </group>
  )
}

// Main scene
function Scene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4169E1" />

      {/* Starry background */}
      <Stars
        radius={100}
        depth={50}
        count={5000}
        factor={4}
        saturation={0}
        fade
        speed={1}
      />

      {/* US Market Nebula */}
      <NebulaCloud
        position={marketData.us.position}
        color={marketData.us.color}
        data={marketData.us}
        sentiment={marketData.us.sentiment}
      />
      <EnergyWaves
        position={marketData.us.position}
        color={marketData.us.color}
        sentiment={marketData.us.sentiment}
      />
      <StockLabels market={marketData.us} />

      {/* Korea Market Nebula */}
      <NebulaCloud
        position={marketData.korea.position}
        color={marketData.korea.color}
        data={marketData.korea}
        sentiment={marketData.korea.sentiment}
      />
      <EnergyWaves
        position={marketData.korea.position}
        color={marketData.korea.color}
        sentiment={marketData.korea.sentiment}
      />
      <StockLabels market={marketData.korea} />

      {/* OrbitControls */}
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={50}
      />
    </>
  )
}

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: '#fff',
        fontFamily: 'Arial, sans-serif',
        textAlign: 'center',
        zIndex: 1,
        textShadow: '0 0 10px rgba(0,0,0,0.8)'
      }}>
        <h1 style={{ margin: 0, fontSize: '2.5em', fontWeight: 'bold' }}>
          Interstellar Nebula Dashboard
        </h1>
        <p style={{ margin: '10px 0', fontSize: '1.2em', opacity: 0.8 }}>
          Market Data - November 21, 2025
        </p>
      </div>

      <Canvas camera={{ position: [0, 0, 25], fov: 60 }}>
        <Scene />
      </Canvas>

      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        color: '#fff',
        fontFamily: 'monospace',
        fontSize: '0.9em',
        zIndex: 1,
        background: 'rgba(0,0,0,0.5)',
        padding: '10px',
        borderRadius: '5px'
      }}>
        <p style={{ margin: '5px 0' }}>🟡 Gold Nebula = Rising US Market</p>
        <p style={{ margin: '5px 0' }}>🟣 Purple Nebula = Falling Korea Market</p>
        <p style={{ margin: '5px 0' }}>💫 Particle speed = Change magnitude</p>
        <p style={{ margin: '5px 0' }}>🌊 Waves = Market flow</p>
      </div>
    </div>
  )
}

export default App
