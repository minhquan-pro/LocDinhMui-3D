const pexels = (author, handle, slug) => ({
  author,
  authorUrl: `https://www.pexels.com/@${handle}/`,
  pexelsUrl: `https://www.pexels.com/photo/${slug}/`,
})

// id ảnh = `phong-tuc-${id}` trong public/gallery và customs-images.json (scripts/gallery-images.mjs <dir> customs)
export const CUSTOMS = [
  {
    id: 'li-xi',
    title: 'Lì xì',
    body: 'Tiền mừng tuổi đầu năm, bỏ trong bao đỏ kèm một lời chúc.',
    tip: 'Tiền mới, số chẵn là đẹp, nhưng câu chúc đi kèm mới là thứ được nhớ.',
    photo: {
      ...pexels('Fenn', 'fenn', 'child-receiving-lucky-money-during-lunar-new-year-35848064'),
      alt: 'Cậu bé vui mừng nhận bao lì xì đầu năm',
      src: '35848064.jpg',
      crop: { aspect: '4/5', focusX: 0.55 },
    },
  },
  {
    id: 'chuc-tet',
    title: 'Chúc Tết',
    body: 'Sáng mùng 1 chúc ông bà cha mẹ trước, rồi mới tới họ hàng, bạn bè.',
    tip: 'Thủ sẵn 3 câu chúc khác nhau, đỡ phải "an khang thịnh vượng" cả ngày.',
    photo: {
      ...pexels('Huỳnh Như Mavi', 'mavihnt', 'vietnamese-family-celebrates-tet-with-red-envelopes-36840772'),
      alt: 'Bà mặc áo dài mừng tuổi các cháu bên cây mai',
      src: '36840772.jpg',
      crop: { aspect: '1/1', focusX: 0.5 },
    },
  },
  {
    id: 'xong-dat',
    title: 'Xông đất',
    body: 'Người đầu tiên bước vào nhà sau giao thừa, mở hàng cho cả năm.',
    tip: 'Chọn người vui tính, không cần hợp tuổi tuyệt đối.',
    photo: {
      ...pexels('Frank van Dijk', 'frank-van-dijk-121009207', 'young-vietnamese-girls-in-traditional-dresses-37324354'),
      alt: 'Hai bé gái áo dài đỏ đứng ở khung cửa',
      src: '37324354.jpg',
      crop: { aspect: '1/1', focusX: 0.48 },
    },
  },
  {
    id: 'mam-ngu-qua',
    title: 'Mâm ngũ quả',
    body: 'Năm loại quả bày trên bàn thờ, mong một năm đủ đầy.',
    tip: 'Miền Nam hay bày mãng cầu, dừa, đu đủ, xoài: cầu vừa đủ xài.',
    // Pexels/Unsplash không có mâm ngũ quả Việt Nam; ảnh này public domain trên Wikimedia Commons.
    photo: {
      author: 'Phương Huy',
      authorUrl: 'https://vi.wikipedia.org/wiki/User:Ph%C6%B0%C6%A1ng_Huy',
      commonsUrl: 'https://commons.wikimedia.org/wiki/File:M%C3%A2m_ng%C5%A9_qu%E1%BA%A3_c%C3%BAng_giao_th%E1%BB%ABa_T%E1%BA%BFt_%C4%90inh_D%E1%BA%ADu_2017_t%E1%BA%A1i_%C4%90%C3%B4ng_H%C3%A0.jpg',
      alt: 'Mâm ngũ quả cúng giao thừa nhìn từ trên xuống: đu đủ, mãng cầu, dừa, xoài, táo và quýt trên khay đỏ',
      src: 'commons-1.jpg',
      crop: { aspect: '1/1', focusX: 0.5 },
    },
  },
  {
    id: 'banh-chung',
    title: 'Gói bánh chưng',
    body: 'Chuyện xưa kể Lang Liêu dâng vua Hùng chiếc bánh vuông tượng trưng cho đất, gói lòng biết ơn trời đất tổ tiên.',
    legend:
      'Vua Hùng thứ sáu muốn truyền ngôi, bảo các con dâng lễ vật ngon nhất. Lang Liêu nghèo, được thần báo mộng lấy gạo nếp làm bánh vuông tượng đất, bánh tròn tượng trời. Vua nếm, khen đó là lễ vật ý nghĩa nhất và truyền ngôi cho chàng.',
    tip: 'Cắt bánh bằng lạt mới chuẩn vị.',
    photo: {
      ...pexels('Son Tung Tran', 'son-tung-tran-17375059', 'boxes-in-pot-6732411'),
      alt: 'Nồi bánh chưng buộc lạt tre nhìn từ trên xuống',
      src: '6732411.jpg',
      crop: { aspect: '4/3' },
    },
  },
]
