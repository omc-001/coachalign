# CoachAlign

**Ask 2 people. Sit together.** CoachAlign helps Indian Railways groups plan voluntary berth swaps to sit in one bay. It runs in your browser; it does not look up PNRs or contact passengers.

Live app: [Add deployed URL]

## Use it in 3 steps
1. Choose a group preset or paste ticket berth details, then press **Align Seats**.
2. Review the coach strip and the ranked asks. Share the polite Show Card in English, Hinglish, or Hindi.
3. Mark swaps complete or record a refusal. CoachAlign recalculates a Plan B; Undo can restore the previous state.

Swaps are voluntary. There is no PNR lookup. CoachAlign currently supports Sleeper and 3AC layouts.

## Run locally

```sh
npm install
npm run dev
npm test
npm run build
```

## Built with

Built with AiChargeLabs Kepler.

React 18, TypeScript, Vite, Tailwind CSS, lucide-react, and Vitest. There is no backend, account, database, or external API.
