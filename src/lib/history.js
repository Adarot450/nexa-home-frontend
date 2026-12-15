import { sentenceCase, formatTime } from './dashboard.js'
import { formatChangedAt } from './devices.js'

// Pure helpers for Command history (`/history`). No React, no requests.

export const RANGES = [
  { value: 'TODAY', label: 'Today', days: 1 },
  { value: 'WEEK', label: '7 days', days: 7 },
  { value: 'MONTH', label: '30 days', days: 30 },
]

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

// Commands run since the start of the range's first day ("Today" = since local midnight).
export function commandsInRange(commands, range, now) {
  const days = RANGES.find((option) => option.value === range).days
  const from = startOfDay(now)
  from.setDate(from.getDate() - (days - 1))
  return commands.filter((command) => new Date(command.at) >= from)
}

// "{brightness=40, setpoint=22.0}" (a Java map) → "brightness 40, setpoint 22".
function settingsText(settings) {
  return settings
    .split(', ')
    .map((entry) => entry.replace('=', ' ').replace(/\.0$/, ''))
    .join(', ')
}

// The backend sends only a description, so the command's kind is read from its wording
// (see the backend's DeviceCommand.describe() implementations). Anything else is a scene.
export function describeCommand(description) {
  if (/^good night$/i.test(description)) return { title: 'Good Night', icon: 'moon', inverted: true }
  const policy = description.match(/^(\w+) policy$/)
  if (policy) return { title: `Energy policy → ${sentenceCase(policy[1].toLowerCase())}`, icon: 'zap' }
  const settings = description.match(/^apply settings \{(.*)\} to (.+)$/)
  if (settings) return { title: `${settings[2]} → ${settingsText(settings[1])}`, icon: 'climate' }
  if (/^turn (on|off) /i.test(description)) return { title: sentenceCase(description), icon: 'power' }
  return { title: `Scene “${description}”`, icon: 'play' }
}

// "21:40:12" today, else "Yesterday 00:58" / "Sun 13 Dec, 11:20".
export function formatCommandTime(iso, now) {
  return startOfDay(new Date(iso)).getTime() === startOfDay(now).getTime()
    ? formatTime(iso)
    : formatChangedAt(iso, now)
}
