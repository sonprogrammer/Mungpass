
import { getCurrentUsageLogs } from "@/entities/check-in/api";
import { useGetShopInfo, useOwnerStoreStatus } from "@/entities/owner/model";
import { useQuery } from "@tanstack/react-query";
import { subMonths } from "date-fns";


export function useGetFinishedUsageLogs() {
    // * 현재 승인된매장인지 확인
    const isVerified = useOwnerStoreStatus(state => state.isVerified)

    const { data: shopInfo } = useGetShopInfo()
    const shopId = shopInfo?.id
    return useQuery({
        queryKey: ['currentLogs', shopId, 'finish'],
        // * 기록이 쌓일수록 느려져서 최근 한 달만 가져옴
        queryFn: () => getCurrentUsageLogs(shopId as string, ['completed', 'cancelled'], subMonths(new Date(), 1).toISOString()),
        enabled: !!shopId && isVerified,
        select: (res) => {
            if(!res.success) throw new Error(res.message)
                return res.data
        }
    })
}