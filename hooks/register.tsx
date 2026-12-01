import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

const limits = atom({ plugin: 'token-meter', key: 'limits' } as const, [] as Limit[])

const toLimit = (l: { kind: string; percentUsed: number; resetsAt?: string }): Limit => ({
  kind: l.kind,
  percentUsed: l.percentUsed,
  resetsAt: l.resetsAt,
})

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const when = (iso?: string) => {
  if (iso === undefined) return 'reset time unknown'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'reset time unknown'
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `resets ${DAYS[d.getDay()]} ${hh}:${mm}`
}

const WIDTH = 24
const PARTIAL = ['', '▏', '▎', '▍', '▌', '▋', '▊', '▉']

// A solid bar: full blocks, one partial block for the remainder, then the track.
const solid = (percent: number) => {
  const cells = (Math.max(0, Math.min(100, percent)) / 100) * WIDTH
  const full = Math.floor(cells)
  const part = PARTIAL[Math.floor((cells - full) * 8)]
  return { filled: '█'.repeat(full) + part, track: '█'.repeat(WIDTH - full - (part === '' ? 0 : 1)) }
}

const colorFor = (percent: number) =>
  percent >= 90 ? 'red' : percent >= 70 ? 'yellow' : 'green'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    await update($, limits, () =>
      usage.rateLimits.map(toLimit),
    )

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, limits, () =>
      e.rateLimits.map(toLimit),
    )

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const usage = await $.session.usage()
    await update($, limits, () =>
      usage.rateLimits.map(toLimit),
    )

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const all = await read($, limits)
    const rows = [
      { label: '5h  ', limit: all.find(l => l.kind === 'five_hour') },
      { label: 'week', limit: all.find(l => l.kind === 'seven_day') },
    ]

    if (e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {rows.map(({ label, limit }, index) => {
          const percent = limit?.percentUsed ?? 0
          const { filled, track } = solid(percent)

          return (
            <Box key={label}>
              <Box
                position="absolute"
                left={0}
                top={rows.length - index}
                display="none"
                hover={{ display: 'flex', scope: `tip-${label.trim()}` }}
              >
                <Text bold>{`${label.trim()} ${when(limit?.resetsAt)}`}</Text>
              </Box>
              <Text dimColor hover={{ scope: `tip-${label.trim()}`, underline: true }}>{label}</Text>
              <Text> </Text>
              <Text color={colorFor(percent)}>{filled}</Text>
              <Text dimColor>{track}</Text>
              <Text> {limit === undefined ? '–' : `${percent.toFixed(1)}%`}</Text>
            </Box>
          )
        })}
        <Box height={1} />
      </Box>
    )
  })
}
