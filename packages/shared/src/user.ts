import { z } from 'zod';

export const roleSchema = z.enum(['customer', 'agent', 'admin']);
export type Role = z.infer<typeof roleSchema>;

export const currentUserSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().nullable(),
  role: roleSchema,
});
export type CurrentUser = z.infer<typeof currentUserSchema>;
