const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const newGameButton = document.getElementById("new-game");
const undoButton = document.getElementById("undo");
const gameOverElement = document.getElementById("game-over");
const finalScoreElement = document.getElementById("final-score");
const restartButton = document.getElementById("restart");
const storageMessage = document.getElementById("storage-message");
const cells = [];
let board = createEmptyBoard();
let score = 0;
let previousState = null;
let gameOver = false;

function createBoard() {
    boardElement.style.gridTemplateColumns = "repeat(" + GAME_SETTINGS.size + ", 1fr)";
    boardElement.style.gridTemplateRows = "repeat(" + GAME_SETTINGS.size + ", 1fr)";
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        const cellRow = [];
        for (let column = 0; column < GAME_SETTINGS.size; column++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            boardElement.append(cell);
            cellRow.push(cell);
        }
        cells.push(cellRow);
    }
}

function renderBoard() {
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        for (let column = 0; column < GAME_SETTINGS.size; column++) {
            const value = board[row][column];
            const cell = cells[row][column];
            cell.textContent = value === 0 ? "" : value;
            cell.style.backgroundColor = TILE_COLORS[value] ||
                "hsl(" + (Math.log2(value) * 37 % 360) + ", 50%, 35%)";
            cell.style.color = value >= 16 ? "#ffffff" : "#263442";
            cell.classList.toggle("cell-small", value >= 1024);
            cell.setAttribute("aria-label", value === 0 ? "Пустая клетка" : "Плитка " + value);
        }
    }

    scoreElement.textContent = score;
    undoButton.disabled = previousState === null || gameOver;
    gameOverElement.hidden = !gameOver;
    finalScoreElement.textContent = score;
}

function saveCurrentGame() {
    const saved = saveGame({ board: board, score: score, previousState: previousState });
    storageMessage.hidden = saved;
}

function startNewGame() {
    board = createEmptyBoard();
    score = 0;
    previousState = null;
    gameOver = false;
    for (let index = 0; index < GAME_SETTINGS.startTiles; index++) {
        addRandomTile(board);
    }
    renderBoard();
    saveCurrentGame();
}

function undoMove() {
    if (previousState === null || gameOver) {
        return;
    }
    board = previousState.board;
    score = previousState.score;
    previousState = null;
    renderBoard();
    saveCurrentGame();
}

function handleKeyDown(event) {
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction || event.ctrlKey || event.altKey || event.metaKey || gameOver) {
        return;
    }
    event.preventDefault();
    const result = moveBoard(board, direction);
    if (!result.changed) {
        return;
    }
    previousState = {
        board: board.map(function (row) {
            return row.slice();
        }),
        score: score
    };
    board = result.board;
    score += result.score;
    for (let index = 0; index < GAME_SETTINGS.tilesPerMove; index++) {
        addRandomTile(board);
    }
    gameOver = !hasAvailableMoves(board);
    if (gameOver) {
        previousState = null;
    }
    renderBoard();
    saveCurrentGame();
    if (gameOver) {
        restartButton.focus();
    }
}

createBoard();

const savedGame = loadGame();
if (savedGame) {
    board = savedGame.board;
    score = savedGame.score;
    gameOver = !hasAvailableMoves(board);
    previousState = gameOver ? null : savedGame.previousState;
    renderBoard();
    if (gameOver) {
        restartButton.focus();
    }
} else {
    startNewGame();
}

document.addEventListener("keydown", handleKeyDown);
newGameButton.addEventListener("click", startNewGame);
undoButton.addEventListener("click", undoMove);
restartButton.addEventListener("click", function () {
    startNewGame();
    newGameButton.focus();
});
