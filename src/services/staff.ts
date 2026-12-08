import { supabase } from '../lib/supabase'

export type StaffRole = 'front_desk' | 'admin'

// Role of the signed-in staff user, or null if there is no staff row.
// Policy hc_staff_select_own lets a user read only their own row.
// This only decides what the screen shows. Real access limits belong in RLS.
export async function getMyRole(): Promise<StaffRole | null> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) return null
  const { data, error } = await supabase
    .from('hc_staff')
    .select('role')
    .eq('user_id', userData.user.id)
    .maybeSingle()
  if (error) {
    console.error('hc_staff role lookup failed', error.code)
    return null
  }
  return data?.role === 'admin' ? 'admin' : data ? 'front_desk' : null
}
