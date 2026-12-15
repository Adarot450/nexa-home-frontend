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

// Register form. Mirrors the backend's RegisterRequest
// (@NotBlank @Size(max=60) name, @NotBlank @Email email, @NotBlank @Size(min=6, max=100) password).
// confirmPassword is client-only: it must match password and is never sent.
export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: 'Enter your name.' })
      .max(60, { error: 'Use 60 characters or fewer.' }),
    email: z
      .string()
      .trim()
      .min(1, { error: 'Enter your email.' })
      .pipe(z.email({ error: 'Enter a valid email address.' })),
    password: z
      .string()
      .min(6, { error: 'Use at least 6 characters.' })
      .max(100, { error: 'Use 100 characters or fewer.' }),
    confirmPassword: z.string().min(1, { error: 'Confirm your password.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords don't match.",
    path: ['confirmPassword'],
    // Still compare when another field (e.g. email) fails, so all errors show at once.
    when: (payload) =>
      typeof payload.value?.password === 'string' &&
      typeof payload.value?.confirmPassword === 'string' &&
      payload.value.confirmPassword.length > 0,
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

export const householdIdSchema = z.string().min(1)

// GET /auth/me → { user, households }
export const meResponseSchema = z.object({
  user: userSchema,
  households: z.array(
    z.object({
      id: householdIdSchema,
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
