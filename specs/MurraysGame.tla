--------------------------- MODULE MurraysGame ---------------------------
(***************************************************************************)
(* The turn / bowl state machine of Murray's Game - a model of `reducer`   *)
(* in src/engine.js from START_GAME onwards.                               *)
(*                                                                         *)
(* Each action below mirrors one reducer case (named in its comment). The  *)
(* shuffle is modelled as "any order", so TLC explores every deal, every   *)
(* interleaving of taps, timeouts and host overrides - far more than the   *)
(* unit tests can enumerate.                                               *)
(*                                                                         *)
(* Checked: no card is ever lost or duplicated, the scoreboard always      *)
(* equals the cards actually won, a clue-giver on the clock always has a   *)
(* card, UNDO can only take back what this turn scored, and (liveness)     *)
(* the game can always be played through to the end.                       *)
(***************************************************************************)
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS
  Cards,      \* the wordlist (a set of distinct words)
  Players,    \* everyone in the room
  TeamOf,     \* [Players -> 0..NumTeams], 0 = not in a group
  NumTeams,
  Host,       \* the player whose phone runs the game
  Rounds,     \* options.rounds   (3 or 5 in the app)
  TurnTicks,  \* options.turnSeconds, in abstract ticks
  Skips,      \* options.skips    - house rule: SKIP is allowed
  OnePhone,   \* options.onePhone - host's phone gives for every team
  Undos       \* model switch: explore UNDO (off for the liveness check)

VARIABLES
  phase,      \* "lobby" | "ready" | "play" | "transition" | "endgame"
  deck,       \* cards still to come this round, in order
  discard,    \* cards won this round, in order
  hand,       \* activeCard - the card the giver is looking at, or None
  round,      \* currentRound
  up,         \* activeTeamIdx (1-based here)
  giver,      \* activePlayerId, or None
  running,    \* the clock is ticking
  ticks,      \* timeLeft
  score,      \* [1..NumTeams -> Nat], total over rounds
  turnWords,  \* cards won in the turn in progress (for the recap)
  undoable,   \* how many of those UNDO may still take back
  paused      \* the host stopped the clock mid-turn

vars == <<phase, deck, discard, hand, round, up, giver, running, ticks,
          score, turnWords, undoable, paused>>

None == "none"
Teams == 1..NumTeams
Range(s) == {s[i] : i \in 1..Len(s)}
Front(s) == SubSeq(s, 1, Len(s) - 1)
Last(s) == s[Len(s)]
\* every order a shuffle of the set S can produce
Shuffles(S) == {s \in [1..Cardinality(S) -> S] : \A i, j \in 1..Cardinality(S) : s[i] = s[j] => i = j}
Min(S) == CHOOSE x \in S : \A y \in S : x <= y

RECURSIVE SumOver(_, _)
SumOver(f, S) == IF S = {} THEN 0 ELSE LET x == CHOOSE y \in S : TRUE IN f[x] + SumOver(f, S \ {x})

\* canPlay(): a team can take a turn if it has players, or always in one-phone mode
CanPlay(t) == OnePhone \/ \E p \in Players : TeamOf[p] = t
After(t, k) == ((t - 1 + k) % NumTeams) + 1
\* the next team that can play, or 0 when no team can
NextUp == LET ks == {k \in 1..NumTeams : CanPlay(After(up, k))}
          IN IF ks = {} THEN 0 ELSE After(up, Min(ks))
FirstUp == LET ts == {t \in Teams : CanPlay(t)} IN IF ts = {} THEN 1 ELSE Min(ts)

Init ==
  /\ phase = "lobby" /\ deck = <<>> /\ discard = <<>> /\ hand = None
  /\ round = 1 /\ up = 1 /\ giver = None /\ running = FALSE /\ ticks = 0
  /\ score = [t \in Teams |-> 0] /\ turnWords = <<>> /\ undoable = 0 /\ paused = FALSE

\* START_GAME
Start ==
  /\ phase = "lobby"
  /\ deck' \in Shuffles(Cards)
  /\ phase' = "ready" /\ discard' = <<>> /\ hand' = None /\ round' = 1
  /\ up' = FirstUp /\ giver' = None /\ running' = FALSE /\ ticks' = TurnTicks
  /\ score' = [t \in Teams |-> 0] /\ turnWords' = <<>> /\ undoable' = 0 /\ paused' = FALSE

\* advanceTurn(s, keepCard)
AdvanceTurn(keepCard) ==
  IF NextUp = 0
  THEN /\ phase' = "endgame" /\ running' = FALSE /\ paused' = FALSE
       /\ UNCHANGED <<deck, discard, hand, round, up, giver, ticks, score, turnWords, undoable>>
  ELSE /\ up' = NextUp /\ giver' = None /\ phase' = "ready" /\ running' = FALSE /\ ticks' = 0
       /\ hand' = IF keepCard THEN hand ELSE None
       /\ turnWords' = <<>> /\ undoable' = 0 /\ paused' = FALSE
       /\ UNCHANGED <<deck, discard, round, score>>

\* CLAIM_AND_BEGIN
Claim(p) ==
  /\ phase = "ready" /\ giver = None
  /\ TeamOf[p] = up \/ (OnePhone /\ p = Host)
  /\ IF hand = None /\ deck # <<>>
     THEN hand' = Head(deck) /\ deck' = Tail(deck)
     ELSE UNCHANGED <<hand, deck>>
  /\ giver' = p /\ phase' = "play" /\ running' = TRUE /\ ticks' = TurnTicks
  /\ turnWords' = <<>> /\ undoable' = 0
  /\ UNCHANGED <<discard, round, up, score, paused>>

\* CORRECT (including resolveDeckEmpty)
Correct ==
  /\ phase = "play" /\ running /\ hand # None
  /\ score' = [score EXCEPT ![up] = @ + 1]
  /\ turnWords' = Append(turnWords, hand)
  /\ IF deck # <<>>
     THEN /\ hand' = Head(deck) /\ deck' = Tail(deck)
          /\ discard' = Append(discard, hand)
          /\ undoable' = undoable + 1
          /\ UNCHANGED <<phase, round, running>>
     ELSE IF round >= Rounds
     THEN /\ phase' = "endgame" /\ running' = FALSE /\ hand' = None
          /\ discard' = Append(discard, hand) /\ undoable' = 0
          /\ UNCHANGED <<deck, round>>
     ELSE /\ deck' \in Shuffles(Range(discard) \cup {hand})
          /\ discard' = <<>> /\ hand' = None /\ round' = round + 1
          /\ phase' = "transition" /\ running' = FALSE /\ undoable' = 0
  /\ UNCHANGED <<up, giver, ticks, paused>>

\* UNDO
Undo ==
  /\ Undos
  /\ phase = "play" /\ running /\ undoable > 0 /\ discard # <<>>
  /\ score' = [score EXCEPT ![up] = IF @ > 0 THEN @ - 1 ELSE 0]
  /\ hand' = Last(discard)
  /\ deck' = IF hand # None THEN <<hand>> \o deck ELSE deck
  /\ discard' = Front(discard) /\ turnWords' = Front(turnWords)
  /\ undoable' = undoable - 1
  /\ UNCHANGED <<phase, round, up, giver, running, ticks, paused>>

\* SKIP
Skip ==
  /\ Skips
  /\ phase = "play" /\ running /\ hand # None /\ deck # <<>>
  /\ hand' = Head(deck) /\ deck' = Append(Tail(deck), hand)
  /\ undoable' = 0
  /\ UNCHANGED <<phase, discard, round, up, giver, running, ticks, score, turnWords, paused>>

\* TICK - the last tick hands the turn on, keeping the card for the next giver
Tick ==
  /\ running
  /\ IF ticks > 1
     THEN ticks' = ticks - 1 /\ UNCHANGED <<phase, deck, discard, hand, round, up, giver, running, score, turnWords, undoable, paused>>
     ELSE AdvanceTurn(TRUE)

\* RESUME (the giver carries on into the next round)
Resume ==
  /\ phase = "transition"
  /\ IF deck # <<>> THEN hand' = Head(deck) /\ deck' = Tail(deck) ELSE UNCHANGED <<hand, deck>>
  /\ phase' = "play" /\ running' = TRUE
  /\ UNCHANGED <<discard, round, up, giver, ticks, score, turnWords, undoable, paused>>

\* FORCE_NEXT (host override) - the card in hand stays in play
ForceNext ==
  /\ phase \in {"ready", "play", "transition"}
  /\ AdvanceTurn(TRUE)

\* END_GAME (host override)
EndGame ==
  /\ phase \in {"ready", "play", "transition"}
  /\ phase' = "endgame" /\ running' = FALSE /\ paused' = FALSE
  /\ UNCHANGED <<deck, discard, hand, round, up, giver, ticks, score, turnWords, undoable>>

\* PAUSE / UNPAUSE (host override): the clock stops, and with it all scoring
Pause ==
  /\ phase = "play" /\ running
  /\ running' = FALSE /\ paused' = TRUE
  /\ UNCHANGED <<phase, deck, discard, hand, round, up, giver, ticks, score, turnWords, undoable>>
Unpause ==
  /\ phase = "play" /\ paused
  /\ running' = TRUE /\ paused' = FALSE
  /\ UNCHANGED <<phase, deck, discard, hand, round, up, giver, ticks, score, turnWords, undoable>>

\* PLAY_AGAIN (host, from the final scoreboard): same words, everything else fresh
PlayAgain ==
  /\ phase = "endgame"
  /\ deck' \in Shuffles(Cards)
  /\ phase' = "ready" /\ discard' = <<>> /\ hand' = None /\ round' = 1
  /\ up' = FirstUp /\ giver' = None /\ running' = FALSE /\ ticks' = TurnTicks
  /\ score' = [t \in Teams |-> 0] /\ turnWords' = <<>> /\ undoable' = 0 /\ paused' = FALSE

\* NEW_GAME (host, from the final scoreboard): back to the lobby for new words
NewGame ==
  /\ phase = "endgame"
  /\ phase' = "lobby" /\ deck' = <<>> /\ discard' = <<>> /\ hand' = None
  /\ round' = 1 /\ up' = FirstUp /\ giver' = None /\ running' = FALSE /\ ticks' = TurnTicks
  /\ score' = [t \in Teams |-> 0] /\ turnWords' = <<>> /\ undoable' = 0 /\ paused' = FALSE

Done == phase = "endgame" /\ UNCHANGED vars

Next == Start \/ (\E p \in Players : Claim(p)) \/ Correct \/ Undo \/ Skip
        \/ Tick \/ Resume \/ ForceNext \/ EndGame \/ Pause \/ Unpause
        \/ PlayAgain \/ NewGame \/ Done

\* Fairness for the liveness check: people do tap, and the clock does run.
Fairness == /\ WF_vars(Start) /\ WF_vars(\E p \in Players : Claim(p))
            /\ WF_vars(Tick) /\ WF_vars(Resume) /\ WF_vars(Unpause) /\ SF_vars(Correct)
Spec == Init /\ [][Next]_vars /\ Fairness

-----------------------------------------------------------------------------
Held == IF hand = None THEN {} ELSE {hand}

TypeOK ==
  /\ phase \in {"lobby", "ready", "play", "transition", "endgame"}
  /\ hand \in Cards \cup {None} /\ giver \in Players \cup {None}
  /\ round \in 1..Rounds /\ up \in Teams /\ ticks \in 0..TurnTicks
  /\ running \in BOOLEAN /\ paused \in BOOLEAN /\ undoable \in 0..Cardinality(Cards)

\* Every word is in exactly one place: the deck, the discard, or the giver's hand.
CardConservation ==
  phase # "lobby" =>
    /\ Range(deck) \cup Range(discard) \cup Held = Cards
    /\ Len(deck) + Len(discard) + Cardinality(Held) = Cardinality(Cards)

\* The scoreboard is exactly the cards won: full earlier rounds + this round's discard.
ScoreMatchesCards ==
  phase # "lobby" => SumOver(score, Teams) = (round - 1) * Cardinality(Cards) + Len(discard)

\* Nobody is ever on the clock with nothing to give clues for.
GiverHasCard == (phase = "play" /\ running) => hand # None

\* The clock only runs during play, and only with a giver.
ClockSound == running => (phase = "play" /\ giver # None)

\* A paused game is a turn frozen in place: still that giver, still that card,
\* and exactly one of "running" / "paused" holds during play.
PauseSound ==
  /\ paused => (phase = "play" /\ ~running /\ giver # None /\ hand # None)
  /\ phase = "play" => (running \/ paused)

\* UNDO can only reach cards this very turn put on the discard pile.
UndoSound ==
  /\ undoable <= Len(turnWords) /\ undoable <= Len(discard)
  /\ \A i \in 1..undoable : discard[Len(discard) - i + 1] = turnWords[Len(turnWords) - i + 1]

\* The giver is on the team whose turn it is (or holds the passed-around phone).
GiverOnTeam == giver # None => (TeamOf[giver] = up \/ (OnePhone /\ giver = Host))

\* Liveness: under Fairness, every game reaches the final scoreboard.
GameEnds == <>(phase = "endgame")
=============================================================================
