const LEAF = { color: '#3f8f3a', roughness: 0.6 }
const STEM = { color: '#6b4a2b', roughness: 0.8 }

function Ball({ r, color, position = [0, 0, 0], scale = [1, 1, 1], roughness = 0.5, flat = false }) {
  return (
    <mesh position={position} scale={scale}>
      {flat ? <icosahedronGeometry args={[r, 1]} /> : <sphereGeometry args={[r, 24, 16]} />}
      <meshStandardMaterial color={color} roughness={roughness} flatShading={flat} />
    </mesh>
  )
}

function Leaf({ position, rotation = [0, 0, 0] }) {
  return (
    <mesh position={position} rotation={rotation} scale={[1, 0.25, 0.5]}>
      <sphereGeometry args={[0.09, 12, 8]} />
      <meshStandardMaterial {...LEAF} />
    </mesh>
  )
}

function Chuoi() {
  const r = 0.27
  return (
    <group position={[-0.12, 0.05, 0.05]}>
      {[-2, -1, 0, 1, 2].map((i) => (
        <group key={i} rotation={[0, i * 0.55, 0]}>
          <mesh position={[0, r, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[r, 0.05, 10, 20, Math.PI / 2]} />
            <meshStandardMaterial color="#9ccc4a" roughness={0.45} />
          </mesh>
          <mesh position={[r, r, 0]}>
            <sphereGeometry args={[0.035, 8, 6]} />
            <meshStandardMaterial color="#4a5d23" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.04, 0.03, 0]} rotation={[0, 0, 0.9]}>
        <cylinderGeometry args={[0.05, 0.06, 0.16, 8]} />
        <meshStandardMaterial color="#5d8a2a" roughness={0.6} />
      </mesh>
    </group>
  )
}

function Buoi() {
  return (
    <group>
      <Ball r={0.3} color="#d8e36a" position={[0, 0.29, 0]} scale={[1, 0.95, 1]} roughness={0.7} />
      <Leaf position={[0.06, 0.6, 0]} rotation={[0, 0, 0.5]} />
    </group>
  )
}

function Quat() {
  const spots = [[0, 0.09, 0], [0.17, 0.09, 0.04], [-0.15, 0.09, 0.06], [0.03, 0.09, 0.17], [0.02, 0.24, 0.05]]
  return (
    <group>
      {spots.map((p, i) => (
        <Ball key={i} r={0.09} color={i % 2 ? '#f7a823' : '#f39c1f'} position={p} roughness={0.35} />
      ))}
      <Leaf position={[-0.08, 0.3, -0.05]} rotation={[0.3, 0, 0.6]} />
      <Leaf position={[0.12, 0.3, -0.05]} rotation={[0.3, 0, -0.6]} />
    </group>
  )
}

function Hong() {
  const spots = [[-0.13, 0, 0], [0.13, 0, 0.02], [0, 0.17, 0.05]]
  return (
    <group position={[0, 0.1, 0]}>
      {spots.map((p, i) => (
        <group key={i} position={p}>
          <Ball r={0.13} color="#ef5a24" scale={[1, 0.75, 1]} roughness={0.3} />
          <mesh position={[0, 0.09, 0]} rotation={[0, i, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.015, 4]} />
            <meshStandardMaterial {...LEAF} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function PhatThu() {
  return (
    <group position={[0, 0.3, 0]}>
      <Ball r={0.12} color="#f5c518" roughness={0.55} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.12, -0.12, Math.sin(a) * 0.12]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}>
            <capsuleGeometry args={[0.04, 0.2, 4, 10]} />
            <meshStandardMaterial color="#f7d23e" roughness={0.55} />
          </mesh>
        )
      })}
    </group>
  )
}

function MangCau() {
  return (
    <group>
      <Ball r={0.2} color="#9cc65b" position={[-0.12, 0.19, 0]} scale={[1, 1.1, 1]} flat roughness={0.7} />
      <Ball r={0.17} color="#8fbb4e" position={[0.16, 0.16, 0.06]} scale={[1, 1.1, 1]} flat roughness={0.7} />
    </group>
  )
}

function Sung() {
  const spots = [[0, 0.07, 0], [0.13, 0.07, 0.02], [-0.12, 0.07, 0.05], [0.05, 0.07, 0.13], [-0.05, 0.07, -0.11], [0.06, 0.19, 0.02], [-0.06, 0.19, 0.04]]
  return (
    <group>
      {spots.map((p, i) => (
        <Ball key={i} r={0.07} color={i % 3 ? '#a3c45a' : '#93b94c'} position={p} roughness={0.6} />
      ))}
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.015, 0.02, 0.14, 6]} />
        <meshStandardMaterial {...STEM} />
      </mesh>
    </group>
  )
}

function Dua() {
  return (
    <group>
      <Ball r={0.26} color="#5f9e3c" position={[0, 0.27, 0]} scale={[1, 1.05, 1]} roughness={0.45} />
      <mesh position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.04, 16]} />
        <meshStandardMaterial color="#c9a36b" roughness={0.8} />
      </mesh>
    </group>
  )
}

function DuDu() {
  return (
    <group rotation={[0, 0.6, 0]}>
      <Ball r={0.16} color="#f29a3a" position={[0, 0.15, 0]} scale={[1.8, 1, 1]} roughness={0.35} />
      <mesh position={[0.29, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.025, 0.06, 8]} />
        <meshStandardMaterial color="#6fae45" roughness={0.6} />
      </mesh>
    </group>
  )
}

function Xoai() {
  return (
    <group>
      <Ball r={0.13} color="#f8c630" position={[-0.1, 0.12, 0]} scale={[1.5, 0.9, 1]} roughness={0.3} />
      <Ball r={0.13} color="#f4b81f" position={[0.12, 0.12, 0.12]} scale={[1.5, 0.9, 1]} roughness={0.3} />
    </group>
  )
}

export const FRUIT_MODELS = {
  chuoi: Chuoi,
  buoi: Buoi,
  quat: Quat,
  hong: Hong,
  'phat-thu': PhatThu,
  'mang-cau': MangCau,
  sung: Sung,
  dua: Dua,
  'du-du': DuDu,
  xoai: Xoai,
}
