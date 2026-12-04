import Section from '../components/Section.jsx'
import ScrollColorText from '../components/ScrollColorText.jsx'

const STORY =
  'Dê là con giáp thứ tám, hiền hòa và chẳng bao giờ vội. Ở đâu có cỏ, ở đó có đàn dê thong thả gặm, nên năm Mùi được gửi gắm mong ước no đủ, sung túc. Dê cũng sống theo bầy, đi đâu cũng có nhau, giống nhà mình mỗi dịp Tết. Năm Đinh Mùi, cứ hiền như dê là lộc tự tìm đến.'

const stats = [
  ['6/2/2027', 'mùng 1 Tết'],
  ['354 ngày', 'năm âm lịch'],
  ['12', 'con giáp, Dê đứng thứ 8'],
]

export default function YearOfGoat() {
  return (
    <Section id="nam-dinh-mui" className="flex min-h-svh flex-col px-4 pt-[44svh] pb-24 md:px-16 md:pt-40 md:pb-32">
      <div data-env-anchor aria-hidden="true" className="pointer-events-none absolute top-[6svh] left-1/2 h-[34svh] w-[18svh] -translate-x-1/2 md:top-[9%] md:right-[5%] md:left-auto md:h-[40%] md:w-[min(20%,22svh)] md:translate-x-0" />
      <div data-anchor="goat" aria-hidden="true" className="pointer-events-none order-last mt-8 h-64 md:absolute md:right-[32%] md:bottom-[36%] md:mt-0 md:size-8" />
      <div aria-hidden="true" className="paper-grain pointer-events-none absolute inset-0 z-0 opacity-60 mix-blend-multiply" />
      <div className="relative z-20 grid flex-1 gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-display text-5xl font-extrabold tracking-tight md:text-7xl">Năm Đinh Mùi</h2>
          <ScrollColorText
            text={STORY}
            className="mt-8 font-display text-2xl leading-snug font-semibold tracking-tight md:text-4xl"
          />
        </div>
        <div aria-hidden="true" />
      </div>
      <dl className="relative z-20 mt-16 grid gap-6 border-t-2 border-muc pt-8 sm:grid-cols-3">
        {stats.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="mt-2 font-mono text-xs font-medium tracking-[0.2em] uppercase">{label}</dt>
            <dd className="font-display text-5xl font-extrabold tracking-tight md:text-6xl">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
