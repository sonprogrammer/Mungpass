import { supabaseClient } from "@/shared/api/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

// * 사장님이 퇴실 처리하거나 키오스크로 입실하면 고객 화면에도 바로 반영함
export function useRealTimeMyPetUsage(userId: string | undefined) {
    const queryClient = useQueryClient()

    useEffect(() => {
        if (!userId) return

        const supabase = supabaseClient()

        const channel = supabase.channel(`realtime-my-usage-${userId}`)
            .on('postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'usage_logs',
                    filter: `user_id=eq.${userId}`
                },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['myPet-checkIn', userId] })
                }
            ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [userId, queryClient])
}
