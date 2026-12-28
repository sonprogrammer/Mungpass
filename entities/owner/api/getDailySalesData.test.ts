import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const db = vi.hoisted(() => ({ range: {} as Record<string, string>, rows: [] as unknown[] }))

vi.mock('@/shared/api/supabase/server', () => ({
    supabaseServer: vi.fn(async () => {
        const query = {
            from: () => query,
            select: () => query,
            eq: () => query,
            gte: (_: string, value: string) => { db.range.start = value; return query },
            lte: (_: string, value: string) => { db.range.end = value; return query },
            order: async () => ({ data: db.rows, error: null })
        }
        return query
    })
}))

// * vitest가 @ 경로를 찾지 못해서 실제 함수를 직접 연결함
vi.mock('@/shared/utils', () => import('../../../shared/utils/kstDate'))

import { getDailySalesData } from './getDailySalesData'

// * Vercel과 같은 환경
beforeEach(() => { vi.stubEnv('TZ', 'UTC') })
afterEach(() => { vi.unstubAllEnvs() })

it('오전 9시 전에 입실한 기록도 한국 날짜의 매출로 묶는다', async () => {
    db.rows = [
        { started_at: '2026-12-29T08:30:00+09:00', status: 'completed', total_price: 10000, product: { price: 10000 } },
        { started_at: '2026-12-29T15:00:00+09:00', status: 'completed', total_price: 20000, product: { price: 20000 } }
    ]

    const res = await getDailySalesData('shop-1', '2026-12')

    expect(res).toEqual({ success: true, data: [{ date: '2026-12-29', sales: 30000, visits: 2 }] })
    expect(new Date(db.range.start)).toEqual(new Date('2026-12-01T00:00:00+09:00'))
    expect(new Date(db.range.end)).toEqual(new Date('2026-12-31T23:59:59+09:00'))
})

it('초과 요금이 포함된 최종 금액으로 합산한다', async () => {
    db.rows = [
        { started_at: '2026-12-29T10:00:00+09:00', status: 'completed', total_price: 15000, product: { price: 10000 } },
        { started_at: '2026-12-29T15:00:00+09:00', status: 'staying', total_price: null, product: { price: 10000 } }
    ]

    const res = await getDailySalesData('shop-1', '2026-12')

    expect(res).toEqual({ success: true, data: [{ date: '2026-12-29', sales: 15000, visits: 1 }] })
})
