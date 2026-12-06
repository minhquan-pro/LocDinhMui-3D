// Ảnh xưa: autochrome Léon Busy, Hà Nội 2/1915, musée Albert-Kahn (Commons, CC0) — giữ nguyên màu, không tô/làm nét lại.
// Ảnh nay: Pexels. Cả hai crop 4:5; focusX/focusY đặt sao cho chủ thể hai ảnh trùng vị trí trong khung.
// id ảnh = `xua-nay-${id}-xua|nay` trong public/gallery và xua-nay-images.json (scripts/gallery-images.mjs <dir> xua-nay)
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`
const pexels = (slug) => `https://www.pexels.com/photo/${slug}/`

export const XUA_NAY = [
  {
    id: '01',
    title: 'ÔNG ĐỒ',
    caption: 'Câu đối đỏ, nét mực tàu — hơn 100 năm vẫn còn đó.',
    xua: {
      src: 'xua-1.jpg',
      crop: { aspect: '4/5', focusX: 0.35 },
      alt: 'Ảnh màu năm 1915: ông đồ ngồi xổm bên vỉa hè viết câu đối trên giấy đỏ, sau lưng treo nhiều câu đối chữ Hán, cạnh hai người ngồi dưới chiếc ô đen.',
      url: commons('Un_artisan_calligraphiant_des_"_sentences_parallèles_"_en_vente_à_l\'époque_de_la_fête_du_Têt_-_A5540.jpg'),
    },
    nay: {
      src: 'nay-1.jpg',
      crop: { aspect: '4/5', focusY: 0 },
      alt: 'Ông đồ ngày nay đội khăn xếp, mặc áo gấm đen dệt chữ thọ vàng, cúi đầu viết thư pháp trước những tấm chữ Hán.',
      author: 'GY',
      url: pexels('traditional-vietnamese-calligraphy-artist-in-hanoi-36123671'),
    },
  },
  {
    id: '02',
    title: 'HÀNG TẾT',
    caption: 'Xưa bán pháo, nay bán đèn lồng, câu đối và dây treo may mắn.',
    xua: {
      src: 'xua-2.jpg',
      crop: { aspect: '4/5', focusX: 0.56 },
      alt: 'Ảnh màu năm 1915: cậu bé bán pháo đứng trước sạp hàng xếp đầy những bánh pháo đỏ, tay cầm một bánh pháo.',
      url: commons("Chinois_vendant_des_pétards_à_l'époque_de_la_fête_du_Têt,_dans_le_quartier_sino-annamite_-_A5538.jpg"),
    },
    nay: {
      src: 'nay-2.jpg',
      crop: { aspect: '4/5', focusY: 1 },
      alt: 'Người bán hàng đội nón lá ngồi giữa sạp hàng Tết treo đèn lồng, dây treo may mắn, chữ Tết, chữ Lộc đỏ vàng và những túi quả trang trí.',
      author: 'David Lund',
      url: pexels('vietnamese-market-stall-with-red-decorations-36207902'),
    },
  },
  {
    id: '03',
    title: 'BÀN THỜ NGÀY TẾT',
    caption: 'Nén hương, mâm cỗ, lòng nhớ tổ tiên vẫn vẹn nguyên.',
    xua: {
      src: 'xua-3.jpg',
      crop: { aspect: '4/5', focusX: 0.25 },
      alt: 'Ảnh màu năm 1915: sân một nhà khá giả, bên trái là bàn thờ tổ tiên phủ vải thêu đỏ, hai bên đặt chậu sứ men lam trồng hoa và cây cảnh ngày Tết.',
      url: commons("La_cour_d'une_maison_aisée,_avec_sur_la_gauche,_l'autel_des_ancêtres,_au_moment_de_la_fête_du_Têt_-_A5563.jpg"),
    },
    nay: {
      src: 'nay-3.jpg',
      crop: { aspect: '4/5', focusX: 0.46 },
      alt: 'Bàn thờ ngày Tết hôm nay: bánh chưng, đĩa xôi gấc, bát hương sứ men lam, cành đào và chậu lan hồ điệp tím.',
      author: 'Lylah To',
      url: pexels('traditional-vietnamese-new-year-celebration-scene-30526344'),
    },
  },
]

export const imageId = (pair, era) => `xua-nay-${pair.id}-${era}`
