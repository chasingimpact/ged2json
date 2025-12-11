"use client"

import * as React from "react"
import { useInView } from "react-intersection-observer"

interface StatsCounterProps {
  target: number
  suffix?: string
  prefix?: string
}

export function StatsCounter({ target, suffix = "", prefix = "" }: StatsCounterProps) {
  const [count, setCount] = React.useState(0)
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  React.useEffect(() => {
    if (!inView) return

    const duration = 2000
    const steps = 60
    const increment = target / steps
    const stepDuration = duration / steps

    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(current))
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [inView, target])

  return (
    <span ref={ref} className="font-bold">
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  )
}

