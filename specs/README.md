# Formal specs (TLA+)

Two small [TLA+](https://lamport.azurewebsites.net/tla/tla.html) models of the parts of the game where bugs hide in *orderings* - things unit tests can't enumerate. The TLC model checker explores every reachable state.

| Spec | Models | Properties checked |
|---|---|---|
| [`MurraysGame.tla`](MurraysGame.tla) | The turn / bowl state machine: `reducer` in [`src/engine.js`](../src/engine.js) from `START_GAME` on - claim, correct, undo, skip, the clock, pausing, round changes, host overrides, rematches (play again / new game), every possible shuffle. | **CardConservation** - every word is in exactly one of deck / discard / hand. **ScoreMatchesCards** - the scoreboard equals the cards actually won. **GiverHasCard** - nobody is on the clock with no card. **UndoSound** - undo only reaches cards scored this turn. **PauseSound** - a paused turn is frozen in place (same giver, same card, nothing scored). **GiverOnTeam**, **ClockSound**, **TypeOK**. Liveness **GameEnds** - with fair play the game always reaches the final scoreboard. |
| [`Seats.tla`](Seats.tla) | Seats and reconnects: `createHostHub` - phones redialling on fresh channels, close notices arriving late, lobby pruning, the host page reloading. | **FlagMatchesChannel** - a player's `connected` flag always agrees with the hub's channel table. **NewestChannelWins** - a stale close can't knock a reconnected phone offline. **NoDeadChannelKept**, **ConnectedHaveSeats**. |

`MCGame.tla` + `MCGame.cfg` (safety, all house rules on) and `MCGameLive.cfg` (liveness, classic rules) are the model-checking harness: three words, three groups (one empty), three players.

## What these do not cover

The specs model orderings in the turn engine and the seat table - nothing else. Not modelled: the lobby (adding and removing words, editing groups, house rules), what each phone is allowed to see, the awards and stats, the guest's own reconnect logic, and the whole UI. Those are covered by the unit tests in `test/` (word privacy, lobby rules, awards) and by browser playthroughs, not by TLC.

## Run

```bash
npm run spec     # needs Java 11+; fetches tla2tools.jar on first run
```

CI runs the same script on every push (`specs` job in `.github/workflows/ci.yml`).

## Bugs these specs found

Both were in the game before the specs existed, and both now have regression tests.

1. **"Force next turn" lost a word** (`CardConservation`). The host override dropped the card in the giver's hand: it was in neither the deck nor the discard, so that word silently left the game - and if it was the last one in the bowl, the round could never finish. TLC's 5-step trace: start, claim, correct, force-next. Fixed: the next giver inherits the card.
2. **Ghost players after a host reload** (`FlagMatchesChannel`). A reload restored the saved `connected: true` flags, but every channel was gone. A phone that never came back stayed "connected" forever - never pruned from the lobby and counted as present. Fixed: a restored game marks every remote seat offline until its phone says hello again.

## Keeping them honest

Each action in a spec names the reducer case or hub handler it mirrors. If you change one of those, change the action too and re-run. `test/engine.test.js` also checks the same invariants on random play ("no card is ever lost"), so the code and the model can't drift far apart unnoticed.
