# DeepSeek peak pricing

DeepSeek doubles its API prices on weekdays from 01:00 to 04:00 and from 06:00 to 10:00 UTC, and charges half at every other hour, at weekends and on Chinese public holidays. This plugin shows that state in the composer of an agent: a pill above the input with a red dot and `peak ×2 · 38 min` while rates are doubled, a green dot and `off-peak ½` while they are halved. Agents that do not run a DeepSeek model show no pill. Draft and New workspace composers show the same state as a chip beside the composer controls.

The pill reads the clock and the model and provider id of the agent. Tapping it opens the current window, its end in UTC, and the USD prices per million tokens for that model. Windows and holidays are compiled in, from the DeepSeek price page and the State Council holiday notices.

## Setup

Requires Paseo 0.18.0 or later. There is nothing to configure: no account, token or external tool. The pill appears above the composer by itself once an agent runs a DeepSeek model.

Settings → Plugins → DeepSeek peak pricing:

- **Only while DeepSeek bills double** (default): the pill appears at peak only, so an absent pill means cheap.
- **Always, red or green**: also shows the off-peak state and the next peak start.
- **Off**: no pill.

## Data and limits

- The plugin reads only the clock, the model id of the agent and its own setting. It reads no files, opens no network connection, and uses no key.
- Paseo plugins cannot hold back a send, so the pill reports prices and does not confirm anything before a prompt goes out.
- Windows and holidays are compiled in. DeepSeek has changed its windows before, and a change needs a plugin update. The 2028 holidays are missing until the State Council notice appears, usually around November 2027; until then the pill follows the weekday window on those days, which can be wrong.
- The price table covers `deepseek-flash` and `deepseek-v4-pro`. Other DeepSeek model ids get the window and its end without the prices.
