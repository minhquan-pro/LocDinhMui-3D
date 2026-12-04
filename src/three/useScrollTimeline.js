import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SECTION_IDS, getPose } from './poses.js'
import { envelopeState } from './envelopeState.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Vị trí/kích thước bao do Envelope tự bám theo [data-env-anchor]; timeline chỉ lo xoay và trạng thái.
function applyPose(group, pose) {
  group.rotation.set(...pose.rotation)
}

function tweenVars(pose) {
  const [rx, ry, rz] = pose.rotation
  return { rx, ry, rz, open: pose.open, sticker: pose.sticker, orbit: pose.orbit }
}

function scrubbed(group, sections, mobile) {
  const state = tweenVars(getPose(0, mobile))
  const sync = () => {
    group.rotation.set(state.rx, state.ry, state.rz)
    envelopeState.open = state.open
    envelopeState.sticker = state.sticker
    envelopeState.orbit = state.orbit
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

function faded(group, sections, mobile) {
  applyPose(group, getPose(0, mobile))
  let current = 0
  const goTo = (i) => {
    if (i === current) return
    current = i
    const pose = getPose(i, mobile)
    applyPose(group, pose)
    envelopeState.open = pose.open
    envelopeState.sticker = pose.sticker
    envelopeState.orbit = pose.orbit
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

export function useScrollTimeline(groupRef) {
  useGSAP(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id))
    const mm = gsap.matchMedia()
    mm.add(
      { all: 'all', mobile: '(max-width: 767px)', reduce: '(prefers-reduced-motion: reduce)' },
      ({ conditions }) => {
        const run = conditions.reduce ? faded : scrubbed
        run(groupRef.current, sections, conditions.mobile)
      },
    )
    return () => mm.revert()
  })
}
