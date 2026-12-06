// Đường sóng ở mép trên section, tô màu section phía trên, đè lên dải gradient đầu section
export default function Wave({ color }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 -top-px z-0 h-12 w-full -scale-y-100 md:h-20"
      style={{ color }}
    >
      <path
        fill="currentColor"
        style={{ transition: 'color 0.6s ease' }}
        d="M0,44 C180,80 360,80 540,52 C720,24 900,4 1080,24 C1260,44 1350,64 1440,52 L1440,80 L0,80 Z"
      />
    </svg>
  )
}
