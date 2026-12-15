// "Omar Khaled" → "OK", "Maadi Apartment" → "MA". Used by avatars and the household chip.
export function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
