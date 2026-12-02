import { useEffect } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { PlatformIcon, platforms } from './icons'

export function CardBloom() {
  const reduced = useReducedMotion()
  const pointerX = useSpring(0, { stiffness: 50, damping: 18 })
  const pointerY = useSpring(0, { stiffness: 50, damping: 18 })
  const time = useMotionValue(0)
  const x = useTransform(pointerX, (value) => value * 16)
  const y = useTransform(pointerY, (value) => value * 10)
  const rotate = useTransform(time, (seconds) => seconds * 10)
  const rotateX = useTransform(() => 34 + Math.sin(time.get() * .9) * 6 - pointerY.get() * 6)
  const rotateY = useTransform(pointerX, (value) => -22 + value * 8)

  useAnimationFrame((ms) => { if (!reduced) time.set(ms / 1000) })
  useEffect(() => {
    if (reduced) return
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointerX.set(event.clientX / innerWidth * 2 - 1)
      pointerY.set(event.clientY / innerHeight * 2 - 1)
    }
    const reset = () => { pointerX.set(0); pointerY.set(0) }
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [reduced, pointerX, pointerY])

  return <div className="bloom" role="group" aria-label="Plataformas y diseño web">
    <motion.div className="bloom-center" style={{ x: reduced ? 0 : x, y: reduced ? 0 : y }}>
      <motion.div className="bloom-orbit" style={{ rotate: reduced ? 0 : rotate }}>
        {platforms.map((icon, index) => {
          const angle = -90 + index * (360 / platforms.length)
          const radians = angle * Math.PI / 180
          return <div className="bloom-position" key={icon.name} style={{
            transform: `translate(${Math.cos(radians) * 18.6}cqmin, ${Math.sin(radians) * 18.6}cqmin) rotate(${angle + 25}deg)`
          }}>
            <motion.div className="bloom-entry" initial={reduced ? false : { opacity: 0, scale: .6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.3, delay: .35 + index * .12, ease: [.22, 1, .36, 1] }}>
              <motion.div className="bloom-icon" style={{ rotateX: reduced ? 34 : rotateX, rotateY: reduced ? -22 : rotateY }}>
                {Array.from({ length: 12 }, (_, layer) => <PlatformIcon key={layer} index={index} depth={-2.4 + layer * .2} front={false} />)}
                <PlatformIcon index={index} />
              </motion.div>
            </motion.div>
          </div>
        })}
      </motion.div>
    </motion.div>
  </div>
}
