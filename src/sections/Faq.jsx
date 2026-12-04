import Section from '../components/Section.jsx'

const faqs = [
  {
    q: 'Lì xì bao nhiêu là đủ?',
    a: 'Không có con số chuẩn. Trẻ nhỏ chỉ cần vài tờ tiền mới là vui, người lớn thì tùy lòng. Thứ người nhận nhớ lâu thường là câu chúc, không phải mệnh giá.',
  },
  {
    q: 'Mở lì xì trước mặt người cho có bất lịch sự không?',
    a: 'Theo nếp cũ thì nên cảm ơn, cất đi rồi mở sau. Nếu người cho rủ mở luôn cho vui thì cứ mở, nhớ khen bao đẹp trước khi khen tiền.',
  },
  {
    q: 'Bao đỏ hay vàng?',
    a: 'Đỏ là màu may mắn kinh điển, vàng gợi tài lộc và mai Tết phương Nam. Chọn màu hợp người nhận, hoặc kéo lên phần mẫu bao đổi qua đổi lại tới khi ưng.',
  },
]

export default function Faq() {
  return (
    <Section id="hoi-dap" className="px-4 pt-40 pb-28 md:px-16 md:pb-36">
      <div className="relative z-20 grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">Câu hỏi hay gặp</h2>
          <p className="mt-6 max-w-xs text-lg leading-relaxed">Ba thắc mắc năm nào cũng có người hỏi, trả lời gọn trong một hơi.</p>
        </div>
        <div className="border-t-2 border-muc">
          {faqs.map(({ q, a }, i) => (
            <details key={q} name="hoi-dap" open={i === 0} className="group border-b-2 border-muc">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl font-bold tracking-tight md:text-2xl [&::-webkit-details-marker]:hidden">
                {q}
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-muc text-xl transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-xl pb-6 text-lg leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  )
}
