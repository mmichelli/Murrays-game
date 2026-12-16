------------------------------- MODULE Seats -------------------------------
(***************************************************************************)
(* Seats and reconnects - a model of `createHostHub` in src/engine.js.     *)
(*                                                                         *)
(* Phones drop their WebRTC link all the time. Each phone has a stable id, *)
(* dials a fresh channel when its old one dies, and says hello; the host   *)
(* keeps one live channel per seat and a `connected` flag on the player.   *)
(* The catch is ordering: the host hears that an OLD channel closed at an  *)
(* arbitrary later moment - possibly after the phone is already back on a  *)
(* new one - and the host itself can reload, losing every channel while    *)
(* the saved game (players included) survives.                             *)
(*                                                                         *)
(* Checked: the `connected` flag always agrees with the channel table, a   *)
(* phone that is back on a live channel is never knocked offline by a      *)
(* stale close, and the host never keeps talking to a channel it has       *)
(* already been told is dead.                                              *)
(***************************************************************************)
EXTENDS Naturals, FiniteSets

CONSTANTS Phones, MaxChannels   \* MaxChannels bounds how often phones redial

VARIABLES
  owner,      \* [channel -> phone] for every channel ever dialled
  alive,      \* channels that are still open
  unheard,    \* dead channels whose close the host hasn't processed yet
  stamped,    \* channels on which the host has processed a hello (ch._pid set)
  chan,       \* the hub's `channels` map: [Phones -> channel or 0]
  joined,     \* phones that have a player record in the game state
  connected   \* that record's `connected` flag

vars == <<owner, alive, unheard, stamped, chan, joined, connected>>
Channels == 1..MaxChannels
Dialled == DOMAIN owner
Newest(p) == LET mine == {c \in Dialled : owner[c] = p}
             IN IF mine = {} THEN 0 ELSE CHOOSE c \in mine : \A d \in mine : d <= c

Init ==
  /\ owner = [c \in {} |-> 0] /\ alive = {} /\ unheard = {} /\ stamped = {}
  /\ chan = [p \in Phones |-> 0] /\ joined = {} /\ connected = [p \in Phones |-> FALSE]

\* A phone (re)dials. The client tears its old connection down first, so it
\* never has two open at once - but the host may not have heard yet.
Dial(p) ==
  /\ Cardinality(Dialled) < MaxChannels
  /\ \A c \in Dialled : owner[c] = p => c \notin alive
  /\ LET c == Cardinality(Dialled) + 1 IN
       /\ owner' = [d \in Dialled \cup {c} |-> IF d = c THEN p ELSE owner[d]]
       /\ alive' = alive \cup {c}
  /\ UNCHANGED <<unheard, stamped, chan, joined, connected>>

\* handle(): { t: "hello", cid } - claim (or reclaim) the seat on this channel
Hello(c) ==
  /\ c \in alive /\ c \notin stamped
  /\ stamped' = stamped \cup {c}
  /\ chan' = [chan EXCEPT ![owner[c]] = c]
  /\ joined' = joined \cup {owner[c]}
  /\ connected' = [connected EXCEPT ![owner[c]] = TRUE]
  /\ UNCHANGED <<owner, alive, unheard>>

\* The link dies (signal loss, backgrounding, the phone redialling).
Die(c) ==
  /\ c \in alive
  /\ alive' = alive \ {c} /\ unheard' = unheard \cup {c}
  /\ UNCHANGED <<owner, stamped, chan, joined, connected>>

\* attach(): ch.onclose - arrives whenever; only the seat's live channel counts
HearClose(c) ==
  /\ c \in unheard
  /\ unheard' = unheard \ {c}
  /\ IF c \in stamped /\ chan[owner[c]] = c
     THEN /\ chan' = [chan EXCEPT ![owner[c]] = 0]
          /\ connected' = [connected EXCEPT ![owner[c]] = FALSE]
     ELSE UNCHANGED <<chan, connected>>
  /\ UNCHANGED <<owner, alive, stamped, joined>>

\* The lobby prunes a seat that has stayed offline (REMOVE_PLAYER).
Prune(p) ==
  /\ p \in joined /\ ~connected[p]
  /\ joined' = joined \ {p}
  /\ UNCHANGED <<owner, alive, unheard, stamped, chan, connected>>

\* The host page reloads: every channel is gone with no close callbacks, the
\* hub starts with an empty channel table, and the saved game is restored -
\* with every remote seat marked offline until its phone says hello again.
HostReload ==
  /\ alive' = {} /\ unheard' = {} /\ stamped' = {}
  /\ chan' = [p \in Phones |-> 0]
  /\ connected' = [p \in Phones |-> FALSE]
  /\ UNCHANGED <<owner, joined>>

Next == \/ \E p \in Phones : Dial(p) \/ Prune(p)
        \/ \E c \in Dialled : Hello(c) \/ Die(c) \/ HearClose(c)
        \/ HostReload

Spec == Init /\ [][Next]_vars

-----------------------------------------------------------------------------
\* The player's `connected` flag is true exactly when the hub has a channel for it.
FlagMatchesChannel == \A p \in Phones : connected[p] <=> chan[p] # 0

\* Anyone shown as connected really has a seat in the game.
ConnectedHaveSeats == \A p \in Phones : connected[p] => p \in joined

\* The hub never holds on to a channel it has already been told is closed.
NoDeadChannelKept == \A p \in Phones : chan[p] # 0 => chan[p] \in alive \cup unheard

\* A phone that is back on a live, greeted channel holds its seat - no stale
\* close from an earlier channel can knock it offline.
NewestChannelWins ==
  \A p \in Phones : LET c == Newest(p) IN
    (c # 0 /\ c \in alive /\ c \in stamped) => (chan[p] = c /\ connected[p] /\ p \in joined)
=============================================================================
