// #am-thuc: mâm Tết ba miền. Ảnh Pexels, crop 4:5; id ảnh = `am-thuc-${id}` trong public/gallery và am-thuc-images.json
// (scripts/gallery-images.mjs <dir> am-thuc). Không trùng ảnh ở các section khác.
export const AM_THUC = [
  {
    id: 'bac',
    name: 'Miền Bắc',
    tab: 'Bắc',
    city: 'Hà Nội',
    lead: 'Mâm Tết miền Bắc chuộng sự đủ đầy, chỉn chu.',
    photo: {
      src: 'bac.jpg',
      crop: { aspect: '4/5', focusX: 0.42 },
      alt: 'Đĩa giò lụa cắt lát với nước mắm ớt',
      author: 'Hải Nguyễn',
      url: 'https://www.pexels.com/photo/plate-of-ch-la-on-a-wooden-table-9834372/',
    },
    dishes: [
      { icon: 'chung', name: 'Bánh chưng', note: 'Vuông vức lá dong, gói từ chiều Hai Tám, luộc thâu đêm.' },
      { icon: 'gio', name: 'Giò lụa', note: 'Giã tay cho dai, gói lá chuối, cắt lát hoa thị bày đĩa.' },
      { icon: 'hanh', name: 'Dưa hành', note: 'Củ hành muối chua giòn, ăn kèm bánh chưng cho đỡ ngấy.' },
      { icon: 'canh', name: 'Canh măng', note: 'Măng khô ninh móng giò, nồi canh không thể thiếu ngày giỗ Tết.' },
    ],
  },
  {
    id: 'trung',
    name: 'Miền Trung',
    tab: 'Trung',
    city: 'Huế',
    lead: 'Miền Trung đậm vị, món để được lâu cho cả tuần Tết.',
    photo: {
      src: 'trung.jpg',
      crop: { aspect: '4/5', focusY: 0.55 },
      alt: 'Thả bánh tét vào nồi trên bếp củi',
      author: 'Vietnam Tri Duong Photographer',
      url: 'https://www.pexels.com/photo/hand-holding-bundle-of-item-over-pot-on-burning-bonfire-20214512/',
    },
    dishes: [
      { icon: 'tet', name: 'Bánh tét', note: 'Đòn bánh tròn dài, cắt khoanh bằng sợi lạt cho đẹp mặt.' },
      { icon: 'gio', name: 'Tré', note: 'Thịt heo, bì, thính gói lá ổi, chua nhẹ mà thơm nồng.' },
      { icon: 'hu', name: 'Dưa món', note: 'Đu đủ, cà rốt, củ kiệu phơi se rồi ngâm nước mắm đường.' },
      { icon: 'hu', name: 'Thịt ngâm nước mắm', note: 'Thịt ba chỉ luộc ngâm mắm, để cả tuần vẫn ngon.' },
    ],
  },
  {
    id: 'nam',
    name: 'Miền Nam',
    tab: 'Nam',
    city: 'TP.HCM',
    lead: 'Canh khổ qua mong cái khổ qua đi.',
    photo: {
      src: 'nam.jpg',
      crop: { aspect: '4/5' },
      alt: 'Thịt kho hột vịt ngày Tết ở Bến Tre',
      author: 'Nguyen Truong Khang',
      url: 'https://www.pexels.com/photo/traditional-vietnamese-tet-meal-in-b-n-tre-36126349/',
    },
    dishes: [
      { icon: 'tet', name: 'Bánh tét', note: 'Nhân đậu xanh mỡ hay chuối, gói lá chuối buộc dây lác.' },
      { icon: 'kho', name: 'Thịt kho hột vịt', note: 'Kho nước dừa tới khi thịt mềm, trứng thấm màu cánh gián.' },
      { icon: 'canh', name: 'Canh khổ qua', note: 'Khổ qua dồn thịt, ăn để năm mới bớt khổ.' },
      { icon: 'hanh', name: 'Củ kiệu tôm khô', note: 'Kiệu chua ngọt giòn sần sật, nhắm cùng tôm khô đỏ au.' },
    ],
  },
]

export const imageId = (r) => `am-thuc-${r.id}`
