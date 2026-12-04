export function CoupletScroll({ text, className = '' }) {
  return (
    <div className={`splash-shadow flex flex-col items-center ${className}`}>
      <div className="h-2.5 w-[calc(100%+14px)] rounded-full bg-[#4a2c1d]" />
      <p className="flex flex-col items-center gap-1 border-2 border-nhu bg-[#b5121b] px-2 py-4 text-center font-script text-[clamp(1.25rem,2.1vw,1.9rem)] leading-tight text-mai">
        {text.split(" ").map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </p>
      <div className="h-2.5 w-[calc(100%+14px)] rounded-full bg-[#4a2c1d]" />
    </div>
  )
}
