import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SECTION_IDS, TRAY_HIDDEN_Y, getPose, getTrayPose } from './poses.js'
import { envelopeState } from './envelopeState.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function applyPose(group, pose) {
  group.position.set(...pose.position)
  group.rotation.set(...pose.rotation)
  group.scale.setScalar(pose.scale)
}

function tweenVars(pose) {
  const [x, y, z] = pose.position
  const [rx, ry, rz] = pose.rotation
  return { x, y, z, rx, ry, rz, s: pose.scale, open: pose.open, tray: pose.tray, sticker: pose.sticker, orbit: pose.orbit }
}

function placeTray(tray, mobile, amount) {
  const pose = getTrayPose(mobile)
  tray.position.set(pose.position[0], TRAY_HIDDEN_Y + (pose.position[1] - TRAY_HIDDEN_Y) * amount, pose.position[2])
  tray.rotation.set(...pose.rotation)
  tray.scale.setScalar(pose.scale)
  tray.visible = amount > 0.001
}

function scrubbed(group, tray, sections, mobile) {
  const state = tweenVars(getPose(0, mobile))
  const sync = () => {
    group.position.set(state.x, state.y, state.z)
    group.rotation.set(state.rx, state.ry, state.rz)
    group.scale.setScalar(state.s)
    envelopeState.open = state.open
    envelopeState.sticker = state.sticker
    envelopeState.orbit = state.orbit
    placeTray(tray, mobile, state.tray)
  }
  sync()
  const tl = gsap.timeline({
    defaults: { ease: 'power1.inOut' },
    onUpdate: sync,
    scrollTrigger: {
      trigger: sections[0],
      endTrigger: sections.at(-1),
      start: 'top top',
      end: 'top top',
      scrub: 1,
    },
  })
  for (let i = 1; i < sections.length; i++) {
    const duration = Math.max(1, sections[i].offsetTop - sections[i - 1].offsetTop)
    const hold = getPose(i - 1, mobile).hold ? duration * 0.85 : 0
    if (hold) tl.to({}, { duration: hold })
    tl.to(state, { ...tweenVars(getPose(i, mobile)), duration: duration - hold })
  }
}

function faded(group, tray, sections, mobile) {
  envelopeState.fade = 1
  applyPose(group, getPose(0, mobile))
  placeTray(tray, mobile, 0)
  let current = 0
  const goTo = (i) => {
    if (i === current) return
    current = i
    gsap
      .timeline()
      .to(envelopeState, { fade: 0, duration: 0.25, overwrite: true })
      .add(() => {
        applyPose(group, getPose(i, mobile))
        envelopeState.open = getPose(i, mobile).open
        envelopeState.sticker = getPose(i, mobile).sticker
        envelopeState.orbit = getPose(i, mobile).orbit
        placeTray(tray, mobile, getPose(i, mobile).tray)
      })
      .to(envelopeState, { fade: 1, duration: 0.25 })
  }
  sections.forEach((section, i) =>
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => self.isActive && goTo(i),
    }),
  )
}

export function useScrollTimeline(groupRef, trayRef) {
  useGSAP(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id))
    const mm = gsap.matchMedia()
    mm.add(
      { all: 'all', mobile: '(max-width: 767px)', reduce: '(prefers-reduced-motion: reduce)' },
      ({ conditions }) => {
        const run = conditions.reduce ? faded : scrubbed
        run(groupRef.current, trayRef.current, sections, conditions.mobile)
      },
    )
    return () => mm.revert()
  })
}
