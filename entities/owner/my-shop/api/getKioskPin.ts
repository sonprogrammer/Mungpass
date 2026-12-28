'use server'

import { supabaseServer } from "@/shared/api/supabase/server";

export const getKioskPin = async(shopId: string) => {
    const supabase = await supabaseServer()
    
    const {data, error} = await supabase.from('shop_kiosk_pins').select('pin')
                                                .eq('shop_id', shopId)
                                                .single()
    if(error){
        console.error('kiosk pin번호 가져온는 api error', error)
        throw error
    }

    return data.pin
}