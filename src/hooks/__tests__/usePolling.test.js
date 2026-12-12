import { renderHook } from '@testing-library/react'
import usePolling from '../usePolling'

describe('usePolling', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('calls the request immediately and then on every interval', async () => {
    const request = vi.fn(() => Promise.resolve())
    renderHook(() => usePolling(request, 1000))

    expect(request).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1000)
    expect(request).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1000)
    expect(request).toHaveBeenCalledTimes(3)
  })

  it('skips a tick while the previous request is still pending', async () => {
    const request = vi.fn(() => new Promise(() => {}))
    renderHook(() => usePolling(request, 1000))

    await vi.advanceTimersByTimeAsync(3000)
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('stops polling and aborts the pending request on unmount', async () => {
    const abort = vi.fn()
    const request = vi.fn(() => Object.assign(new Promise(() => {}), { abort }))
    const { unmount } = renderHook(() => usePolling(request, 1000))

    unmount()
    expect(abort).toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(5000)
    expect(request).toHaveBeenCalledTimes(1)
  })
})
