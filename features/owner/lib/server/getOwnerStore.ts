import 'server-only'
import { cache } from 'react'
import { requireRole } from '@/features/auth/lib/server/requireRole'
import { ownerHasStore } from '@/features/owner/api'

// * layout과 page가 같은 요청에서 함께 쓰므로 cache로 한 번만 조회함
export const getOwnerStore = cache(async () => {
    const { user } = await requireRole('owner')
    const store = await ownerHasStore(user.id)

    return {
        ownerId: user.id,
        store,
        // * 승인된 매장만 shops에 있음
        shopId: store?.origin === 'shops' ? store.id as string : null
    }
})
