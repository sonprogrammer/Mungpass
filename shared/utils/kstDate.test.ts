import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getKstTodayStart, toKstDate } from './kstDate'

describe('kstDate', () => {
    beforeEach(() => {
        // * Vercel과 같은 환경
        vi.stubEnv('TZ', 'UTC')
        vi.useFakeTimers()
    })
    afterEach(() => {
        vi.useRealTimers()
        vi.unstubAllEnvs()
    })

    it.each([
        ['오전 9시 전', '2026-12-29T08:30:00+09:00', '2026-12-29'],
        ['자정 직전', '2026-12-28T23:59:59+09:00', '2026-12-28'],
        ['자정', '2026-12-29T00:00:00+09:00', '2026-12-29'],
        ['새해 첫날 새벽', '2027-01-01T01:00:00+09:00', '2027-01-01']
    ])('%s에도 한국 날짜를 돌려준다', (_, now, expected) => {
        vi.setSystemTime(new Date(now))

        expect(toKstDate()).toBe(expected)
        expect(getKstTodayStart()).toEqual(new Date(`${expected}T00:00:00+09:00`))
    })
})
