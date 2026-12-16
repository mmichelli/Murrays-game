import { describe, it, expect, beforeEach } from "vitest";
import { createHostHub, encode, decode } from "../src/engine.js";

/* ------------------------------------------------------------------ *
 * In-memory loopback of a WebRTC data-channel pair. Mirrors the parts
 * of RTCDataChannel the app actually uses: readyState, send(str),
 * onmessage(ev), onclose(). Delivery is async (queueMicrotask) like
 * the real thing, so tests must `await flush()` between steps.
 * ------------------------------------------------------------------ */
function channelPair() {
  const a = { readyState: "open", onmessage: null, onclose: null };
  const b = { readyState: "open", onmessage: null, onclose: null };
  a.send = (data) => queueMicrotask(() => b.onmessage && b.onmessage({ data }));
  b.send = (data) => queueMicrotask(() => a.onmessage && a.onmessage({ data }));
  a.close = () => { a.readyState = b.readyState = "closed"; a.onclose && a.onclose(); };
  b.close = () => { a.readyState = b.readyState = "closed"; b.onclose && b.onclose(); };
  return [a, b];
}
const flush = () => new Promise((r) => setTimeout(r, 0));

// A test "client": holds its host-facing channel, the last lobby/view it
// received, and its assigned id. This is exactly the protocol the real
// ClientApp speaks over the data channel.
function makeClient(name) {
  const [hostSide, clientSide] = channelPair();
  const client = { name, hostSide, clientSide, id: null, lobby: null, view: null, welcomed: false };
  clientSide.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === "welcome") { client.id = m.youId; client.welcomed = true; }
    else if (m.t === "lobby") client.lobby = m.lobby;
    else if (m.t === "view") client.view = m.view;
  };
  client.send = (o) => clientSide.send(JSON.stringify(o));
  // A real client carries a stable id (cid) so it reclaims its seat on
  // reconnect; pass one to exercise that path.
  client.hello = (cid) => client.send({ t: "hello", name, ...(cid ? { cid } : {}) });
  return client;
}
// Re-attach a client to the hub on a fresh channel pair — mirrors a phone
// that dropped and dialled back in.
function reattach(hub, client) {
  const [hostSide, clientSide] = channelPair();
  client.hostSide = hostSide; client.clientSide = clientSide;
  clientSide.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === "welcome") { client.id = m.youId; client.welcomed = true; }
    else if (m.t === "lobby") client.lobby = m.lobby;
    else if (m.t === "view") client.view = m.view;
  };
  client.send = (o) => clientSide.send(JSON.stringify(o));
  hub.attach(hostSide);
}

describe("P2P host hub — connection + lobby protocol", () => {
  let hub, states;
  beforeEach(() => { states = []; hub = createHostHub({ onState: (s) => states.push(s) }); });

  it("a connecting player gets a welcome id and a lobby snapshot", async () => {
    const c = makeClient("Ann");
    hub.attach(c.hostSide);
    c.hello();
    await flush();

    expect(c.welcomed).toBe(true);
    expect(c.id).toBeTruthy();
    expect(hub.channelCount()).toBe(1);
    expect(c.lobby).toBeTruthy();
    expect(c.lobby.roster.map((p) => p.name)).toContain("Ann");
    expect(hub.getState().players).toHaveLength(1);
  });

  it("two players connect and both appear in each other's lobby", async () => {
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello(); b.hello();
    await flush();

    expect(hub.channelCount()).toBe(2);
    expect(a.id).not.toBe(b.id);
    // last broadcast lobby reflects both players
    const names = b.lobby.roster.map((p) => p.name).sort();
    expect(names).toEqual(["Ann", "Ben"]);
  });

  it("setTeam and word adds flow from client to host state and back out", async () => {
    const a = makeClient("Ann");
    hub.attach(a.hostSide);
    a.hello();
    await flush();

    // host has set up teams before start (done here directly on the hub)
    hub.dispatch({ type: "ADD_TEAM" });
    hub.dispatch({ type: "ADD_TEAM" });
    await flush();
    const teamId = hub.getState().teams[0].id;

    a.send({ t: "setTeam", teamId });
    a.send({ t: "words", words: ["Braai", "biltong"] });
    await flush();

    const me = hub.getState().players.find((p) => p.id === a.id);
    expect(me.teamId).toBe(teamId);
    expect(hub.getState().bowl).toEqual(["Braai", "biltong"]);
    expect(a.lobby.bowlCount).toBe(2);
  });

  it("words from two clients are merged and de-duplicated in one bowl", async () => {
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello(); b.hello();
    await flush();

    a.send({ t: "words", words: ["Braai", "Pap"] });
    b.send({ t: "words", words: ["braai", "Boerewors"] }); // "braai" is a dupe
    await flush();

    expect(hub.getState().bowl).toEqual(["Braai", "Pap", "Boerewors"]);
  });

  it("a client can add a group and rename groups over the wire", async () => {
    const a = makeClient("Ann");
    hub.attach(a.hostSide);
    a.hello();
    await flush();

    // host starts with no teams; client adds two groups itself
    a.send({ t: "addTeam" });
    a.send({ t: "addTeam" });
    await flush();
    expect(hub.getState().teams).toHaveLength(2);
    expect(a.lobby.teams).toHaveLength(2);

    // client renames the first group; host state and the broadcast both reflect it
    const id = hub.getState().teams[0].id;
    a.send({ t: "renameTeam", id, name: "Springbokke" });
    await flush();
    expect(hub.getState().teams[0].name).toBe("Springbokke");
    expect(a.lobby.teams[0].name).toBe("Springbokke");
  });

  it("the lobby snapshot carries per-group counts and who is in each group", async () => {
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello(); b.hello();
    await flush();

    hub.dispatch({ type: "ADD_TEAM" });
    hub.dispatch({ type: "ADD_TEAM" });
    await flush();
    const [t1, t2] = hub.getState().teams;

    a.send({ t: "setTeam", teamId: t1.id });
    b.send({ t: "setTeam", teamId: t1.id });
    await flush();

    // both lobby snapshots agree: 2 in the first group, 0 in the second
    const byId = Object.fromEntries(b.lobby.teams.map((t) => [t.id, t]));
    expect(byId[t1.id].count).toBe(2);
    expect(byId[t2.id].count).toBe(0);
    // and the roster says who is in where (each entry carries id + teamId)
    const inT1 = b.lobby.roster.filter((p) => p.teamId === t1.id).map((p) => p.name).sort();
    expect(inT1).toEqual(["Ann", "Ben"]);
    expect(b.lobby.maxTeams).toBeGreaterThanOrEqual(2);
  });

  it("a disconnecting player keeps their seat but is marked offline", async () => {
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello("ann-cid"); b.hello("ben-cid");
    await flush();
    expect(hub.getState().players).toHaveLength(2);

    a.hostSide.close();
    await flush();
    // channel is gone, but the player is retained (offline) so the game holds
    expect(hub.channelCount()).toBe(1);
    expect(hub.getState().players.map((p) => p.name).sort()).toEqual(["Ann", "Ben"]);
    const ann = hub.getState().players.find((p) => p.name === "Ann");
    expect(ann.connected).toBe(false);
    expect(b.lobby.roster.find((p) => p.name === "Ann").connected).toBe(false);
  });

  it("a phone that drops and dials back in reclaims its exact seat", async () => {
    const a = makeClient("Ann");
    hub.attach(a.hostSide);
    a.hello("ann-cid");
    await flush();
    hub.dispatch({ type: "ADD_TEAM" });
    await flush();
    const teamId = hub.getState().teams[0].id;
    a.send({ t: "setTeam", teamId });
    a.send({ t: "words", words: ["Braai", "Pap"] });
    await flush();
    const pid = a.id;

    // drop
    a.hostSide.close();
    await flush();
    expect(hub.getState().players.find((p) => p.id === pid).connected).toBe(false);

    // same device, same cid → same seat, team + words intact, back online
    reattach(hub, a);
    a.hello("ann-cid");
    await flush();
    expect(a.id).toBe(pid);                                  // same identity
    expect(hub.getState().players).toHaveLength(1);          // no duplicate
    expect(hub.channelCount()).toBe(1);
    const me = hub.getState().players.find((p) => p.id === pid);
    expect(me.connected).toBe(true);
    expect(me.teamId).toBe(teamId);                          // group preserved
    expect(hub.getState().wordCounts[pid]).toBe(2);          // words preserved
  });

  it("rehydrates from a saved snapshot so a reloaded host resumes the game", async () => {
    // Set up a room with a player on a team, then snapshot it (what the host
    // persists across a reload).
    hub.dispatch({ type: "ADD_TEAM" });
    hub.dispatch({ type: "ADD_WORDS", words: ["Braai", "Pap", "Vetkoek", "Biltong"] });
    const teamId = hub.getState().teams[0].id;
    hub.dispatch({ type: "ADD_PLAYER", player: { id: "ann-cid", name: "Ann", teamId } });
    const snapshot = hub.getState();

    // Reload: a brand-new hub seeded with the saved snapshot starts there, not
    // in an empty lobby.
    const resumed = createHostHub({});
    const back = createHostHub({ initialState: snapshot });
    // Same game - but nobody's phone is connected to the new page yet, so the
    // saved seat is offline until it dials back in (specs/Seats.tla).
    expect(back.getState().bowl).toEqual(snapshot.bowl);
    expect(back.getState().teams).toEqual(snapshot.teams);
    expect(back.getState().players.find((p) => p.id === "ann-cid").connected).toBe(false);
    expect(resumed.getState().players).toHaveLength(0); // sanity: default is empty

    // The phone reconnects with its stable cid and reclaims its exact seat in
    // the resumed game.
    const a = makeClient("Ann");
    back.attach(a.hostSide);
    a.hello("ann-cid");
    await flush();
    expect(a.id).toBe("ann-cid");
    expect(back.getState().players.filter((p) => p.id === "ann-cid")).toHaveLength(1);
    expect(back.getState().players.find((p) => p.id === "ann-cid").teamId).toBe(teamId);
    expect(back.getState().bowl).toHaveLength(4);
    expect(back.getState().players.find((p) => p.id === "ann-cid").connected).toBe(true); // back online
  });

  it("a reloaded host keeps its own seat online and offline seats can be pruned", () => {
    hub.dispatch({ type: "ADD_PLAYER", player: { id: "host", name: "Mo", isHost: true } });
    hub.dispatch({ type: "ADD_PLAYER", player: { id: "gone", name: "Gus" } });
    const back = createHostHub({ initialState: hub.getState() });
    const byId = (id) => back.getState().players.find((p) => p.id === id);
    expect(byId("host").connected).toBe(true);
    expect(byId("gone").connected).toBe(false);
  });

  it("players can only send turn intents - never host actions", async () => {
    hub.dispatch({ type: "ADD_TEAM" }); hub.dispatch({ type: "ADD_TEAM" });
    hub.dispatch({ type: "ADD_WORDS", words: ["a", "b", "c", "d"] });
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello("ann"); b.hello("ben");
    await flush();
    a.send({ t: "intent", action: "START_GAME" });
    await flush();
    expect(hub.getState().phase).toBe("lobby");
    hub.dispatch({ type: "START_GAME" });
    for (const action of ["END_GAME", "FORCE_NEXT", "PLAY_AGAIN", "NEW_GAME", "SET_OPTIONS", "REMOVE_PLAYER"]) a.send({ t: "intent", action });
    await flush();
    expect(hub.getState().phase).toBe("ready");
    expect(hub.getState().turnNumber).toBe(1);
    expect(hub.getState().players).toHaveLength(2);
  });

  it("the turn recap reaches everyone only after the turn, and never holds the card in hand", async () => {
    hub.dispatch({ type: "ADD_TEAM" }); hub.dispatch({ type: "ADD_TEAM" });
    hub.dispatch({ type: "ADD_WORDS", words: ["a", "b", "c", "d", "e"] });
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello("ann"); b.hello("ben");
    await flush();
    hub.dispatch({ type: "START_GAME" });
    const up = hub.getState().teams[hub.getState().activeTeamIdx].id;
    const [giver, watcher] = hub.getState().players.find((p) => p.id === "ann").teamId === up ? [a, b] : [b, a];
    giver.send({ t: "intent", action: "CLAIM_AND_BEGIN" });
    await flush();
    const first = giver.view.word;
    giver.send({ t: "intent", action: "CORRECT" });
    await flush();
    expect(watcher.view.turnCount).toBe(1);   // watchers see the count…
    expect(watcher.view.lastTurn).toBeNull(); // …but no words while the turn runs
    expect(JSON.stringify(watcher.view)).not.toContain(JSON.stringify(giver.view.word));
    const inHand = giver.view.word;
    hub.dispatch({ type: "TICK", seconds: 999 });
    await flush();
    expect(watcher.view.phase).toBe("ready");
    expect(watcher.view.lastTurn.words).toEqual([first]);
    expect(watcher.view.lastTurn.words).not.toContain(inHand); // the leftover card stays secret
    expect(watcher.view.word).toBeNull();
  });

  it("attributes words to the contributor and reports it in the lobby", async () => {
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello("ann-cid"); b.hello("ben-cid");
    await flush();

    a.send({ t: "words", words: ["Braai", "Pap", "Vetkoek"] });
    b.send({ t: "words", words: ["Boerewors"] });
    await flush();

    const roster = Object.fromEntries(b.lobby.roster.map((p) => [p.name, p]));
    expect(roster.Ann.words).toBe(3);
    expect(roster.Ben.words).toBe(1);
    expect(b.lobby.wordsPerPlayer).toBeGreaterThan(0);
  });
});

describe("P2P host hub — in-game word privacy over the wire", () => {
  it("only the active clue-giver's device ever receives the word", async () => {
    const hub = createHostHub();
    const a = makeClient("Ann"), b = makeClient("Ben");
    hub.attach(a.hostSide); hub.attach(b.hostSide);
    a.hello(); b.hello();
    await flush();

    hub.dispatch({ type: "ADD_TEAM" });
    hub.dispatch({ type: "ADD_TEAM" });
    await flush();
    const [t1, t2] = hub.getState().teams;

    a.send({ t: "setTeam", teamId: t1.id });
    b.send({ t: "setTeam", teamId: t2.id });
    a.send({ t: "words", words: ["Braai", "Biltong", "Pap", "Vetkoek"] });
    await flush();

    hub.dispatch({ type: "START_GAME" });
    await flush();

    // whichever client is on the up team claims and begins
    const upTeamId = hub.getState().teams[hub.getState().activeTeamIdx].id;
    const giver = upTeamId === t1.id ? a : b;
    const watcher = giver === a ? b : a;

    giver.send({ t: "intent", action: "CLAIM_AND_BEGIN" });
    await flush();

    expect(giver.view.phase).toBe("play");
    expect(giver.view.word).toBeTruthy();      // the giver sees the slip
    expect(giver.view.canCorrect).toBe(true);
    expect(giver.view.nextWords.length).toBeGreaterThan(0); // and a lookahead buffer
    expect(watcher.view.word).toBeNull();       // the word never reaches anyone else
    expect(watcher.view.canCorrect).toBe(false);
    expect(watcher.view.nextWords).toEqual([]); // nor does the buffer

    // a CORRECT intent from the giver scores; from the watcher it is ignored
    const before = hub.getState().scores[upTeamId][0];
    watcher.send({ t: "intent", action: "CORRECT" });
    await flush();
    expect(hub.getState().scores[upTeamId][0]).toBe(before);

    giver.send({ t: "intent", action: "CORRECT" });
    await flush();
    expect(hub.getState().scores[upTeamId][0]).toBe(before + 1);
  });
});

describe("signaling handshake shape", () => {
  it("offer/answer codes survive the encode -> decode the peers exchange", () => {
    // What the client sends the host:
    const offer = { type: "offer", sdp: "v=0\r\no=- 1 2 IN IP4 0.0.0.0\r\n(offer)\r\n" };
    const joinCode = encode(offer);
    expect(decode(joinCode)).toEqual(offer);

    // What the host reads back to the client:
    const answer = { type: "answer", sdp: "v=0\r\no=- 3 4 IN IP4 0.0.0.0\r\n(answer)\r\n" };
    const replyCode = encode(answer);
    expect(decode(replyCode)).toEqual(answer);

    expect(joinCode).not.toBe(replyCode);
  });
});
