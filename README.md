# DeepSeek peak pricing

A Paseo plugin: a chip in the composer that shows whether DeepSeek bills peak or off-peak rates right now, for the model the agent runs.

![Composer chip at peak](assets/chip-peak.png)

DeepSeek doubles its API prices on weekdays 01:00–04:00 and 06:00–10:00 UTC, and charges half at every other hour, at weekends and on Chinese public holidays. The chip is red (`peak ×2 · 38 min`) while rates are doubled and green (`off-peak ½`) while they are halved. Tapping it opens the current window, its end in UTC, and the per-million-token prices of that model.

## Install

Requires Paseo 0.18 or later.

```bash
paseo plugin install git:https://github.com/openso-de/paseo-deepseek-peak.git@v0.1.3
```

Once the plugin is listed in the registry, `paseo plugin add openso-de/paseo-deepseek-peak` works as well.

## Settings

Settings → Plugins → DeepSeek peak pricing:

- **Only while DeepSeek bills double** (default): the chip appears at peak only, so an absent chip means cheap.
- **Always, red or green**: also shows the off-peak state and the next peak start.
- **Off**: no chip.

## How it works

The chip reads the clock and the model and provider id of the composer. It reads no files, opens no network connection and uses no key. Paseo plugins cannot hold back a send, so the chip reports prices and does not gate anything.

Peak windows and Chinese public holidays live in `shared/pricing.ts`. A change to DeepSeek's windows needs a plugin update, and the 2028 holidays are missing until the State Council publishes them (usually around November 2027).

## Development

`git.openso.de/openso/paseo-deepseek-peak` is the source of truth; GitHub is a push mirror that follows `main` and the `v*` tags on every push.

```bash
npm install
npm run typecheck
paseo plugin install /absolute/path/to/this/repo   # first time only
paseo plugin reload paseo-deepseek-peak            # after every change
```

Release: bump `version` in `package.json`, commit, tag `vX.Y.Z`, push the branch and the tag. A registry update needs a new submission with the new tag.

## License

MIT
