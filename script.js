const NUM_PLAYERS = 4;

let state = {
  names: ["Player 1", "Player 2", "Player 3", "Player 4"],
  scores: [0, 0, 0, 0],
  target: 7,
  bids: [1, 1, 1, 1],
  marks: [null, null, null, null], // 'made' | 'missed'
  history: []
};

/* ---------- LOSER SOUND ---------- */
// Option 1: Local file (Recommended)
// Agar tumhare paas "sad trombone" ya "oh no" ka mp3 hai, to usko `sounds/loser.mp3` naam se repo mein daal do
// aur ye line uncomment karo:
// const loserAudio = new Audio("sounds/loser.mp3");

// Option 2: Online link (temporary agar file nahi hai)
const loserAudio = new Audio("https://www.myinstants.com/media/sounds/sad-trombone.mp3");
loserAudio.volume = 0.9;

function playLoserSound() {
  loserAudio.currentTime = 0;
  loserAudio.play().catch(() => {
    console.log("Sound block ho gaya — pehle page pe click karo");
  });
}

/* ---------- RENDER ---------- */
const $ = id => document.getElementById(id);

function renderScores() {
  const wrap = $("players");
  wrap.innerHTML = "";
  const min = Math.min(...state.scores);
  const max = Math.max(...state.scores);
  const target = parseInt($("targetScore").value) || 7;
  
  state.names.forEach((name, i) => {
    const div = document.createElement("div");
    // Highlight lowest score player (with loser class)
    const isLowest = state.scores[i] === min && state.history.length > 0 && state.scores[i] < max;
    // Highlight winner
    const isWinner = state.scores[i] >= target;
    div.innerHTML = `
      <div class="player-name" onclick="rename(${i})">${name}</div>
      <div class="player-score ${isLowest ? 'lowest' : ''} ${isWinner ? 'winner' : ''}">${state.scores[i]}</div>`;
    wrap.appendChild(div);
  });
}

function rename(i) {
  const n = prompt("Enter name:", state.names[i]);
  if (n && n.trim()) { state.names[i] = n.trim(); renderAll(); }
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
  const ready = state.marks.every(m => m !== null);
  $("addRoundBtn").disabled = !ready;
  $("roundLabel").textContent = `Round ${state.history.length + 1}`;
}

function changeBid(i, d) {
  state.bids[i] = Math.max(0, state.bids[i] + d);
  renderBids();
}
function mark(i, m) {
  state.marks[i] = state.marks[i] === m ? null : m;
  renderBids();
}

function renderHistory() {
  $("historyHead").innerHTML = "<th>Round</th>" +
    state.names.map(n => `<th>${n}</th>`).join("");
  $("historyBody").innerHTML = state.history.map((r, idx) =>
    `<tr><td>${idx + 1}</td>` + r.map(v =>
      `<td class="${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' + v : v}</td>`
    ).join("") + "</tr>").join("");
}

function renderAll() {
  renderScores(); renderBids(); renderHistory();
  checkLoser();
}

/* ---------- CHECK LOSER ---------- */
function checkLoser() {
  if (state.history.length === 0) return;
  const max = Math.max(...state.scores);
  const min = Math.min(...state.scores);
  const loser = state.scores.findIndex(s => s === min && s < max);
  if (loser !== -1) {
    playLoserSound();
    const banner = $("loserBanner");
    $("loserText").textContent = `${state.names[loser]} has the lowest score! 😭`;
    banner.classList.remove("hidden");
  }
}

/* ---------- ADD ROUND ---------- */
$("addRoundBtn").onclick = () => {
  const delta = state.marks.map((m, i) =>
    m === "made" ? state.bids[i] : -state.bids[i]
  );
  state.scores = state.scores.map((s, i) => s + delta[i]);
  state.history.push(delta);
  state.bids = [1, 1, 1, 1];
  state.marks = [null, null, null, null];
  renderAll();

  // 🏆 Winner check
  const target = parseInt($("targetScore").value) || 7;
  const winner = state.scores.findIndex(s => s >= target);
  if (winner !== -1) {
    $("winnerText").textContent = state.names[winner];
    $("winModal").classList.remove("hidden");
  }
};

/* ---------- WINNER MODAL ---------- */
window.closeWinModal = () => {
  $("winModal").classList.add("hidden");
};

/* ---------- LOSE
