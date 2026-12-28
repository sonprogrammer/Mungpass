'use server'

import { supabaseServer } from "@/shared/api/supabase/server";

export const verifyKioskPin = async(shopId: string, pin: string) => {
    const supabase = await supabaseServer()
    
    const { data,error} = await supabase.from('shop_kiosk_pins').select('pin').eq('shop_id', shopId).single()

    if(error){
        console.error('핀번호 가져오기 실패 api', error)
        throw error
    }

    return data.pin === pin
}