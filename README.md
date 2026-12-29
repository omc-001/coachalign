# CoachAlign

**Ask 2 people. Sit together.** CoachAlign helps Indian Railways families and groups make a practical plan to sit in one bay, with a ready Plan B when a passenger declines a swap. It runs entirely in your browser; trip details are not sent to a server.

## Why single-sided requests

Many seat swap tools ask two strangers to trade with each other. That doubles the coordination: both people must agree, and one refusal can break the chain. CoachAlign asks each passenger for one direct exchange with a member of your group. Each ask has a clear comfort comparison, and a refusal immediately removes that berth and recalculates the plan.

## How the solver works

The app models Sleeper and 3AC coaches as bays of eight berths. For each bay, it considers every available set large enough for the travelling group, keeps enough lower berths for passengers who need them, and finds the lowest-cost one-to-one pairing between family berths they can offer and the berths they need. Plans rank by number of requests, request difficulty, side berths, and berth numbers. A confirmed exchange locks the plan to that bay; refused target berths are excluded on the next run.

The planner and parser are in `src/lib`. The interface is in `src/ui/App.tsx` and `src/style.css`.

## Run locally

```sh
npm install
npm run dev
```

Run unit tests and create a production build:

```sh
npm test
npm run build
```

## Built with

Built with AiChargeLabs Kepler.

React 18, TypeScript, Vite, Tailwind CSS, lucide-react, and Vitest. There is no backend, account, database, or external API.
