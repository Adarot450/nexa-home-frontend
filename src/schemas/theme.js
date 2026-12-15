import { z } from 'zod'

// Colour theme saved in localStorage ("nexa.theme").
export const themeSchema = z.enum(['light', 'dark'])
