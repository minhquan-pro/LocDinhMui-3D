const TAU = Math.PI * 2

export const SECTION_IDS = ['hero', 'nam-dinh-mui', 'lich-tet', 'phong-tuc', 'khoanh-khac', 'tet-xua-nay', 'am-thuc', 'chon-mau', 'nhan-li-xi', 'dem-nguoc']

const base = { open: 0, tray: 0, sticker: 0, orbit: 0, scale: 1 }

const desktop = [
  {
    ...base,
    position: [1.25, 0.15, 0],
    rotation: [0.12, -0.45, 0.06],
    sticker: 1,
    scale: 1.5,
    mobile: { position: [0.375, 0.85, 0], scale: 0.69 },
  },
  { ...base, position: [1.2, 0.7, 0], rotation: [0.3 + TAU, 0.5, -0.35], scale: 0.8 },
  {
    ...base,
    position: [3.15, 2.05, -0.5],
    rotation: [0.2 + TAU, 0.1, -0.1],
    scale: 0.35,
    hold: true,
    mobile: { position: [1.4, 1.9, 0], scale: 0.25 },
  },
  {
    ...base,
    position: [-1.9, -1.15, 0],
    rotation: [0.1 + TAU, -0.4 + TAU, 0.1],
    open: 1,
    scale: 0.7,
    mobile: { position: [0.62, 1.48, 0], scale: 0.3 },
  },
  {
    ...base,
    position: [3.15, 2.05, -0.5],
    rotation: [TAU, TAU - 0.4, 0],
    scale: 0.35,
    hold: true,
    mobile: { position: [1.4, 1.9, 0], scale: 0.25 },
  },
  {
    ...base,
    position: [3.15, 2.05, -0.5],
    rotation: [TAU, TAU - 0.41, -0.08],
    scale: 0.35,
    hold: true,
    mobile: { position: [1.4, 1.9, 0], scale: 0.25 },
  },
  {
    ...base,
    position: [3.15, 2.05, -0.5],
    rotation: [TAU, TAU - 0.43, -0.12],
    scale: 0.35,
    hold: true,
    mobile: { position: [1.4, 1.9, 0], scale: 0.25 },
  },
  {
    ...base,
    position: [1.1, 0, 0.4],
    // Z gần 0: cú lật theo cuộn chỉ cộng thêm ≤ 6° nghiêng (flipPose)
    rotation: [TAU, TAU - 0.44, -0.05],
    sticker: 1,
    orbit: 1,
    scale: 1.24,
    // #chon-mau ghim 4 màn: giữ pose trong lúc rót màu, chỉ đổi ở cuối
    hold: true,
    // Mobile: bao nhỏ và cao lên để phần chữ của #chon-mau lọt trong một màn ghim
    mobile: { position: [0, 0.95, 0.4], scale: 0.55 },
  },
  {
    ...base,
    // #nhan-li-xi: bao chỉ hiện trong lớp phủ mở bao (vị trí theo [data-env-overlay]), gần như nhìn thẳng
    position: [0, 0, 0],
    rotation: [TAU, TAU - 0.12, -0.04],
    sticker: 1,
  },
  {
    ...base,
    position: [0, -0.8, 0],
    rotation: [TAU - 1.15, TAU, 0],
    tray: 1,
    scale: 0.75,
    mobile: { position: [0, -0.3, 0], scale: 0.5 },
  },
]

const mobileY = [0.85, 0.95, 1.9, 1.1, 1.48, 1.9, 1.9, 0.95, 0.95, -0.4]

export const CAMERA_Z = 6
export const FOV = 35

function halfHeight(z) {
  return Math.tan((FOV * Math.PI) / 360) * (CAMERA_Z - z)
}

export function stageCenter(index, mobile) {
  const [x, y, z] = getPose(index, mobile).position
  const h = 2 * halfHeight(z)
  return { left: (x / h) * 100, top: 50 - (y / h) * 100, unit: 100 / h }
}

// Vùng neo (đơn vị svh, tính từ đỉnh section) bao trọn bao ở pose này: tâm + kích thước.
export function stageBox(index, mobile) {
  const c = stageCenter(index, mobile)
  const s = getPose(index, mobile).scale * c.unit
  return { ...c, height: s * 2.1, width: s * 1.15 }
}

export function getPose(index, mobile) {
  const pose = desktop[index]
  if (!mobile) return pose
  if (pose.mobile) return { ...pose, ...pose.mobile }
  const [x, , z] = pose.position
  return { ...pose, position: [x * 0.3, mobileY[index], z], scale: pose.scale * 0.75 }
}

export function getTrayPose(mobile) {
  return mobile
    ? { position: [0, -0.75, 0], rotation: [0.4, 0, 0], scale: 0.55 }
    : { position: [0, -1.2, 0], rotation: [0.35, 0, 0], scale: 0.85 }
}
