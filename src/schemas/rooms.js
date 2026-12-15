import { z } from 'zod'

// Rooms & groups forms. The backend's NameRequest / GroupRequest only require a non-blank
// name (@NotBlank); 60 characters is our own cap, the same as device names, so names fit the tree.
const name = (what) =>
  z
    .string()
    .trim()
    .min(1, { error: `Name the ${what}.` })
    .max(60, { error: 'Use 60 characters or fewer.' })

export const floorFormSchema = z.object({ name: name('floor') })

export const roomFormSchema = z.object({ name: name('room') })

// Mirrors GroupRequest(@NotBlank name, @NotNull deviceIds, parentGroupId). '' = top level.
export const groupFormSchema = z.object({
  name: name('group'),
  parentGroupId: z.string(),
  deviceIds: z.array(z.string()),
})
