'use server'

import { supabaseServer } from "@/shared/api/supabase/server";

export const updateKioskPin = async(shopId: string, newPin: string) => {
    const supabase = await supabaseServer()
    
    const {error} = await supabase.from('shop_kiosk_pins').update({pin: newPin}).eq('shop_id', shopId)

    if(error){
        console.error('키오스크 비밀번호 업데이트 실패 api', error)
        throw error
    }

    return true
}