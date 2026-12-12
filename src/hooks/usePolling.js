import { useEffect, useRef } from 'react'

export default function usePolling(request, interval) {
  const requestRef = useRef(request)

  useEffect(() => {
    requestRef.current = request
  }, [request])

  useEffect(() => {
    let inFlight = null

    const run = () => {
      if (inFlight) return
      const current = requestRef.current()
      inFlight = current
      Promise.resolve(current).finally(() => {
        if (inFlight === current) inFlight = null
      })
    }

    run()
    const timer = setInterval(run, interval)

    return () => {
      clearInterval(timer)
      inFlight?.abort?.()
    }
  }, [interval])
}
