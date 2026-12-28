import { QueryClient, type UseQueryOptions } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'

// * 훅이 useQuery에 넘기는 옵션을 그대로 꺼내서 실제 캐시 동작을 확인함
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...await importOriginal<typeof import('@tanstack/react-query')>(),
    useQuery: (options: unknown) => options
}))
vi.mock('@/features/owner/my-store/api', () => ({
    getSchedule: vi.fn(async (shopId: string) => ({ success: true, data: [{ shop_id: shopId }] }))
}))

import { useGetSchedule } from './useGetSchedule'

// eslint-disable-next-line react-hooks/rules-of-hooks -- useQuery를 mock해서 React 없이 호출함
const optionsOf = (shopId: string) => useGetSchedule(shopId) as unknown as UseQueryOptions & { staleTime: number }

describe('useGetSchedule', () => {
    it('다른 매장을 열면 이전 매장의 영업시간을 재사용하지 않는다', async () => {
        const queryClient = new QueryClient()

        await queryClient.fetchQuery(optionsOf('shop-a'))
        const result = await queryClient.fetchQuery(optionsOf('shop-b'))

        expect(result).toEqual([{ shop_id: 'shop-b' }])
    })
})
