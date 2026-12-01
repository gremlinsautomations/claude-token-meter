# token-meter: usage bars for Claude Code

**token-meter** shows two thin bars above the prompt box with how much of your Claude plan's usage limits you have used:

- **5h**: the rolling 5-hour session limit.
- **week**: the weekly limit.

Each bar shows the percentage used and turns from green to yellow (70%+) to red (90%+). Hover over the label to see when that limit resets.

The bars refresh when a session starts, as usage is reported during a turn, and when a turn ends. They work in the terminal and in the desktop app's Code tab.

## Install

**At the prompt of a terminal session:**

```
/plugin install token-meter --marketplace gremlinsautomations/claude-token-meter
```

Answer `y` to add the marketplace, then choose the user scope.

**From a shell:**

```bash
claude plugin marketplace add gremlinsautomations/claude-token-meter
```

```bash
claude plugin install token-meter@claude-token-meter --scope user
```

**In the desktop app**, where `/plugin` doesn't run: click **+** next to the prompt box, then **Plugins**. Choose **Add marketplace** with `gremlinsautomations/claude-token-meter`, then **Add plugin**.

Then open a new session. The bars appear above the prompt box.

## Uninstall

```bash
claude plugin uninstall token-meter@claude-token-meter
```

## Files

- `hooks/register.tsx`: the mod (reads the rate limits and draws the bars).
- `types/index.d.ts`: the values the mod keeps for the session.

## License

MIT
