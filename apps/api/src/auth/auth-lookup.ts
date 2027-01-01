import type { Role } from '@deskly/shared';
import type { SupabaseClient } from '@supabase/supabase-js';

export interface Profile {
  id: string;
  fullName: string | null;
  role: Role;
  isActive: boolean;
}

/** What the auth middleware needs to know about a request's user. */
export interface AuthLookup {
  /** The user id the token belongs to, or null if the token is not valid. */
  userIdFromToken(token: string): Promise<string | null>;
  getProfile(userId: string): Promise<Profile | null>;
}

export function createSupabaseAuthLookup(supabase: SupabaseClient): AuthLookup {
  return {
    async userIdFromToken(token) {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data.user) return null;
      return data.user.id;
    },

    async getProfile(userId) {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_active')
        .eq('id', userId)
        .maybeSingle();
      if (error || !data) return null;
      return {
        id: data.id,
        fullName: data.full_name,
        role: data.role,
        isActive: data.is_active,
      };
    },
  };
}
