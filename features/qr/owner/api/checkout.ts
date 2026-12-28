'use server'

import { CurrentUsageLog } from '@/entities/check-in/model';
import { supabaseServer } from '@/shared/api/supabase/server';
import { ApiRes } from '@/shared/model';
import { addMinutes, differenceInMinutes, isAfter, parseISO } from "date-fns";

interface CheckoutRes {
    data: CurrentUsageLog
    extraCharge: number;
    overTimeMins: number
}


export const checkout = async (usageId: string): Promise<ApiRes<CheckoutRes>> => {
    const supabase = await supabaseServer()
    const now = new Date()


    //* 해당 이용id에 대한 이용 내역 가져오기 
    const { data: usage, error } = await supabase.from('usage_logs')
        .select(`*,
                                            dog: dogs(*),
                                            product: store_products(*)
                                            `)
        .eq('id', usageId)
        .single()

    if (error) {
        console.error('이용 내역 가져오기 api error from checkout file', error)
        return { success: false, message:'체크아웃 이용내역을 가져오지 못했습니다.'}
    }


    const { product } = usage

    const expectedEnd = parseISO(usage.expected_ended_at)

    // * 유예시간 
    const gracePeriodMins = product.grace_period_mins ?? 0
    const graceEnd = addMinutes(expectedEnd, gracePeriodMins)

    let extraCharge = 0
    let overTimeMins = 0

    // * 추가요금
    if (isAfter(now, graceEnd)) {
        overTimeMins = differenceInMinutes(now, expectedEnd)
        // const diffMins = differenceInMinutes(now, expectedEnd)

        const unitMins = product.overtime_unit_mins ?? 0
        const unitPrice = product.overtime_unit_price ?? 0

        const chargeMins = Math.max(0, overTimeMins - gracePeriodMins)

        if (unitMins > 0) {
            const extraUnits = Math.ceil(chargeMins / unitMins)
            extraCharge = extraUnits * unitPrice
        }

    }

    const totalPrice = (product.price || 0) + extraCharge

    // * 체크아웃. 다른 기기에서 먼저 퇴실 처리했으면 금액을 덮어쓰지 않도록 이용 중인 기록만 수정함
    const { data: updateDate, error: updateError } = await supabase.from('usage_logs')
        .update({
            ended_at: now.toISOString(),
            status: 'completed',
            extra_charge: extraCharge,
            total_price: totalPrice
        })
        .eq('id', usageId)
        .eq('status', 'staying')
        .select()
        .maybeSingle()
    if (updateError) {
        console.error('체크 아웃 상태 변경 api error from checkout file', updateError)
        return { success: false, message: '체크 아웃요청 실패. 다시 시도 해주세요'}
    }
    if (!updateDate) {
        return { success: false, message: '이미 퇴실 처리된 이용 기록입니다.'}
    }


    return {
        success: true,
        data: {
            data: updateDate,
            extraCharge,
            overTimeMins: isAfter(now, expectedEnd) ? differenceInMinutes(now, expectedEnd) : 0
        }
    }
}