
import { getTodayConfirmedSales } from "@/entities/check-in/api";
import { useQuery } from "@tanstack/react-query";

export function useGetTodayConfirmedSales(shopId: string) {
    return useQuery({
        queryKey: ['today-confirmed-sales', shopId],
        queryFn: async() => {
           const res = await getTodayConfirmedSales(shopId)
           if(!res.success) throw new Error(res.message)
            return res.data
        },
        enabled: !!shopId,
        // * 서버에서 미리 받은 값을 화면이 뜨자마자 다시 조회하지 않게 함
        staleTime: 1000 * 10,
        refetchInterval: false, 
        refetchOnWindowFocus: false,
    })
}