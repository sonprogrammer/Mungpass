'use client'

import { useUserStore } from "@/entities/user/model"
import { useGetMyPetUsage, useRealTimeMyPetUsage } from "@/features/qr/model"
import { LiveUsageWidget } from "@/widgets/dog/ui"
import { usePathname } from "next/navigation"



export function GlobalLiveUsage() {
    const pathname = usePathname()
    const userId = useUserStore(state => state.profile?.id)
    useRealTimeMyPetUsage(userId)
    const { data: activeDogs =[]} = useGetMyPetUsage({statuses: ['staying']})
    
    if(pathname === '/my-pets' || !activeDogs.length) return null

    const checkingDogCount = activeDogs.length -1

    return(
        <div className="relative h-full w-full flex justify-end">
            <LiveUsageWidget activeDogs={activeDogs} dogCount={checkingDogCount}/>
        </div>
    )

}