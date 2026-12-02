const scoreElement = document.getElementById("score");
const newGameButton = document.getElementById("new-game");
const undoButton = document.getElementById("undo");
const recordsButton = document.getElementById("records");
const gameOverElement = document.getElementById("game-over");
const boardContainer = document.getElementById("board-container");
const finalScoreElement = document.getElementById("final-score");
const restartButton = document.getElementById("restart");
const storageMessage = document.getElementById("storage-message");
const recordForm = document.getElementById("record-form");
const playerName = document.getElementById("player-name");
const resultMessage = document.getElementById("result-message");
const mobileControls = document.getElementById("mobile-controls");
const directionButtons = mobileControls.querySelectorAll("button");
const recordsDialog = document.getElementById("records-dialog");
const recordsBody = document.getElementById("records-body");
const emptyRecords = document.getElementById("empty-records");
const recordsTable = document.getElementById("records-table-wrap");
let board = createEmptyBoard();
let score = 0;
let previousState = null;
let gameOver = false;
let isAnimating = false;
let resultSaved = false;
let gameId = "";

function createGameId() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
}

function updateInterface() {
    scoreElement.textContent = score;
    undoButton.disabled = previousState === null || gameOver;
    gameOverElement.hidden = !gameOver || isAnimating;
    boardContainer.classList.toggle("is-finished", gameOver && !isAnimating);
    finalScoreElement.textContent = score;
    recordForm.hidden = resultSaved;
    if (resultSaved) {
        resultMessage.textContent = "Ваш рекорд сохранен.";
    }
    mobileControls.hidden = gameOver || recordsDialog.open;
}

function saveCurrentGame() {
    const saved = saveGame({
        board: board,
        score: score,
        previousState: previousState,
        gameId: gameId,
        resultSaved: resultSaved
    });
    storageMessage.hidden = saved;
}

function startNewGame() {
    if (isAnimating) {
        return;
    }
    board = createEmptyBoard();
    score = 0;
    previousState = null;
    gameOver = false;
    resultSaved = false;
    gameId = createGameId();
    playerName.value = "";
    resultMessage.textContent = "";
    for (let index = 0; index < GAME_SETTINGS.startTiles; index++) {
        addRandomTile(board);
    }
    renderBoard(board);
    updateInterface();
    saveCurrentGame();
}

function undoMove() {
    if (previousState === null || gameOver || isAnimating || recordsDialog.open) {
        return;
    }
    board = previousState.board;
    score = previousState.score;
    previousState = null;
    renderBoard(board);
    updateInterface();
    saveCurrentGame();
}

async function playMove(direction) {
    if (gameOver || isAnimating || recordsDialog.open) {
        return;
    }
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
    const newCells = [];
    for (let index = 0; index < GAME_SETTINGS.tilesPerMove; index++) {
        const cell = addRandomTile(board);
        if (cell) {
            newCells.push(cell);
        }
    }
    gameOver = !hasAvailableMoves(board);
    if (gameOver) {
        previousState = null;
    }
    isAnimating = true;
    updateInterface();
    saveCurrentGame();
    await animateMove(result.moves);
    isAnimating = false;
    renderBoard(board, result.mergedCells, newCells);
    updateInterface();
    if (gameOver) {
        playerName.focus();
    }
}

function handleKeyDown(event) {
    const direction = KEY_DIRECTIONS[event.key];
    const tag = event.target.tagName;
    if (!direction || event.ctrlKey || event.altKey || event.metaKey || gameOver ||
        recordsDialog.open || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
    }
    event.preventDefault();
    playMove(direction);
}

function renderRecords() {
    const records = loadRecords();
    recordsBody.replaceChildren();
    emptyRecords.hidden = records.length !== 0;
    recordsTable.hidden = records.length === 0;
    for (const record of records) {
        const row = document.createElement("tr");
        const nameCell = document.createElement("td");
        const scoreCell = document.createElement("td");
        const dateCell = document.createElement("td");
        nameCell.textContent = record.name;
        scoreCell.textContent = record.score;
        dateCell.textContent = new Date(record.date).toLocaleString("ru-RU", {
            dateStyle: "short",
            timeStyle: "short"
        });
        row.append(nameCell, scoreCell, dateCell);
        recordsBody.append(row);
    }
}

function saveResult(event) {
    event.preventDefault();
    if (!gameOver || resultSaved) {
        return;
    }
    const name = playerName.value.trim();
    if (name.length === 0 || name.length > GAME_SETTINGS.nameLimit) {
        resultMessage.textContent = "Введите имя от 1 до " + GAME_SETTINGS.nameLimit + " символов.";
        playerName.focus();
        return;
    }
    const records = loadRecords();
    if (!records.some(function (record) { return record.gameId === gameId; })) {
        records.push({ name: name, score: score, date: new Date().toISOString(), gameId: gameId });
    }
    if (!saveRecords(records)) {
        resultMessage.textContent = "Не удалось сохранить результат. Попробуйте ещё раз.";
        return;
    }
    resultSaved = true;
    updateInterface();
    saveCurrentGame();
    restartButton.focus();
}

createBoard();
playerName.maxLength = GAME_SETTINGS.nameLimit;

const savedGame = loadGame();
if (savedGame) {
    board = savedGame.board;
    score = savedGame.score;
    gameOver = !hasAvailableMoves(board);
    previousState = gameOver ? null : savedGame.previousState;
    gameId = savedGame.gameId || createGameId();
    resultSaved = gameOver && (savedGame.resultSaved || loadRecords().some(function (record) {
        return record.gameId === gameId;
    }));
    renderBoard(board);
    updateInterface();
    saveCurrentGame();
    if (gameOver) {
        if (resultSaved) {
            restartButton.focus();
        } else {
            playerName.focus();
        }
    }
} else {
    startNewGame();
}

document.addEventListener("keydown", handleKeyDown);
newGameButton.addEventListener("click", startNewGame);
undoButton.addEventListener("click", undoMove);
recordForm.addEventListener("submit", saveResult);
restartButton.addEventListener("click", function () {
    startNewGame();
    newGameButton.focus();
});
for (const button of directionButtons) {
    button.addEventListener("click", function () {
        playMove(button.dataset.direction);
    });
}
recordsButton.addEventListener("click", function () {
    if (isAnimating) {
        return;
    }
    renderRecords();
    recordsDialog.showModal();
    updateInterface();
});
document.getElementById("close-records").addEventListener("click", function () {
    recordsDialog.close();
});
recordsDialog.addEventListener("close", updateInterface);
