# DeepSeek peak pricing

DeepSeek's API costs double on weekdays between 01:00–04:00 and 06:00–10:00 UTC, and half at every other hour, at weekends and on Chinese public holidays. This plugin puts that state in the composer, next to the model picker, for the model the agent actually runs.

The chip is red (`peak ×2 · 38 min`) while the rate is doubled, and green (`off-peak ½`) while it is halved. Tap it for the current window, its end in UTC, and the per-million-token prices of that model. Nothing is shown for agents that do not run a DeepSeek model, and nothing is sent anywhere: the plugin only reads the clock and the agent's model id.

## Settings

Settings → Plugins → DeepSeek peak pricing:

- **Only while DeepSeek bills double** (default): the chip appears at peak only, so an absent chip means cheap.
- **Always, red or green**: also shows the off-peak state and the next peak start.
- **Off**: no chip.

## Limits

Paseo plugins cannot hold back a send, so this plugin reports prices and does not confirm anything before a prompt goes out. The Pi extension `pi-deepseek-peak` does that gate inside Pi, where the request is actually made.

Hours and holidays are compiled in, from the DeepSeek pricing page and the State Council holiday notices for 2026 and 2027. DeepSeek has changed its windows before; a future change needs a plugin update, and 2028 holidays are missing until that notice is out (around November 2027). During unlisted holiday days the chip shows peak, which is wrong but harmless.
