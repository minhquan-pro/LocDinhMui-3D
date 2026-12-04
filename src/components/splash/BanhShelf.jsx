import { Suspense, lazy, useState } from 'react'
import { hasWebGL, isMobile } from '../../lib/device.js'
import { BanhIcon } from './BanhIcon.jsx'
import { CUT_CAPTION } from './layout.js'

const SplashBanh = lazy(() => import('../../three/SplashBanh.jsx'))
const webgl = hasWebGL()

export default function BanhShelf({ bounce }) {
  const [cut, setCut] = useState(false)
  const mobile = isMobile()

  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[24svh] min-h-36 transition-opacity delay-700 duration-500 ${bounce ? 'opacity-0' : ''}`}>
      {webgl ? (
        <Suspense
          fallback={
            <div className="absolute bottom-[4svh] left-1/2 -translate-x-1/2 md:left-[36%]">
              <BanhIcon className="banh-spin size-14" />
            </div>
          }
        >
          <SplashBanh mobile={mobile} cut={cut} bounce={bounce} />
        </Suspense>
      ) : (
        <BanhIcon className="absolute bottom-[4svh] left-1/2 size-20 -translate-x-1/2 md:left-[36%]" />
      )}
      <button
        type="button"
        aria-pressed={cut}
        aria-label={cut ? 'Ghép bánh chưng lại' : 'Cắt bánh chưng'}
        onClick={() => setCut((c) => !c)}
        className="pointer-events-auto absolute bottom-[5svh] left-1/2 h-[12svh] w-28 -translate-x-1/2 cursor-pointer rounded-2xl focus-visible:outline-4 focus-visible:outline-mai md:bottom-[7svh] md:left-[38%] md:h-[13svh] md:w-[9vw]"
      />
      <p
        aria-live="polite"
        className={`absolute bottom-[15svh] left-1/2 -translate-x-1/2 rounded-full bg-giay px-4 py-2 text-center text-sm font-bold whitespace-nowrap text-do-dam shadow-[4px_4px_0_#7a0f14] transition-opacity duration-300 md:right-[63%] md:bottom-[17svh] md:left-auto md:translate-x-0 ${cut ? 'opacity-100' : 'opacity-0'}`}
      >
        {cut ? CUT_CAPTION : ''}
      </p>
    </div>
  )
}
