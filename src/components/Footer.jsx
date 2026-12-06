import { scrollToY } from "../lib/scroll.js";

// TODO: thay bằng link Threads thật. Thêm credit nhạc nền (tên bài, tác giả, nguồn, giấy phép của public/music/nhac-tet.mp3) khi có.
const FACEBOOK_URL = "https://www.facebook.com/quan.minh.127393";

export default function Footer() {
  return (
    <footer className="relative z-20 px-4 pb-10 text-(--page-ink) md:px-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 border-t border-current/25 pt-8 text-sm leading-relaxed md:flex-row md:items-end md:justify-between">
        <div className="opacity-85">
          <p>
            Ảnh: các tác giả trên Pexels và Wikimedia Commons (ghi tên dưới từng
            mục)
          </p>
          <p className="mt-2">
            Lộc Đinh Mùi là dự án cá nhân, thương hiệu hư cấu.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border-2 border-current px-5 font-bold"
          >
            Facebook
          </a>
          <button
            type="button"
            onClick={() => {
              scrollToY(0);
              document
                .querySelector('header a[href="#hero"]')
                ?.focus({ preventScroll: true });
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-(--page-ink) px-5 font-bold text-(--page-bg)"
          >
            Lên đầu trang <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
