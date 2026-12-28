
import { useUserStore } from "@/entities/user/model";
import { ownerHasStore } from "@/features/owner/api";
import { useQuery } from "@tanstack/react-query";

export function useGetOwnerHasStoreStatus() {
    const profile = useUserStore(state => state.profile)
    const ownerId = profile?.id
    return useQuery({
        queryKey: ['ownerStore-status', ownerId],
        queryFn: () => ownerHasStore(ownerId!),
        enabled: !!ownerId,
        // * 서버에서 미리 받은 값을 화면이 뜨자마자 다시 조회하지 않게 함
        staleTime: 1000 * 10
    })
}