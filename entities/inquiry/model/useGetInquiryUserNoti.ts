
import { getInquiryUserNoti } from "@/entities/inquiry/api";
import { useQuery } from "@tanstack/react-query";

export function useGetInquiryUserNoti(userId: string) {
    return useQuery({
        queryKey: ['inquiry-user-noti', userId],
        queryFn: async() => {
           const res = await getInquiryUserNoti(userId)
           if(!res.success) throw new Error(res.message)
            return res.data
        },
        enabled: !!userId,
        // * 서버에서 미리 받은 값을 화면이 뜨자마자 다시 조회하지 않게 함
        staleTime: 1000 * 10
    })
}