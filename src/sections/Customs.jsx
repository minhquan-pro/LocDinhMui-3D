import Section from '../components/Section.jsx'
import { EnvelopeIcon, FirstFootIcon, FruitTrayIcon, GreetingIcon } from '../components/icons.jsx'
import { envelopeState } from '../three/envelopeState.js'

const hoverOn = (e) => {
  envelopeState.hoverEl = e.currentTarget
}

const hoverOff = (e) => {
  if (envelopeState.hoverEl === e.currentTarget) envelopeState.hoverEl = null
}

const customs = [
  {
    title: 'Lì xì',
    Icon: EnvelopeIcon,
    body: 'Tiền mừng tuổi đầu năm, bỏ trong bao đỏ kèm một lời chúc.',
    tip: 'Tiền mới, số chẵn là đẹp, nhưng câu chúc đi kèm mới là thứ được nhớ.',
  },
  {
    title: 'Chúc Tết',
    Icon: GreetingIcon,
    body: 'Sáng mùng 1 chúc ông bà cha mẹ trước, rồi mới tới họ hàng, bạn bè.',
    tip: 'Thủ sẵn 3 câu chúc khác nhau, đỡ phải "an khang thịnh vượng" cả ngày.',
  },
  {
    title: 'Xông đất',
    Icon: FirstFootIcon,
    body: 'Người đầu tiên bước vào nhà sau giao thừa, mở hàng cho cả năm.',
    tip: 'Chọn người vui tính, không cần hợp tuổi tuyệt đối.',
  },
  {
    title: 'Mâm ngũ quả',
    Icon: FruitTrayIcon,
    body: 'Năm loại quả bày trên bàn thờ, mong một năm đủ đầy.',
    tip: 'Miền Nam hay bày mãng cầu, dừa, đu đủ, xoài: cầu vừa đủ xài.',
  },
]

const banh = {
  title: 'Gói bánh chưng',
  body: 'Chuyện xưa kể Lang Liêu dâng vua Hùng chiếc bánh vuông tượng trưng cho đất, gói lòng biết ơn trời đất tổ tiên.',
  tip: 'Cắt bánh bằng lạt mới chuẩn vị.',
}

export default function Customs() {
  return (
    <Section id="phong-tuc" className="min-h-svh px-4 pt-40 pb-28 md:px-16 md:pb-36">
      <div data-anchor="customs-dao" aria-hidden="true" className="pointer-events-none absolute right-[6%] bottom-[4%] size-8" />
      <div className="relative z-20 grid gap-10 lg:grid-cols-[2fr_3fr] lg:items-start">
        <div className="lg:sticky lg:top-32">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">
            Năm phong tục, năm cái cớ để vui.
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-relaxed">
            Tết không cần làm đủ mọi thứ. Giữ được năm việc này là đã thấy Tết về tới cửa.
          </p>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {customs.map(({ title, Icon, body, tip }, i) => (
            <li key={title}>
              <article
                tabIndex={0}
                data-anchor={`custom-${i}`}
                onPointerEnter={hoverOn}
                onPointerLeave={hoverOff}
                onFocus={hoverOn}
                onBlur={hoverOff}
                className={`hard-shadow h-full rounded-3xl border-2 border-muc bg-giay p-6 text-muc transition-transform duration-300 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu ${
                  i % 2 ? 'hover:rotate-2 focus-visible:rotate-2' : 'hover:-rotate-2 focus-visible:-rotate-2'
                }`}
              >
                <div className="text-son">
                  <Icon />
                </div>
                <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight">{title}</h3>
                <p className="mt-3 leading-relaxed">{body}</p>
                <p className="mt-4 border-t-2 border-dashed border-muc/30 pt-4 text-sm">
                  <span className="font-mono text-xs font-medium tracking-[0.2em] text-son uppercase">Mẹo vui · </span>
                  {tip}
                </p>
              </article>
            </li>
          ))}
          <li className="sm:col-span-2">
            <article
              tabIndex={0}
              className="hard-shadow grid h-full items-center gap-6 rounded-3xl border-2 border-muc bg-giay p-6 text-muc transition-transform duration-300 [--hr:3.8rem] [--hx:50%] [--hy:5.5rem] [mask-image:radial-gradient(circle_at_var(--hx)_var(--hy),transparent_var(--hr),#000_calc(var(--hr)+1px))] hover:-rotate-1 focus-visible:-rotate-1 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu sm:grid-cols-[9rem_1fr] sm:[--hr:4.3rem] sm:[--hx:6rem] sm:[--hy:50%]"
            >
              <div data-anchor="customs-banh" aria-hidden="true" className="mx-auto size-32 rounded-full border-2 border-dashed border-muc/40 sm:size-36" />
              <div>
                <h3 className="font-display text-3xl font-extrabold tracking-tight">{banh.title}</h3>
                <p className="mt-3 leading-relaxed">{banh.body}</p>
                <p className="mt-4 border-t-2 border-dashed border-muc/30 pt-4 text-sm">
                  <span className="font-mono text-xs font-medium tracking-[0.2em] text-son uppercase">Mẹo vui · </span>
                  {banh.tip}
                </p>
              </div>
            </article>
          </li>
        </ul>
      </div>
    </Section>
  )
}
