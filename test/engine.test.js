import { describe, it, expect } from "vitest";
import {
  reducer, initial, viewFor, lobbyFor, encode, decode, shuffle,
  ROUNDS, PALETTE, MIN_WORDS, MAX_TEAMS, TURN_SECONDS, MURRAY_DECK,
  WORDS_PER_PLAYER, sampleDeck, deckTopUp, ICE, peerOptions, LOOKAHEAD, DEFAULT_OPTIONS, optionsOf, DECKS, DECK_IDS,
} from "../src/engine.js";

// Drive the reducer through a list of actions from a starting state.
const run = (state, actions) => actions.reduce((s, a) => reducer(s, a), state);

// A ready-to-play state: 2 teams, one player each, a small bowl, game started.
function startedGame(bowl = ["alpha", "bravo", "charlie", "delta"]) {
  let s = run(initial, [
    { type: "ADD_TEAM" },
    { type: "ADD_TEAM" },
    { type: "ADD_WORDS", words: bowl },
  ]);
  const [t1, t2] = s.teams;
  s = run(s, [
    { type: "ADD_PLAYER", player: { id: "p1", name: "Ann", teamId: t1.id } },
    { type: "ADD_PLAYER", player: { id: "p2", name: "Ben", teamId: t2.id } },
    { type: "START_GAME" },
  ]);
  return { s, t1, t2 };
}

describe("deck + constants", () => {
  it("ships a South African student deck with enough unique words", () => {
    expect(MURRAY_DECK.length).toBeGreaterThanOrEqual(MIN_WORDS);
    const lower = MURRAY_DECK.map((w) => w.toLowerCase());
    expect(new Set(lower).size).toBe(MURRAY_DECK.length); // no dupes
    expect(MURRAY_DECK).toContain("Braai");
    expect(MURRAY_DECK).toContain("Load shedding");
  });
  it("sampleDeck deals a small unique subset sized to top a player up", () => {
    expect(sampleDeck()).toHaveLength(WORDS_PER_PLAYER); // defaults to the per-player goal
    const hand = sampleDeck(3);
    expect(hand).toHaveLength(3);
    expect(sampleDeck(0)).toHaveLength(0); // already at target → nothing to deal
    expect(WORDS_PER_PLAYER).toBeLessThan(MURRAY_DECK.length);
    expect(new Set(hand).size).toBe(hand.length); // no dupes
    expect(hand.every((w) => MURRAY_DECK.includes(w))).toBe(true);
  });
  it("has 5 rounds and a colour per palette slot", () => {
    expect(ROUNDS).toHaveLength(5);
    expect(PALETTE.length).toBeGreaterThanOrEqual(MAX_TEAMS);
    expect(TURN_SECONDS).toBe(60);
  });
  it("deckTopUp fills the bowl from the library without re-adding existing words", () => {
    const bowl = ["Braai", "LOAD SHEDDING"]; // mixed case vs the deck's own entries
    const top = deckTopUp(bowl, 5);
    expect(top).toHaveLength(5);
    expect(new Set(top.map((w) => w.toLowerCase())).size).toBe(5);   // all unique
    expect(top.every((w) => MURRAY_DECK.includes(w))).toBe(true);    // all from the library
    const have = new Set(bowl.map((w) => w.toLowerCase()));
    expect(top.some((w) => have.has(w.toLowerCase()))).toBe(false);  // never a duplicate of the bowl
    expect(deckTopUp([], MURRAY_DECK.length + 50)).toHaveLength(MURRAY_DECK.length); // capped at the deck
  });
});

describe("lobby reducer", () => {
  it("adds teams up to the max and never below two", () => {
    let s = initial;
    for (let i = 0; i < MAX_TEAMS + 3; i++) s = reducer(s, { type: "ADD_TEAM" });
    expect(s.teams).toHaveLength(MAX_TEAMS);
    // removing down to the floor of two
    while (s.teams.length > 2) s = reducer(s, { type: "REMOVE_TEAM", id: s.teams[0].id });
    s = reducer(s, { type: "REMOVE_TEAM", id: s.teams[0].id });
    expect(s.teams).toHaveLength(2);
  });

  it("auto-assigns a group-less joiner to the smallest team", () => {
    let s = run(initial, [{ type: "ADD_TEAM" }, { type: "ADD_TEAM" }]);
    const [t1, t2] = s.teams;
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "host", name: "H", teamId: t1.id, isHost: true } });
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p1", name: "A", teamId: null } });
    expect(s.players.find((p) => p.id === "p1").teamId).toBe(t2.id); // the empty one
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p2", name: "B", teamId: null } });
    expect(s.players.find((p) => p.id === "p2").teamId).toBe(t1.id); // tie -> first team
  });
  it("respects an explicit team choice on ADD_PLAYER", () => {
    let s = run(initial, [{ type: "ADD_TEAM" }, { type: "ADD_TEAM" }]);
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p1", name: "A", teamId: s.teams[1].id } });
    expect(s.players[0].teamId).toBe(s.teams[1].id);
  });

  it("dedupes words case-insensitively and trims", () => {
    const s = run(initial, [
      { type: "ADD_WORDS", words: ["Braai", "  biltong ", "BRAAI", "braai"] },
    ]);
    expect(s.bowl).toEqual(["Braai", "biltong"]);
  });

  it("tallies words per contributor, counting only what's actually added", () => {
    let s = run(initial, [
      { type: "ADD_WORDS", words: ["Braai", "Pap"], by: "ann" },
      { type: "ADD_WORDS", words: ["braai", "Boerewors"], by: "ben" }, // "braai" is a dupe
      { type: "ADD_WORDS", words: ["Anon"] },                          // no contributor
    ]);
    expect(s.wordCounts).toEqual({ ann: 2, ben: 1 });
    // removing a player forgets their tally (their words stay in the bowl)
    s = reducer(s, { type: "REMOVE_PLAYER", id: "ann" });
    expect(s.wordCounts).toEqual({ ben: 1 });
    expect(s.bowl).toContain("Braai");
  });

  it("keeps a player's seat on disconnect and restores it on reconnect", () => {
    let s = run(initial, [
      { type: "ADD_PLAYER", player: { id: "ann", name: "Ann", teamId: null } },
    ]);
    expect(s.players[0].connected).toBe(true);
    s = reducer(s, { type: "SET_CONNECTED", id: "ann", connected: false });
    expect(s.players).toHaveLength(1);              // not removed
    expect(s.players[0].connected).toBe(false);
    s = reducer(s, { type: "SET_CONNECTED", id: "ann", connected: true });
    expect(s.players[0].connected).toBe(true);
  });

  it("unassigns players when their team is removed", () => {
    let s = run(initial, [{ type: "ADD_TEAM" }, { type: "ADD_TEAM" }, { type: "ADD_TEAM" }]);
    const team = s.teams[2];
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p1", name: "Ann", teamId: team.id } });
    s = reducer(s, { type: "REMOVE_TEAM", id: team.id });
    expect(s.players[0].teamId).toBeNull();
  });
});

describe("game flow", () => {
  it("START_GAME deals the bowl, zeroes scores and picks a team with players", () => {
    const { s } = startedGame();
    expect(s.phase).toBe("ready");
    expect(s.deck).toHaveLength(4);
    expect(s.teams.every((t) => t.color)).toBe(true);
    for (const t of s.teams) expect(s.scores[t.id]).toEqual([0, 0, 0, 0, 0]);
    expect(s.players.some((p) => p.teamId === s.teams[s.activeTeamIdx].id)).toBe(true);
  });

  it("only an active-team player can claim the turn", () => {
    const { s } = startedGame();
    const upTeam = s.teams[s.activeTeamIdx];
    const offTeamPlayer = s.players.find((p) => p.teamId !== upTeam.id);
    const onTeamPlayer = s.players.find((p) => p.teamId === upTeam.id);

    const blocked = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: offTeamPlayer.id });
    expect(blocked).toBe(s); // unchanged

    const playing = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: onTeamPlayer.id });
    expect(playing.phase).toBe("play");
    expect(playing.running).toBe(true);
    expect(playing.activePlayerId).toBe(onTeamPlayer.id);
    expect(playing.activeCard).toBeTruthy();
    expect(playing.timeLeft).toBe(TURN_SECONDS);
  });

  it("CORRECT scores the current round and only from the active player", () => {
    const { s } = startedGame();
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    let g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });

    // a non-active player cannot score
    expect(reducer(g, { type: "CORRECT", fromId: "p2" })).toBe(g);

    const firstCard = g.activeCard;
    g = reducer(g, { type: "CORRECT", fromId: giver.id });
    expect(g.scores[up.id][0]).toBe(1);
    expect(g.discard).toContain(firstCard);
    expect(g.activeCard).not.toBe(firstCard);
  });

  it("running out the clock passes the turn and keeps the unsolved card", () => {
    const { s } = startedGame();
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    let g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });
    const card = g.activeCard;
    g = { ...g, timeLeft: 1 };
    g = reducer(g, { type: "TICK" });
    expect(g.phase).toBe("ready");
    expect(g.running).toBe(false);
    expect(g.activeCard).toBe(card); // inherited
    expect(g.activeTeamIdx).not.toBe(s.activeTeamIdx);
    expect(g.turnNumber).toBe(2);
  });

  it("a catch-up TICK drains real elapsed time after the host's clock stalls", () => {
    const { s } = startedGame();
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    let g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });
    expect(g.timeLeft).toBe(TURN_SECONDS);

    // phone resumes after ~25s asleep → one tick swallows the whole gap
    g = reducer(g, { type: "TICK", seconds: 25 });
    expect(g.timeLeft).toBe(TURN_SECONDS - 25);

    // a default tick is still a single second (back-compat)
    g = reducer(g, { type: "TICK" });
    expect(g.timeLeft).toBe(TURN_SECONDS - 26);

    // a gap larger than the remaining time ends the turn, keeping the card
    const card = g.activeCard;
    g = reducer(g, { type: "TICK", seconds: 999 });
    expect(g.phase).toBe("ready");
    expect(g.running).toBe(false);
    expect(g.activeCard).toBe(card);
  });

  it("clearing the bowl advances the round, and round 5 ends the game", () => {
    const { s } = startedGame(["only-one"]);
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);

    const playOutRound = (state) => {
      let g = reducer(state, { type: "CLAIM_AND_BEGIN", fromId: giver.id });
      return reducer(g, { type: "CORRECT", fromId: giver.id });
    };

    let g = s;
    for (let round = 1; round <= 4; round++) {
      g = playOutRound(g);
      expect(g.phase).toBe("transition");
      expect(g.currentRound).toBe(round + 1);
      // resume into the next round so a player is active again
      g = reducer(g, { type: "RESUME", fromId: giver.id });
      // RESUME only works for the active player; activePlayerId carried over
      expect(g.phase === "play" || g.phase === "ready").toBe(true);
      if (g.phase !== "play") {
        g = reducer(g, { type: "CLAIM_AND_BEGIN", fromId: giver.id });
      }
    }
    // round 5: clearing the deck should end the game
    g = reducer(g, { type: "CORRECT", fromId: giver.id });
    expect(g.phase).toBe("endgame");
  });

  it("advancing the turn skips a team with no players", () => {
    let s = run(initial, [
      { type: "ADD_TEAM" }, { type: "ADD_TEAM" }, { type: "ADD_TEAM" },
      { type: "ADD_WORDS", words: ["a", "b", "c", "d"] },
    ]);
    const [t1, , t3] = s.teams; // middle team gets no players
    s = run(s, [
      { type: "ADD_PLAYER", player: { id: "p1", name: "A", teamId: t1.id } },
      { type: "ADD_PLAYER", player: { id: "p3", name: "C", teamId: t3.id } },
      { type: "START_GAME" },
    ]);
    expect(s.teams[s.activeTeamIdx].id).toBe(t1.id);
    const next = reducer(s, { type: "FORCE_NEXT" });
    expect(next.teams[next.activeTeamIdx].id).toBe(t3.id); // jumped over the empty team
  });

  it("ends the game when no remaining team has players", () => {
    const { s } = startedGame();
    const empty = { ...s, players: [] };
    expect(reducer(empty, { type: "FORCE_NEXT" }).phase).toBe("endgame");
  });

  it("PLAY_AGAIN wipes scores and round but keeps teams and re-deals the bowl", () => {
    const { s } = startedGame();
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    let g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });
    g = reducer(g, { type: "CORRECT", fromId: giver.id });
    g = reducer(g, { type: "END_GAME" });
    expect(g.scores[up.id][0]).toBe(1);

    const again = reducer(g, { type: "PLAY_AGAIN" });
    expect(again.phase).toBe("ready");
    expect(again.currentRound).toBe(1);
    expect(again.turnNumber).toBe(1);
    expect(again.running).toBe(false);
    expect(again.activeCard).toBe(null);
    expect(again.scores[up.id]).toEqual([0, 0, 0, 0, 0]);
    expect(again.teams).toEqual(g.teams);
    expect([...again.deck].sort()).toEqual([...s.bowl].sort()); // same bowl, full
  });

  it("FORCE_NEXT and END_GAME behave", () => {
    const { s } = startedGame();
    const forced = reducer(s, { type: "FORCE_NEXT" });
    expect(forced.activeTeamIdx).not.toBe(s.activeTeamIdx);
    expect(reducer(s, { type: "END_GAME" }).phase).toBe("endgame");
  });
});

describe("privacy: viewFor", () => {
  it("shows the word ONLY to the active clue-giver", () => {
    const { s } = startedGame();
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    const other = s.players.find((p) => p.teamId !== up.id);
    const g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });

    const giverView = viewFor(g, giver.id);
    const otherView = viewFor(g, other.id);

    expect(giverView.word).toBeTruthy();
    expect(giverView.isActive).toBe(true);
    expect(giverView.canCorrect).toBe(true);

    expect(otherView.word).toBeNull(); // never leaks
    expect(otherView.isActive).toBe(false);
    expect(otherView.canCorrect).toBe(false);
  });

  it("buffers upcoming cards ONLY for the active giver, capped at LOOKAHEAD", () => {
    const { s } = startedGame(); // 4-word bowl
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    const other = s.players.find((p) => p.teamId !== up.id);
    const g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });

    const giverView = viewFor(g, giver.id);
    expect(giverView.nextWords).toEqual(g.deck.slice(0, LOOKAHEAD)); // the real upcoming cards
    expect(giverView.nextWords).toHaveLength(LOOKAHEAD);
    expect(giverView.nextWords).not.toContain(g.activeCard); // never the current card

    expect(viewFor(g, other.id).nextWords).toEqual([]); // watchers get nothing
  });

  it("the buffer empties out near a round boundary so the host drives the transition", () => {
    const { s } = startedGame(["solo"]); // deck of one
    const up = s.teams[s.activeTeamIdx];
    const giver = s.players.find((p) => p.teamId === up.id);
    const g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id });
    expect(g.deck).toHaveLength(0);
    expect(viewFor(g, giver.id).nextWords).toEqual([]); // nothing to optimistically flip to
  });

  it("canClaim is true only for an up-team member in the ready phase", () => {
    const { s } = startedGame();
    const up = s.teams[s.activeTeamIdx];
    const onTeam = s.players.find((p) => p.teamId === up.id);
    const offTeam = s.players.find((p) => p.teamId !== up.id);
    expect(viewFor(s, onTeam.id).canClaim).toBe(true);
    expect(viewFor(s, offTeam.id).canClaim).toBe(false);
  });

  it("flags an inherited card to the up-team before they claim", () => {
    const { s } = startedGame();
    const up0 = s.teams[s.activeTeamIdx];
    const giver0 = s.players.find((p) => p.teamId === up0.id);
    // run the clock out with the card unsolved — it carries to the next team
    let g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver0.id });
    g = reducer({ ...g, timeLeft: 1 }, { type: "TICK" });
    expect(g.phase).toBe("ready");
    expect(g.activeCard).toBeTruthy();

    const up = g.teams[g.activeTeamIdx]; // now the other team is up
    const heir = g.players.find((p) => p.teamId === up.id);
    const bystander = g.players.find((p) => p.teamId !== up.id);
    expect(viewFor(g, heir.id).inherited).toBe(true);
    expect(viewFor(g, bystander.id).inherited).toBe(false);
    // a fresh turn with no carried card never flags inheritance
    expect(viewFor(s, giver0.id).inherited).toBe(false);
  });
});

describe("lobbyFor", () => {
  it("reports bowl count, roster and per-player id", () => {
    let s = run(initial, [{ type: "ADD_TEAM" }, { type: "ADD_TEAM" }, { type: "ADD_WORDS", words: ["a", "b"] }]);
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p1", name: "Ann", teamId: s.teams[0].id } });
    const lobby = lobbyFor(s, "p1");
    expect(lobby.bowlCount).toBe(2);
    expect(lobby.youId).toBe("p1");
    expect(lobby.started).toBe(false);
    expect(lobby.roster).toEqual([{ id: "p1", name: "Ann", teamId: s.teams[0].id, isHost: false, connected: true, words: 0 }]);
    expect(lobby.teams[0].color).toBe(PALETTE[0]);
    expect(lobby.teams[0].count).toBe(1); // Ann is in the first group
    expect(lobby.teams[1].count).toBe(0);
    expect(lobby.maxTeams).toBe(MAX_TEAMS);
  });
});

describe("word ownership + removal", () => {
  it("tracks each author's own words and lists them via lobbyFor", () => {
    const s = run(initial, [
      { type: "ADD_WORDS", words: ["Braai", "Biltong"], by: "p1" },
      { type: "ADD_WORDS", words: ["Rugby"], by: "p2" },
      { type: "ADD_WORDS", words: ["Anon"] }, // no author
    ]);
    expect(lobbyFor(s, "p1").yourWords).toEqual(["Braai", "Biltong"]);
    expect(lobbyFor(s, "p2").yourWords).toEqual(["Rugby"]);
    expect(lobbyFor(s, "nobody").yourWords).toEqual([]);
  });
  it("lets only the author remove their word, case-insensitively", () => {
    let s = run(initial, [{ type: "ADD_WORDS", words: ["Braai", "Biltong"], by: "p1" }]);
    s = reducer(s, { type: "REMOVE_WORD", word: "Braai", by: "p2" }); // not the author
    expect(s.bowl).toContain("Braai");
    s = reducer(s, { type: "REMOVE_WORD", word: "braai", by: "p1" }); // author, any case
    expect(s.bowl).not.toContain("Braai");
    expect(s.wordCounts.p1).toBe(1);
    expect(lobbyFor(s, "p1").yourWords).toEqual(["Biltong"]);
  });
  it("won't remove words once the game has started", () => {
    let s = run(initial, [
      { type: "ADD_TEAM" }, { type: "ADD_TEAM" },
      { type: "ADD_WORDS", words: ["a", "b", "c", "d"], by: "p1" },
    ]);
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p1", name: "Ann", teamId: s.teams[0].id } });
    s = reducer(s, { type: "START_GAME" });
    const before = s.bowl.length;
    s = reducer(s, { type: "REMOVE_WORD", word: "a", by: "p1" });
    expect(s.bowl.length).toBe(before);
  });
});

describe("signaling codec", () => {
  it("round-trips an SDP description through encode/decode", () => {
    const offer = { type: "offer", sdp: "v=0\r\no=- 42 2 IN IP4 127.0.0.1\r\ns=-\r\n" };
    const code = encode(offer);
    expect(typeof code).toBe("string");
    expect(code).not.toContain("v=0"); // base64, not plaintext
    expect(decode(code)).toEqual(offer);
    expect(decode("  " + code + "\n")).toEqual(offer); // tolerant of whitespace
  });
});

describe("shuffle", () => {
  it("keeps every element and the same length", () => {
    const src = Array.from({ length: 50 }, (_, i) => i);
    const out = shuffle(src);
    expect(out).toHaveLength(50);
    expect([...out].sort((a, b) => a - b)).toEqual(src);
    expect(src).toEqual(Array.from({ length: 50 }, (_, i) => i)); // original untouched
  });
});

describe("peer / ICE config", () => {
  it("offers both STUN and a TURN relay so cross-network phones can connect", () => {
    const urls = ICE.map((s) => s.urls);
    expect(urls.some((u) => u.startsWith("stun:"))).toBe(true);
    expect(urls.some((u) => u.startsWith("turn:"))).toBe(true);
    // every TURN entry must carry credentials or the browser rejects it
    ICE.filter((s) => s.urls.startsWith("turn:")).forEach((s) => {
      expect(s.username).toBeTruthy();
      expect(s.credential).toBeTruthy();
    });
  });
  it("peerOptions actually hands the ICE servers to PeerJS", () => {
    const opts = peerOptions();
    expect(opts.config.iceServers).toBe(ICE);          // wired through, not dropped
    expect(peerOptions({ debug: 3 }).debug).toBe(3);   // overridable
  });
  it("a runtime override (e.g. a dedicated TURN) replaces the free defaults", () => {
    const custom = [{ urls: "turn:my.turn:3478", username: "u", credential: "p" }];
    globalThis.MRYSG_ICE = custom;
    try {
      expect(peerOptions().config.iceServers).toBe(custom);
    } finally {
      delete globalThis.MRYSG_ICE;
    }
    expect(peerOptions().config.iceServers).toBe(ICE); // falls back once cleared
  });
});

// Every card is in exactly one place: deck, discard, or the giver's hand.
// (The invariant TLC checks exhaustively in specs/MurraysGame.tla.)
const allCards = (s) => [...s.deck, ...s.discard, ...(s.activeCard ? [s.activeCard] : [])].sort();
const total = (s) => Object.values(s.scores).flat().reduce((a, b) => a + b, 0);
const claim = (s) => {
  const up = s.teams[s.activeTeamIdx];
  const giver = s.players.find((p) => p.teamId === up.id);
  return { g: reducer(s, { type: "CLAIM_AND_BEGIN", fromId: giver.id }), giver, up };
};

describe("no card is ever lost", () => {
  it("FORCE_NEXT keeps the card in hand in play (it used to vanish)", () => {
    const { s } = startedGame();
    const { g } = claim(s);
    expect(g.activeCard).toBeTruthy();
    const forced = reducer(g, { type: "FORCE_NEXT" });
    expect(forced.phase).toBe("ready");
    expect(allCards(forced)).toEqual([...s.bowl].sort());
    expect(forced.activeCard).toBe(g.activeCard); // the next giver inherits it
  });
  it("holds through a random storm of taps, timeouts and host overrides", () => {
    const pick = (a) => a[(Math.random() * a.length) | 0];
    for (let game = 0; game < 60; game++) {
      let { s } = startedGame(["a", "b", "c", "d", "e"]);
      s = { ...s, options: { ...DEFAULT_OPTIONS, skips: true, rounds: pick([3, 5]) } };
      const bowl = [...s.bowl].sort();
      for (let i = 0; i < 300 && s.phase !== "endgame"; i++) {
        const fromId = pick(["p1", "p2"]);
        s = reducer(s, pick([
          { type: "CLAIM_AND_BEGIN", fromId }, { type: "CORRECT", fromId }, { type: "CORRECT", fromId },
          { type: "UNDO", fromId }, { type: "SKIP", fromId }, { type: "RESUME", fromId },
          { type: "TICK", seconds: pick([1, 20, 70]) }, { type: "FORCE_NEXT" },
        ]));
        expect(allCards(s)).toEqual(bowl);
        expect(total(s)).toBe((s.currentRound - 1) * bowl.length + s.discard.length);
        if (s.phase === "play" && s.running) expect(s.activeCard).toBeTruthy();
      }
    }
  });
});

describe("undo + skip", () => {
  it("UNDO takes back the last CORRECT of this turn - score, card and stats", () => {
    const { s } = startedGame();
    const { g, giver, up } = claim(s);
    const first = g.activeCard;
    const scored = reducer(g, { type: "CORRECT", fromId: giver.id });
    expect(viewFor(scored, giver.id).canUndo).toBe(true);
    expect(viewFor(scored, "p-other").canUndo).toBe(false);
    const undone = reducer(scored, { type: "UNDO", fromId: giver.id });
    expect(undone.activeCard).toBe(first);
    expect(undone.deck[0]).toBe(scored.activeCard); // the card in hand went back on top
    expect(undone.scores[up.id][0]).toBe(0);
    expect(undone.turnWords).toEqual([]);
    expect(undone.stats[giver.id].words).toBe(0);
    expect(reducer(undone, { type: "UNDO", fromId: giver.id })).toBe(undone); // nothing left to undo
  });
  it("only the giver can undo, and never a previous turn's or round's card", () => {
    const { s } = startedGame();
    const { g, giver } = claim(s);
    const scored = reducer(g, { type: "CORRECT", fromId: giver.id });
    expect(reducer(scored, { type: "UNDO", fromId: "someone-else" })).toBe(scored);
    const nextTurn = claim(reducer(scored, { type: "TICK", seconds: 999 }));
    expect(reducer(nextTurn.g, { type: "UNDO", fromId: nextTurn.giver.id })).toBe(nextTurn.g);
    // clear the bowl -> transition; after resuming, the reshuffled round can't be undone
    let r = g;
    while (r.phase === "play") r = reducer(r, { type: "CORRECT", fromId: giver.id });
    expect(r.phase).toBe("transition");
    r = reducer(r, { type: "RESUME", fromId: giver.id });
    expect(reducer(r, { type: "UNDO", fromId: giver.id })).toBe(r);
  });
  it("SKIP is off by default and, when allowed, moves the card to the bottom", () => {
    const { s } = startedGame();
    const { g, giver } = claim(s);
    expect(reducer(g, { type: "SKIP", fromId: giver.id })).toBe(g);
    expect(viewFor(g, giver.id).canSkip).toBe(false);
    const on = { ...g, options: { ...DEFAULT_OPTIONS, skips: true } };
    expect(viewFor(on, giver.id).canSkip).toBe(true);
    const skipped = reducer(on, { type: "SKIP", fromId: giver.id });
    expect(skipped.activeCard).toBe(on.deck[0]);
    expect(skipped.deck[skipped.deck.length - 1]).toBe(on.activeCard);
    expect(total(skipped)).toBe(0);
    const last = { ...on, deck: [] };
    expect(reducer(last, { type: "SKIP", fromId: giver.id })).toBe(last); // nothing to swap for
  });
});

describe("house rules", () => {
  it("SET_OPTIONS accepts only known values, and only in the lobby", () => {
    let s = reducer(initial, { type: "SET_OPTIONS", options: { turnSeconds: 30, rounds: 3, skips: true, onePhone: true } });
    expect(s.options).toEqual({ turnSeconds: 30, rounds: 3, skips: true, onePhone: true });
    s = reducer(s, { type: "SET_OPTIONS", options: { turnSeconds: 7, rounds: 99, skips: "yes" } });
    expect(s.options).toEqual({ turnSeconds: 30, rounds: 3, skips: true, onePhone: true });
    const { s: started } = startedGame();
    expect(reducer(started, { type: "SET_OPTIONS", options: { rounds: 3 } })).toBe(started);
    expect(optionsOf({})).toEqual(DEFAULT_OPTIONS); // old saved games get the defaults
  });
  it("the turn length drives the clock", () => {
    const { s } = startedGame();
    const { g } = claim({ ...s, options: { ...DEFAULT_OPTIONS, turnSeconds: 30 } });
    expect(g.timeLeft).toBe(30);
    expect(viewFor(g, "p1").turnSeconds).toBe(30);
  });
  it("a 3-round game ends after One Word", () => {
    const { s } = startedGame(["a", "b", "c", "d"]);
    let g = { ...s, options: { ...DEFAULT_OPTIONS, rounds: 3 } };
    for (let i = 0; i < 200 && g.phase !== "endgame"; i++) {
      const fromId = g.activePlayerId || claim(g).giver.id;
      g = reducer(g, { type: g.phase === "ready" ? "CLAIM_AND_BEGIN" : g.phase === "transition" ? "RESUME" : "CORRECT", fromId });
    }
    expect(g.phase).toBe("endgame");
    expect(g.currentRound).toBe(3);
    expect(total(g)).toBe(12);
  });
  it("one-phone mode: the host's phone gives for every team, rosters optional", () => {
    let s = run(initial, [
      { type: "ADD_TEAM" }, { type: "ADD_TEAM" },
      { type: "ADD_WORDS", words: ["a", "b", "c", "d"] },
      { type: "SET_OPTIONS", options: { onePhone: true } },
    ]);
    s = run(s, [{ type: "ADD_PLAYER", player: { id: "h", name: "Mo", teamId: s.teams[0].id, isHost: true } }, { type: "START_GAME" }]);
    expect(viewFor(s, "h").canClaim).toBe(true);
    let g = reducer(s, { type: "CLAIM_AND_BEGIN", fromId: "h" });
    g = reducer(g, { type: "CORRECT", fromId: "h" });
    g = reducer(g, { type: "TICK", seconds: 999 });
    expect(g.phase).toBe("ready");
    expect(g.activeTeamIdx).toBe(1);             // the empty team still gets its turn
    expect(viewFor(g, "h").canClaim).toBe(true); // and the host's phone can give for it
    g = reducer(g, { type: "CLAIM_AND_BEGIN", fromId: "h" });
    g = reducer(g, { type: "CORRECT", fromId: "h" });
    expect(g.scores[g.teams[1].id][0]).toBe(1);
    expect(viewFor(g, "h").mvp).toBeNull();
  });
  it("without one-phone mode a player still can't claim for another team", () => {
    const { s } = startedGame();
    const other = s.players.find((p) => p.teamId !== s.teams[s.activeTeamIdx].id);
    expect(reducer(s, { type: "CLAIM_AND_BEGIN", fromId: other.id })).toBe(s);
  });
});

describe("recap, stats and new games", () => {
  it("records the finished turn and suggests who gives next", () => {
    let { s, t1 } = startedGame(["a", "b", "c", "d", "e", "f"]);
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p3", name: "Cy", teamId: t1.id } });
    const { g, giver } = claim(s);
    const won = g.activeCard;
    let n = reducer(g, { type: "CORRECT", fromId: giver.id });
    expect(viewFor(n, "p2").turnCount).toBe(1);
    n = reducer(n, { type: "TICK", seconds: 999 });
    expect(n.lastTurn).toEqual({ teamId: t1.id, giverName: giver.name, words: [won] });
    expect(viewFor(n, "p2").lastTurn.tookLead).toBe(true); // 1-0: that turn put them in front
    expect(n.turnWords).toEqual([]);
    n = reducer(n, { type: "FORCE_NEXT" }); // back round to team 1
    expect(n.lastTurn).toBeNull();          // nobody gave that turn
    const v = viewFor(n, "p1");
    expect(v.suggested.name).toBe(giver.id === "p1" ? "Cy" : "Ann"); // whoever hasn't given yet
    // Everyone sees the same line-up for the team that is up, and only between turns.
    expect(v.lineup.map((p) => p.id).sort()).toEqual(n.players.filter((p) => p.teamId === t1.id).map((p) => p.id).sort());
    expect(viewFor(n, "p2").lineup).toEqual(v.lineup);
    expect(viewFor(g, "p1").lineup).toEqual([]);
  });
  it("names the best clue-giver at the end", () => {
    const { s } = startedGame();
    const { g, giver } = claim(s);
    let n = reducer(g, { type: "CORRECT", fromId: giver.id });
    n = reducer(n, { type: "CORRECT", fromId: giver.id });
    n = reducer(n, { type: "END_GAME" });
    expect(viewFor(n, "p2").mvp).toEqual({ name: giver.name, words: 2, teamId: giver.teamId });
  });
  it("remembers the best single turn for the awards", () => {
    const { s } = startedGame(["a", "b", "c", "d", "e", "f"]);
    const { g, giver } = claim(s);
    let n = reducer(g, { type: "CORRECT", fromId: giver.id });
    n = reducer(n, { type: "CORRECT", fromId: giver.id });
    n = reducer(n, { type: "CORRECT", fromId: giver.id });
    expect(viewFor(n, "p2").bestTurn).toBeNull(); // only on the final scoreboard
    expect(viewFor(n, "p2").cast).toEqual([]);
    n = reducer(n, { type: "TICK", seconds: 999 });
    expect(n.bestTurn).toEqual({ pid: giver.id, teamId: giver.teamId, n: 3 });
    const second = claim(n);
    n = reducer(second.g, { type: "CORRECT", fromId: second.giver.id });
    n = reducer(n, { type: "TICK", seconds: 999 });
    expect(n.bestTurn.n).toBe(3); // a 1-word turn does not replace it
    expect(viewFor(n, "p2").lastTurn.tookLead).toBe(false); // 3-1: still behind
    n = reducer(n, { type: "END_GAME" });
    expect(viewFor(n, "p2").bestTurn).toEqual({ name: giver.name, n: 3, teamId: giver.teamId });
    expect(viewFor(n, "p2").cast.map((p) => p.id).sort()).toEqual(n.players.filter((p) => p.teamId).map((p) => p.id).sort());
    expect(reducer(n, { type: "PLAY_AGAIN" }).bestTurn).toBeNull();
  });
  it("SHUFFLE_TEAMS deals everyone out evenly", () => {
    let s = run(initial, [{ type: "ADD_TEAM" }, { type: "ADD_TEAM" }]);
    for (let i = 0; i < 6; i++) s = reducer(s, { type: "ADD_PLAYER", player: { id: "p" + i, name: "P" + i, teamId: s.teams[0].id } });
    s = reducer(s, { type: "SHUFFLE_TEAMS" });
    const sizes = s.teams.map((t) => s.players.filter((p) => p.teamId === t.id).length);
    expect(sizes).toEqual([3, 3]);
  });
  it("NEW_GAME returns to the lobby with the same crew and an empty wordlist", () => {
    const { s } = startedGame();
    expect(reducer(s, { type: "NEW_GAME" })).toBe(s); // only from the final scoreboard
    const lobby = reducer(reducer(s, { type: "END_GAME" }), { type: "NEW_GAME" });
    expect(lobby.phase).toBe("lobby");
    expect(lobby.players).toHaveLength(2);
    expect(lobby.teams).toHaveLength(2);
    expect(lobby.bowl).toEqual([]);
    expect(lobby.wordCounts).toEqual({});
    const again = run(lobby, [{ type: "ADD_WORDS", words: ["w", "x", "y", "z"], by: "p1" }, { type: "START_GAME" }]);
    expect(again.phase).toBe("ready");
    expect(total(again)).toBe(0);
  });
});

describe("decks", () => {
  it("ships three decks, each big, duplicate-free and short enough to fit a card", () => {
    expect(DECK_IDS).toEqual(["murray", "norsk", "classic"]);
    for (const id of DECK_IDS) {
      const lower = DECKS[id].map((w) => w.toLowerCase());
      expect(lower.length).toBeGreaterThanOrEqual(200);
      expect(new Set(lower).size).toBe(lower.length);
      expect(DECKS[id].every((w) => w.trim() === w && w.length > 0 && w.length <= 40)).toBe(true);
    }
  });
  it("deals from the chosen deck, and from Murray's by default or for an unknown id", () => {
    expect(sampleDeck(5, "norsk").every((w) => DECKS.norsk.includes(w))).toBe(true);
    expect(deckTopUp(["Elg"], 400, "norsk")).toHaveLength(DECKS.norsk.length - 1);
    expect(sampleDeck(5, "nope").every((w) => MURRAY_DECK.includes(w))).toBe(true);
    expect(sampleDeck(5).every((w) => MURRAY_DECK.includes(w))).toBe(true);
  });
});

describe("pause", () => {
  it("stops the clock and all scoring until the host resumes", () => {
    const { s } = startedGame();
    expect(reducer(s, { type: "PAUSE" })).toBe(s); // nothing to pause between turns
    const { g, giver } = claim(s);
    const p = reducer(g, { type: "PAUSE" });
    expect(p.running).toBe(false);
    expect(viewFor(p, "p2").paused).toBe(true);
    expect(reducer(p, { type: "TICK", seconds: 30 })).toBe(p);
    expect(reducer(p, { type: "CORRECT", fromId: giver.id })).toBe(p);
    expect(viewFor(p, giver.id).canCorrect).toBe(false);
    expect(viewFor(p, giver.id).word).toBe(g.activeCard); // the giver still sees their card
    const r = reducer(p, { type: "UNPAUSE" });
    expect(r.running).toBe(true);
    expect(r.paused).toBe(false);
    expect(r.timeLeft).toBe(g.timeLeft);
    expect(reducer(r, { type: "UNPAUSE" })).toBe(r);
  });
  it("skipping the turn or ending the game clears a pause", () => {
    const { s } = startedGame();
    const p = reducer(claim(s).g, { type: "PAUSE" });
    expect(reducer(p, { type: "FORCE_NEXT" }).paused).toBe(false);
    expect(reducer(p, { type: "END_GAME" }).paused).toBe(false);
    expect(reducer({ ...p, players: [] }, { type: "FORCE_NEXT" }).paused).toBe(false); // nobody left -> endgame
  });
});

describe("toughest words + moving players", () => {
  it("charges clock time to the card in hand and reveals the slowest at the end only", () => {
    const { s } = startedGame();
    const { g, giver } = claim(s);
    const slow = g.activeCard;
    let n = reducer(g, { type: "TICK", seconds: 20 });
    n = reducer(n, { type: "CORRECT", fromId: giver.id });
    const quick = n.activeCard;
    n = reducer(n, { type: "TICK", seconds: 6 });
    expect(n.cardTime).toEqual({ [slow]: 20, [quick]: 6 });
    expect(viewFor(n, "p2").toughest).toEqual([]); // never mid-game: it would leak words
    n = reducer(n, { type: "TICK", seconds: 999 }); // only the 34s that were left count
    expect(n.cardTime[quick]).toBe(40);
    const end = reducer(n, { type: "END_GAME" });
    expect(viewFor(end, "p2").toughest).toEqual([{ word: quick, secs: 40 }, { word: slow, secs: 20 }]);
    expect(reducer(end, { type: "PLAY_AGAIN" }).cardTime).toEqual({});
  });
  it("MOVE_PLAYER lets the host re-seat someone, in the lobby only", () => {
    let s = run(initial, [{ type: "ADD_TEAM" }, { type: "ADD_TEAM" }]);
    const [t1, t2] = s.teams;
    s = reducer(s, { type: "ADD_PLAYER", player: { id: "p1", name: "Ann", teamId: t1.id } });
    const moved = reducer(s, { type: "MOVE_PLAYER", id: "p1", teamId: t2.id });
    expect(moved.players[0].teamId).toBe(t2.id);
    expect(reducer(s, { type: "MOVE_PLAYER", id: "p1", teamId: "no-such-team" })).toBe(s);
    expect(reducer(s, { type: "MOVE_PLAYER", id: "ghost", teamId: t2.id })).toBe(s);
    const { s: started, t2: other } = startedGame();
    expect(reducer(started, { type: "MOVE_PLAYER", id: "p1", teamId: other.id })).toBe(started);
  });
});
