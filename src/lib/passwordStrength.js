// Password strength for the Register meter. This is guidance only: the actual rule
// (6–100 characters, from the backend's RegisterRequest) is enforced by registerFormSchema.

export const PASSWORD_MIN_LENGTH = 6
const GOOD_LENGTH = 10
const STRONG_LENGTH = 14

function characterClasses(password) {
  return [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length
}

// Each hint says how the password rates now and, below Strong, what would raise it.
// → { score: 0–4 (filled segments), tone: 'fault' | 'energy' | 'online' | null, hint }
export function getPasswordStrength(password) {
  const { length } = password
  if (length === 0) {
    return { score: 0, tone: null, hint: `Use at least ${PASSWORD_MIN_LENGTH} characters` }
  }
  if (length < PASSWORD_MIN_LENGTH) {
    const left = PASSWORD_MIN_LENGTH - length
    return {
      score: 1,
      tone: 'fault',
      hint: `Too short · ${left} more character${left === 1 ? '' : 's'} needed`,
    }
  }
  if (length < GOOD_LENGTH) {
    return { score: 2, tone: 'energy', hint: `Fair · use ${GOOD_LENGTH} or more characters to make it good` }
  }
  const mixed = characterClasses(password) >= 3
  if (length >= STRONG_LENGTH && mixed) {
    return { score: 4, tone: 'online', hint: 'Strong password' }
  }
  return {
    score: 3,
    tone: 'online',
    hint:
      length < STRONG_LENGTH
        ? `Good · use ${STRONG_LENGTH}+ characters and mix in capitals, numbers or symbols to make it strong`
        : 'Good · mix in capitals, numbers or symbols to make it strong',
  }
}
