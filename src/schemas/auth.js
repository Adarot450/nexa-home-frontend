import { z } from 'zod'

// Login form. Mirrors the backend's LoginRequest (@NotBlank @Email email, @NotBlank password).
export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { error: 'Enter your email.' })
    .pipe(z.email({ error: 'Enter a valid email address.' })),
  password: z.string().min(1, { error: 'Enter your password.' }),
})

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
})

// POST /auth/login and /auth/register → { token, user }
export const authResponseSchema = z.object({
  token: z.string().min(1),
  user: userSchema,
})

// GET /auth/me → { user, households }
export const meResponseSchema = z.object({
  user: userSchema,
  households: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      myRole: z.enum(['OWNER', 'MEMBER', 'GUEST']),
      memberCount: z.number().int(),
    }),
  ),
})

// ?redirectTo= after login: only same-origin app paths ("/devices?x=1"), never
// "//evil.com" or "/\evil.com", which browsers treat as another origin.
export const redirectPathSchema = z
  .string()
  .startsWith('/')
  .refine((path) => !path.startsWith('//') && !path.startsWith('/\\'))
