// ---------- Core game state (2D board, "" empty) ----------
class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
    this.whichPlayer = "X";
    this.winner = null;   // "X" | "O" | "draw" | null
    this.over = false;
    this.history = [];    // stack of {row, col, player}
    this.started = false;
  }

  makeMove(row, col) {
    if (this.over) return false;
    if (this.board[row][col] !== "") return false;

    const player = this.whichPlayer;
    this.board[row][col] = player;
    this.history.push({ row, col, player });

    const result = this.evaluate();
    if (result) {
      this.winner = result;
      this.over = true;
    } else {
      this.whichPlayer = player === "X" ? "O" : "X";
    }
    return true;
  }

  // Returns "X" | "O" | "draw" | null
  evaluate() {
    const b = this.board;
    for (let i = 0; i < 3; i++) {
      if (b[i][0] && b[i][0] === b[i][1] && b[i][1] === b[i][2]) return b[i][0];
      if (b[0][i] && b[0][i] === b[1][i] && b[1][i] === b[2][i]) return b[0][i];
    }
    if (b[0][0] && b[0][0] === b[1][1] && b[1][1] === b[2][2]) return b[0][0];
    if (b[0][2] && b[0][2] === b[1][1] && b[1][1] === b[2][0]) return b[0][2];
    if (b.every((row) => row.every((c) => c !== ""))) return "draw";
    return null;
  }

  undo() {
    if (this.history.length === 0) return false;
    const { row, col, player } = this.history.pop();
    this.board[row][col] = "";
    this.whichPlayer = player;
    this.winner = null;
    this.over = false;
    return true;
  }

  clone() {
    const g = new GameState();
    g.board = this.board.map((r) => [...r]);
    g.whichPlayer = this.whichPlayer;
    g.winner = this.winner;
    g.over = this.over;
    g.history = this.history.map((h) => ({ ...h }));
    g.started = this.started;
    return g;
  }

  // ---------- Board conversion for BFS/DFS ----------
  // Flat array with lowercase "x"/"o" and null empty (matches testingbfsdfs.js)
  toFlat() {
    return this.board.flat().map((c) => (c === "" ? null : c.toLowerCase()));
  }

  static fromFlat(flat) {
    const g = new GameState();
    g.board = [
      [flat[0] || "", flat[1] || "", flat[2] || ""],
      [flat[3] || "", flat[4] || "", flat[5] || ""],
      [flat[6] || "", flat[7] || "", flat[8] || ""],
    ].map((row) => row.map((c) => (c ? c.toUpperCase() : "")));
    g.whichPlayer = getNextPlayerFlat(flat).toUpperCase();
    g.started = true;
    return g;
  }
}

// ---------- Helpers matching testingbfsdfs.js ----------
function getNextState(board, player) {
  const states = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      const next = [...board];
      next[i] = player;
      states.push(next);
    }
  }
  return states;
}

function getNextPlayerFlat(board) {
  const x = board.filter((c) => c === "x").length;
  const o = board.filter((c) => c === "o").length;
  return x === o ? "x" : "o";
}

function isGameOverFlat(board) {
  const wins = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  const winner = wins.some(
    ([a, b, c]) => board[a] != null && board[a] === board[b] && board[b] === board[c]
  );
  return winner || board.every((c) => c !== null);
}

// ---------- BFS / DFS (visit-counting, no debug printing) ----------
function bfs(startBoard) {
  const queue = [startBoard];
  const visited = new Set();
  let head = 0;
  let visitedCount = 0;
  let terminalCount = 0;

  while (head < queue.length) {
    const board = queue[head++];
    const key = JSON.stringify(board);
    if (visited.has(key)) continue;
    visited.add(key);
    visitedCount++;

    if (isGameOverFlat(board)) {
      terminalCount++;
      continue;
    }
    const player = getNextPlayerFlat(board);
    queue.push(...getNextState(board, player));
  }
  return { visitedCount, terminalCount };
}

function dfs(startBoard) {
  const stack = [startBoard];
  const visited = new Set();
  let visitedCount = 0;
  let terminalCount = 0;

  while (stack.length > 0) {
    const board = stack.pop();
    const key = JSON.stringify(board);
    if (visited.has(key)) continue;
    visited.add(key);
    visitedCount++;

    if (isGameOverFlat(board)) {
      terminalCount++;
      continue;
    }
    const player = getNextPlayerFlat(board);
    stack.push(...getNextState(board, player));
  }
  return { visitedCount, terminalCount };
}

// ---------- Computer opponent (minimax, plays O) ----------
function minimax(game, isMaximizing, depth) {
  const result = game.evaluate();
  if (result === "O") return 10 - depth;
  if (result === "X") return depth - 10;
  if (result === "draw") return 0;

  let best = isMaximizing ? -Infinity : Infinity;
  const player = isMaximizing ? "O" : "X";

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (game.board[r][c] !== "") continue;
      game.board[r][c] = player;
      const score = minimax(game, !isMaximizing, depth + 1);
      game.board[r][c] = "";
      best = isMaximizing ? Math.max(best, score) : Math.min(best, score);
    }
  }
  return best;
}

function bestMoveForO(game) {
  let bestScore = -Infinity;
  let move = null;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (game.board[r][c] !== "") continue;
      game.board[r][c] = "O";
      const score = minimax(game, false, 0);
      game.board[r][c] = "";
      if (score > bestScore) {
        bestScore = score;
        move = { row: r, col: c };
      }
    }
  }
  return move;
}

// ---------- UI ----------
const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const runBfsBtn = document.getElementById("runBfsBtn");
const runDfsBtn = document.getElementById("runDfsBtn");
const undoBtn = document.getElementById("undoBtn");
const hintBtn = document.getElementById("hintBtn");
const aiToggle = document.getElementById("aiToggle");
const searchResultEl = document.getElementById("searchResult");
const scoreXEl = document.getElementById("scoreX");
const scoreOEl = document.getElementById("scoreO");
const scoreDrawEl = document.getElementById("scoreDraw");

let game = new GameState();
const scores = { X: 0, O: 0, draw: 0 };

function renderBoard() {
  const cells = boardEl.querySelectorAll("td");
  cells.forEach((td) => {
    const r = Number(td.dataset.row);
    const c = Number(td.dataset.col);
    td.textContent = game.board[r][c];
    td.classList.remove("hint");
  });
}

function updateStatus() {
  if (!game.started) {
    statusEl.textContent = "Press Start to play";
    return;
  }
  if (game.over) {
    if (game.winner === "draw") statusEl.textContent = "It's a draw!";
    else statusEl.textContent = `${game.winner} wins!`;
  } else {
    statusEl.textContent = `${game.whichPlayer}'s turn`;
  }
}

function updateControls() {
  const canPlay = game.started && !game.over;
  undoBtn.disabled = !canPlay || game.history.length === 0;
  hintBtn.disabled = !canPlay || (aiToggle.checked && game.whichPlayer === "O");
  runBfsBtn.disabled = !game.started;
  runDfsBtn.disabled = !game.started;
  startBtn.disabled = game.started;
}

function refresh() {
  renderBoard();
  updateStatus();
  updateControls();
}

function recordScore() {
  if (!game.over) return;
  if (game.winner === "draw") scores.draw++;
  else scores[game.winner]++;
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function applyMove(row, col) {
  if (!game.started || game.over) return false;
  const ok = game.makeMove(row, col);
  if (!ok) return false;

  if (game.over) recordScore();
  refresh();

  // AI reply
  if (game.started && !game.over && aiToggle.checked && game.whichPlayer === "O") {
    setTimeout(() => {
      const move = bestMoveForO(game);
      if (move) {
        game.makeMove(move.row, move.col);
        if (game.over) recordScore();
        refresh();
      }
    }, 200);
  }
  return true;
}

// Board click
boardEl.addEventListener("click", (e) => {
  const td = e.target.closest("td");
  if (!td) return;
  if (!game.started) return;
  if (game.over) return; // no clicks after game ends
  if (aiToggle.checked && game.whichPlayer === "O") return;

  const r = Number(td.dataset.row);
  const c = Number(td.dataset.col);
  applyMove(r, c);
});

// Start
startBtn.addEventListener("click", () => {
  game = new GameState();
  game.started = true;
  searchResultEl.textContent = "";
  refresh();
});

// Restart
restartBtn.addEventListener("click", () => {
  game = new GameState();
  game.started = true;
  searchResultEl.textContent = "";
  refresh();
});

// Undo (one move; if AI is on and it's X's turn, undo two plies)
undoBtn.addEventListener("click", () => {
  if (!game.started) return;
  game.undo();
  if (aiToggle.checked && game.whichPlayer === "O" && game.history.length > 0) {
    game.undo();
  }
  refresh();
});

// Hint
hintBtn.addEventListener("click", () => {
  if (!game.started || game.over) return;
  if (aiToggle.checked && game.whichPlayer === "O") return;

  const clone = game.clone();
  let move = null;

  if (game.whichPlayer === "O") {
    move = bestMoveForO(clone);
  } else {
    // X hint: use minimax to pick best for X
    let best = -Infinity;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (clone.board[r][c] !== "") continue;
        clone.board[r][c] = "X";
        const score = minimax(clone, false, 0);
        clone.board[r][c] = "";
        if (score > best) { best = score; move = { row: r, col: c }; }
      }
    }
  }

  if (move) {
    const td = boardEl.querySelector(`td[data-row="${move.row}"][data-col="${move.col}"]`);
    td.classList.add("hint");
  }
});

// BFS / DFS on the current board
function runSearch(kind) {
  if (!game.started) return;
  const flat = game.toFlat();
  const fn = kind === "bfs" ? bfs : dfs;
  const t0 = performance.now();
  const { visitedCount, terminalCount } = fn(flat);
  const ms = (performance.now() - t0).toFixed(1);
  searchResultEl.textContent =
    `${kind.toUpperCase()}: visited ${visitedCount} unique board states ` +
    `(${terminalCount} terminal), took ${ms} ms`;
}

runBfsBtn.addEventListener("click", () => runSearch("bfs"));
runDfsBtn.addEventListener("click", () => runSearch("dfs"));

// Initial render
refresh();
