import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'Enter a valid email' })),
  password: z
    .string({ error: 'Password is required' })
    .min(1, { error: 'Password is required' }),
})
