let state = {
  names: ["Player 1", "Player 2", "Player 3", "Player 4"],
  scores: [0, 0, 0, 0],
  bids: [1, 1, 1, 1],
  marks: [null, null, null, null],
  history: []
};

/* ---------- LOSER SOUND ---------- */
const loserAudio = new Audio("loser.mp3"); // apni mp3 file ka naam
loserAudio.volume = 0.9;

function playLoserSound() {
  loserAudio.currentTime = 0;
  loserAudio.play().catch(() => {});
}

const $ = id => document.getElementById(id);

/* ---------- ADD / REMOVE PLAYERS ---------- */
function addPlayer() {
  if (state.names.length >= 8) { alert("Max 8 players!"); return; }
  state.names.push("Player " + (state.names.length + 1));
  state.scores.push(0);
  state.bids.push(1);
  state.marks.push(null);
  renderAll();
}

function removePlayer(i) {
  if (state.names.length <= 2) { alert("Minimum 2 players chahiye!"); return; }
  if (!confirm(`Remove ${state.names[i]}?`)) return;
  state.names.splice(i, 1);
  state.scores.splice(i, 1);
  state.bids.splice(i, 1);
  state.marks.splice(i, 1);
  state.history.forEach(r => r.splice(i, 1)); // us player ke purane scores bhi hat jayenge
  renderAll();
}

function rename(i) {
  const n = prompt("Enter name:", state.names[i]);
  if (n && n.trim()) { state.names[i] = n.trim(); renderAll(); }
}

/* ---------- RENDER ---------- */
function renderScores() {
  const wrap = $("players");
  wrap.innerHTML = "";
  const min = Math.min(...state.scores);
  const max = Math.max(...state.scores);

  state.names.forEach((name, i) => {
    const div = document.createElement("div");
    const isLowest = state.scores[i] === min && state.history.length > 0 && state.scores[i] < max;
    div.innerHTML = `
      <div class="player-name" onclick="rename(${i})">${name}
        <span class="remove-x" onclick="event.stopPropagation(); removePlayer(${i})">✕</span>
      </div>
      <div class="player-score ${isLowest ? 'lowest' : ''}">${state.scores[i]}</div>`;
    wrap.appendChild(div);
  });

  // Add Player button
  const addBtn = document.createElement("div");
  addBtn.className = "add-player";
  addBtn.innerHTML = `<button onclick="addPlayer()">+ Add Player</button>`;
  wrap.appendChild(addBtn);
}

function renderBids() {
  const wrap = $("bidRows");
  wrap.innerHTML = "";
  state.names.forEach((name, i) => {
    const row = document.createElement("div");
    row.className = "bid-row";
    row.innerHTML = `
      <strong>${name}</strong>
      <div class="bid-controls">
        <div class="stepper">
          <button onclick="changeBid(${i},-1)">−</button>
          <span>${state.bids[i]}</span>
          <button onclick="changeBid(${i},1)">+</button>
        </div>
        <button class="mark-btn ${state.marks[i]==='made'?'active-made':''}"
                onclick="mark(${i},'made')">Made</button>
        <button class="mark-btn ${state.marks[i]==='missed'?'active-missed':''}"
                onclick="mark(${i},'missed')">Missed</button>
      </div>`;
    wrap.appendChild(row);
  });
  $("addRoundBtn").disabled = !state.marks.every(m => m !== null);
  $("roundLabel").textContent = `Round ${state.history.length + 1}`;
}

function changeBid(i, d) { state.bids[i] = Math.max(0, state.bids[i] + d); renderBids(); }
function mark(i, m) { state.marks[i] = state.marks[i] === m ? null : m; renderBids(); }

function renderHistory() {
  $("historyHead").innerHTML = "<th>Round</th>" +
    state.names.map(n => `<th>${n}</th>`).join("");
  $("historyBody").innerHTML = state.history.map((r, idx) =>
    `<tr><td>${idx + 1}</td>` + r.map(v =>
      `<td class="${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' + v : v}</td>`
    ).join("") + "</tr>").join("");
}

function renderAll() { renderScores(); renderBids(); renderHistory(); checkLoser(); }

/* ---------- LOSER CHECK (sirf active players mein se) ---------- */
function checkLoser() {
  if (state.history.length === 0 || state.names.length < 2) return;
  const max = Math.max(...state.scores);
  const min = Math.min(...state.scores);
  if (min === max) return; // sab barabar hain to koi haara nahi
  const loser = state.scores.findIndex(s => s === min);
  playLoserSound();
  $("loserText").textContent = `${state.names[loser]} has the lowest score! 😭`;
  $("loserBanner").classList.remove("hidden");
}

/* ---------- ADD ROUND ---------- */
$("addRoundBtn").onclick = () => {
  const delta = state.marks.map((m, i) => m === "made" ? state.bids[i] : -state.bids[i]);
  state.scores = state.scores.map((s, i) => s + delta[i]);
  state.history.push(delta);
  state.bids = state.bids.map(() => 1);
  state.marks = state.marks.map(() => null);
  renderAll();

  const target = parseInt($("targetScore").value) || 7;
  const winner = state.scores.findIndex(s => s >= target);
  if (winner !== -1) {
    $("winnerText").textContent = state.names[winner];
    $("winModal").classList.remove("hidden");
  }
};

window.closeWinModal = () => $("winModal").classList.add("hidden");
window.hideLoserBanner = () => $("loserBanner").classList.add("hidden");

$("undoBtn").onclick = () => {
  if (state.history.length === 0) return;
  const last = state.history.pop();
  state.scores = state.scores.map((s, i) => s - last[i]);
  renderAll();
};

$("newGameBtn").onclick = () => {
  if (!confirm("Start a new game?")) return;
  state.scores = state.scores.map(() => 0);
  state.bids = state.bids.map(() => 1);
  state.marks = state.marks.map(() => null);
  state.history = [];
  renderAll();
};

$("shareBtn").onclick = () => {
  const text = state.names.map((n, i) => `${n}: ${state.scores[i]}`).join("\n");
  navigator.clipboard.writeText(text).then(() => alert("Scores copied!"));
};

renderAll();
