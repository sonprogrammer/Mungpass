import { getInquiryUserNoti } from "@/entities/inquiry/api";
import { getShopInfo } from "@/entities/owner/api";
import { OwnerStoreStatusGuard } from "@/features/auth/ui/owner";
import { getOwnerStore } from "@/features/owner/lib/server/getOwnerStore";
import { getProducts } from "@/features/owner/my-store/product/api";
import { AntdAppProvider } from "@/shared/ui";
import { OwnerHeader } from "@/widgets/header/ui";
import { OwnerNavbar } from "@/widgets/owner/ui";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";



export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  // * 사장님 권한 확인도 getOwnerStore 안에서 함
  const { ownerId, store, shopId } = await getOwnerStore()
  const queryClient = new QueryClient()

  // * 헤더, 네비게이션, 가드가 쓰는 데이터를 미리 조회함. queryKey와 반환값은 각 훅과 같아야 함
  queryClient.setQueryData(['ownerStore-status', ownerId], store)
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ['inquiry-user-noti', ownerId],
      queryFn: async () => {
        const res = await getInquiryUserNoti(ownerId)
        if (!res.success) throw new Error(res.message)
        return res.data
      }
    }),
    ...(shopId ? [
      queryClient.prefetchQuery({ queryKey: ['shopInfo', ownerId], queryFn: () => getShopInfo(ownerId) }),
      queryClient.prefetchQuery({
        queryKey: ['products', shopId],
        queryFn: async () => {
          const res = await getProducts(shopId)
          if (!res.success) throw new Error(res.message)
          return res.data
        }
      })
    ] : [])
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
    <AntdAppProvider>


      <div className="flex justify-center bg-slate-200 h-dvh">
        <div className="w-full max-w-120 bg-white h-full flex flex-col relative shadow-2xl overflow-hidden">
          <OwnerHeader />

          <main className={`flex-1 bg-stone-50 overflow-y-auto scrollbar-none`}>
            <div className='h-full'>
                {/* //* 1차가드 매장 심사상태별 라우팅 처리 */}
                <OwnerStoreStatusGuard>
                  {children}
                </OwnerStoreStatusGuard>
            </div>
          </main>

          <div className="bg-stone-50 w-full shrink-0">
            <OwnerNavbar />
          </div>

        </div>
      </div>
    </AntdAppProvider>
    </HydrationBoundary>
  )
}