import { getCurrentUsageLogs, getTodayVisitCount } from "@/entities/check-in/api";
import { getAvgUsingTime, getExpectSales } from "@/entities/owner/api";
import { getOwnerStore } from "@/features/owner/lib/server/getOwnerStore";
import { OwnerMainPageWidget } from "@/widgets/owner/ui";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

export default async function OwnerMainPage() {
  const { shopId } = await getOwnerStore()
  const queryClient = new QueryClient()

  // * 브라우저에서 부르면 Server Action이 하나씩 순서대로 실행돼서 서버에서 한꺼번에 조회함. queryKey는 각 훅과 같아야 함
  if (shopId) {
    await Promise.all([
      queryClient.prefetchQuery({ queryKey: ['todayVisitCount', shopId], queryFn: () => getTodayVisitCount(shopId) }),
      queryClient.prefetchQuery({ queryKey: ['currentLogs', shopId, 'staying'], queryFn: () => getCurrentUsageLogs(shopId, ['staying']) }),
      queryClient.prefetchQuery({ queryKey: ['avgUsingTime', shopId], queryFn: () => getAvgUsingTime(shopId) }),
      queryClient.prefetchQuery({ queryKey: ['expectedSales', shopId], queryFn: () => getExpectSales(shopId) }),
    ])
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <OwnerMainPageWidget />
    </HydrationBoundary>
  );
}
