import { useGetShopInfo } from "@/entities/owner/model";
import { StoreNoticeCard } from "@/features/owner/my-store/notices/ui";
import { BottomSheet } from "@/shared/ui/place";
import { useState } from "react";


export function NoticeBottomSheet({ open, onClose }: { open: boolean, onClose: () => void }) {
    const {data:shopInfo} = useGetShopInfo()
    const shopId = shopInfo?.id
    // * 처음 열 때부터 공지를 조회함. 닫히는 애니메이션 중에 내용이 사라지지 않게 한 번 열면 유지함
    const [opened, setOpened] = useState(open)
    if (open && !opened) setOpened(true)
    
    return(
        <BottomSheet isOpen={open} onClose={onClose}>
            {opened && <StoreNoticeCard shopId={shopId}/>}
        </BottomSheet>
    )
}