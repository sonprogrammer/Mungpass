import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const db = vi.hoisted(() => ({ row: {} as Record<string, unknown> }))

// * 이용 기록 한 줄만 있는 가짜 DB. eq 조건이 모두 맞을 때만 조회하거나 수정함
vi.mock('@/shared/api/supabase/server', () => ({
    supabaseServer: vi.fn(async () => ({
        from: () => {
            const filters: [string, unknown][] = []
            let patch: Record<string, unknown> | null = null
            const run = async () => {
                if (!filters.every(([key, value]) => db.row[key] === value)) return null
                if (patch) Object.assign(db.row, patch)
                return { ...db.row }
            }
            const query = {
                select: () => query,
                update: (values: Record<string, unknown>) => { patch = values; return query },
                eq: (key: string, value: unknown) => { filters.push([key, value]); return query },
                single: async () => {
                    const data = await run()
                    return { data, error: data ? null : { code: 'PGRST116' } }
                },
                maybeSingle: async () => ({ data: await run(), error: null })
            }
            return query
        }
    }))
}))

import { checkout } from './checkout'

describe('checkout', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime('2026-12-29T03:00:00.000Z')
        db.row = {
            id: 'log-1',
            status: 'staying',
            expected_ended_at: '2026-12-29T03:30:00.000Z',
            ended_at: null,
            total_price: null,
            product: { price: 10000, grace_period_mins: 10, overtime_unit_mins: 10, overtime_unit_price: 1000 }
        }
    })
    afterEach(() => {
        vi.useRealTimers()
    })

    it('이용 중인 기록은 퇴실 처리하고 금액을 저장한다', async () => {
        const res = await checkout('log-1')

        expect(res.success).toBe(true)
        expect(db.row).toMatchObject({ status: 'completed', total_price: 10000, ended_at: '2026-12-29T03:00:00.000Z' })
    })

    it('이미 퇴실한 기록을 다시 처리해도 종료 시간과 금액이 바뀌지 않는다', async () => {
        await checkout('log-1')
        vi.setSystemTime('2026-12-29T04:30:00.000Z')
        const res = await checkout('log-1')

        expect(res).toEqual({ success: false, message: '이미 퇴실 처리된 이용 기록입니다.' })
        expect(db.row).toMatchObject({ total_price: 10000, ended_at: '2026-12-29T03:00:00.000Z' })
    })

    it('두 기기에서 동시에 퇴실 처리하면 한 번만 성공한다', async () => {
        const results = await Promise.all([checkout('log-1'), checkout('log-1')])

        expect(results.filter(res => res.success)).toHaveLength(1)
    })
})
