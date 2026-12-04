export function CoupletScroll({ text, className = '' }) {
  return (
    <div className={`splash-shadow flex flex-col items-center ${className}`}>
      <div className="h-2.5 w-[calc(100%+14px)] rounded-full bg-[#4a2c1d]" />
      {/* Mỗi chữ một dòng; cỡ chữ co theo cả chiều rộng lẫn chiều cao màn hình để không bị cắt chữ cuối */}
      <p className="flex flex-col items-center gap-[0.3em] border-2 border-nhu bg-[#b5121b] px-[0.5em] py-[0.6em] text-center font-script text-[clamp(0.95rem,min(2.1vw,4.6svh),1.9rem)] leading-[1.15] whitespace-nowrap text-mai">
        {text.split(" ").map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </p>
      <div className="h-2.5 w-[calc(100%+14px)] rounded-full bg-[#4a2c1d]" />
    </div>
  )
}
