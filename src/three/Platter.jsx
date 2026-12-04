export default function Platter({ sides = 48 }) {
  return (
    <>
      <mesh>
        <cylinderGeometry args={[1.1, 1.0, 0.14, sides]} />
        <meshStandardMaterial color="#8b1414" roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.08, 0.035, 8, 48]} />
        <meshStandardMaterial color="#e8b84a" roughness={0.25} metalness={1} />
      </mesh>
    </>
  )
}
