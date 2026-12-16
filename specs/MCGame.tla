------------------------------ MODULE MCGame ------------------------------
(* Model-checking harness for MurraysGame: a small but nasty room.          *)
(* Three words, three groups - one of them empty - and a host.              *)
EXTENDS MurraysGame, TLC
MCCards == {"braai", "hadeda", "robot"}
MCPlayers == {"host", "ann", "bob"}
\* group 3 has nobody in it: turns must skip over it
MCTeamOf == ("host" :> 1) @@ ("ann" :> 1) @@ ("bob" :> 2)
=============================================================================
