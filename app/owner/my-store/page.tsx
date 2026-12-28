import { getTodayConfirmedSales } from "@/entities/check-in/api";
import { getExpectSales, getMonthlySalesData } from "@/entities/owner/api";
import { getRegisData } from "@/entities/owner/my-shop/api";
import { getOwnerStore } from "@/features/owner/lib/server/getOwnerStore";
import { getSchedule, getTodayTempStatus, getVacation } from "@/features/owner/my-store/api";
import { ApiRes } from "@/shared/model";
import { MyStorePageWidget } from "@/widgets/owner/my-store/ui";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

// * 각 훅의 queryFn처럼 실패하면 throw함. 실패한 조회는 넘기지 않아서 브라우저가 다시 조회함
const unwrap = async <T,>(request: Promise<ApiRes<T>>) => {
    const res = await request
    if (!res.success) throw new Error(res.message)
    return res.data
}

export default async function MyStorePage() {
    const { ownerId, shopId } = await getOwnerStore()
    const queryClient = new QueryClient()

    // * 대시보드(app/owner/page.tsx)와 같은 방식. queryKey와 반환값은 각 훅과 같아야 함
    await Promise.all([
        queryClient.prefetchQuery({ queryKey: ['regisData', ownerId], queryFn: () => unwrap(getRegisData(ownerId)) }),
        ...(shopId ? [
            queryClient.prefetchQuery({ queryKey: ['schedules', shopId], queryFn: () => unwrap(getSchedule(shopId)) }),
            queryClient.prefetchQuery({ queryKey: ['vacations', shopId], queryFn: () => unwrap(getVacation(shopId)) }),
            queryClient.prefetchQuery({ queryKey: ['todayTemp', shopId], queryFn: () => unwrap(getTodayTempStatus(shopId)) }),
            queryClient.prefetchQuery({ queryKey: ['expectedSales', shopId], queryFn: () => getExpectSales(shopId) }),
            queryClient.prefetchQuery({ queryKey: ['monthlySalesData', shopId], queryFn: () => unwrap(getMonthlySalesData(shopId)) }),
            queryClient.prefetchQuery({ queryKey: ['today-confirmed-sales', shopId], queryFn: () => unwrap(getTodayConfirmedSales(shopId)) }),
        ] : [])
    ])

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <MyStorePageWidget />
        </HydrationBoundary>
    )
}
