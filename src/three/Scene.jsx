import { useRef } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import Envelope from './Envelope.jsx'
import { useScrollTimeline } from './useScrollTimeline.js'
import Petals from './Petals.jsx'
import CandyTray from './CandyTray.jsx'
import BlossomBranch from './BlossomBranch.jsx'
import Lanterns from './Lantern.jsx'
import Coins from './Coins.jsx'
import Couplets from './Couplets.jsx'
import Goat from './Goat.jsx'
import PeekEnvelopes from './PeekEnvelopes.jsx'
import GalleryBanh from './GalleryBanh.jsx'
import CustomsBanh from './CustomsBanh.jsx'
import BanhChung from './BanhChung.jsx'
import Carp from './Carp.jsx'
import QueTube from './QueTube.jsx'
import { useAnchor } from './useAnchor.js'
import { getTrayPose } from './poses.js'

function Tray({ mobile }) {
  const anchor = useAnchor('dem-nguoc-tray')
  const { rotation, scale } = getTrayPose(mobile)
  return (
    <group ref={anchor}>
      <CandyTray rotation={rotation} scale={scale}>
        {mobile ? (
          <BanhChung position={[0.6, 0.21, 1.6]} rotation-y={-0.5} scale={0.6} />
        ) : (
          <>
            <BanhChung position={[-1.6, 0.21, 0.1]} rotation-y={0.4} scale={0.62} />
            <BanhChung position={[1.6, 0.21, 0.1]} rotation-y={-0.5} scale={0.62} />
          </>
        )}
      </CandyTray>
    </group>
  )
}

export default function Scene({ reducedMotion, mobile }) {
  const envelopeRef = useRef()
  useScrollTimeline(envelopeRef)
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-3, 4, 5]} intensity={2.2} />
      <directionalLight position={[4, 2, -4]} intensity={3} color="#ffd9a0" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} position={[0, 4, 3]} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[1.2, 8, 1]} />
        <Lightformer form="rect" intensity={2} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[1.2, 8, 1]} />
        <Lightformer form="ring" color="#ffd27a" intensity={3} position={[3, 2, 4]} scale={2} />
        <Lightformer form="rect" color="#fff1d6" intensity={2.2} position={[0, 0.5, 7]} scale={[7, 4, 1]} target={[0, 0, 0]} />
      </Environment>
      <Envelope ref={envelopeRef} reducedMotion={reducedMotion} />
      <Tray mobile={mobile} />
      {!mobile && <PeekEnvelopes />}
      <BlossomBranch kind="dao" anchor="hero-blossom" scale={mobile ? 0.55 : 1} reducedMotion={reducedMotion} />
      {!mobile && <Coins anchor="hero-coins" reducedMotion={reducedMotion} />}
      {!mobile && <Lanterns anchor="hero-lanterns" reducedMotion={reducedMotion} />}
      {!mobile && <Couplets reducedMotion={reducedMotion} />}
      <GalleryBanh mobile={mobile} reducedMotion={reducedMotion} />
      <GalleryBanh anchor="gallery-banh-intro" size={0.45} mobile={mobile} reducedMotion={reducedMotion} />
      <CustomsBanh mobile={mobile} reducedMotion={reducedMotion} />
      <Carp reducedMotion={reducedMotion} />
      <QueTube reducedMotion={reducedMotion} />
      <Goat anchor="goat" reducedMotion={reducedMotion} mobile={mobile} />
      {!reducedMotion && <Petals count={mobile ? 40 : 120} />}
    </>
  )
}
