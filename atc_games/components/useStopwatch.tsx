'use client'

import { useRef, useState } from 'react'

export default function useStopwatch() {
  const [isRunning, setIsRunning] = useState(false)

  const startTimeRef = useRef<number | null>(null)
  const pausedElapsedRef = useRef(0)

  const start = () => {
    if (isRunning) return

    startTimeRef.current = performance.now() - pausedElapsedRef.current
    setIsRunning(true)
  }

  const pause = () => {
    if (!isRunning || startTimeRef.current === null) {
      return pausedElapsedRef.current
    }

    const elapsed =
      performance.now() - startTimeRef.current

    pausedElapsedRef.current = elapsed

    setIsRunning(false)

    return elapsed
  }

  const stop = () => {
    let elapsed = pausedElapsedRef.current

    if (isRunning && startTimeRef.current !== null) {
      elapsed =
        performance.now() - startTimeRef.current
    }

    startTimeRef.current = null
    pausedElapsedRef.current = 0

    setIsRunning(false)

    return elapsed
  }

  const restart = () => {
    const elapsed = stop()

    startTimeRef.current = performance.now()
    pausedElapsedRef.current = 0

    setIsRunning(true)

    return elapsed
  }

  const getTime = () => {
    if (isRunning && startTimeRef.current !== null) {
      return performance.now() - startTimeRef.current
    }

    return pausedElapsedRef.current
  }

  return {
    isRunning,
    start,
    pause,
    stop,
    restart,
    getTime
  }
}