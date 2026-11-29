# DeepSeek peak pricing

A Paseo plugin: a pill above the composer that shows whether DeepSeek bills peak or off-peak rates right now, for the model the agent runs.

![Composer pill at peak](assets/chip-peak.png)

DeepSeek doubles its API prices on weekdays 01:00–04:00 and 06:00–10:00 UTC, and charges half at every other hour, at weekends and on Chinese public holidays. The pill carries a red dot and `peak ×2 · 38 min` while rates are doubled, a green dot and `off-peak ½` while they are halved. Tapping it opens the current window, its end in UTC, and the per-million-token prices of that model.

## Install

Requires Paseo 0.18 or later.

```bash
paseo plugin install git:https://github.com/openso-de/paseo-deepseek-peak.git@v0.1.3
```

Once the plugin is listed in the registry, `paseo plugin add openso-de/paseo-deepseek-peak` works as well.

## Settings

Settings → Plugins → DeepSeek peak pricing:

- **Only while DeepSeek bills double** (default): the pill appears at peak only, so an absent pill means cheap.
- **Always, red or green**: also shows the off-peak state and the next peak start.
- **Off**: no pill.

## How it works

The pill reads the clock and the model and provider id of the agent. It reads no files, opens no network connection and uses no key. Paseo plugins cannot hold back a send, so the pill reports prices and does not gate anything. Draft and New workspace composers, which have no agent yet, show the same state as a chip beside the composer controls.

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
