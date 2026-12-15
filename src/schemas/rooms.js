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

// Mirrors GroupRequest(@NotBlank name, @NotEmpty deviceIds). Its optional parentGroupId isn't typed
// in: the page adds it from the group the form was opened on.
const deviceIds = z.array(z.string()).min(1, { error: 'Pick at least one device.' })

export const groupFormSchema = z.object({ name: name('group'), deviceIds })

// Group options › Rename.
export const groupNameFormSchema = z.object({ name: name('group') })

// Group options › Add devices: the devices to add to an existing group.
export const groupDevicesFormSchema = z.object({ deviceIds })
