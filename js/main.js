const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const cells = [];
let board = createEmptyBoard();
let score = 0;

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
}

function handleKeyDown(event) {
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction || event.ctrlKey || event.altKey || event.metaKey) {
        return;
    }
    event.preventDefault();
    const result = moveBoard(board, direction);
    if (!result.changed) {
        return;
    }
    board = result.board;
    score += result.score;
    for (let index = 0; index < GAME_SETTINGS.tilesPerMove; index++) {
        addRandomTile(board);
    }
    renderBoard();
}

createBoard();

for (let index = 0; index < GAME_SETTINGS.startTiles; index++) {
    addRandomTile(board);
}

renderBoard();
document.addEventListener("keydown", handleKeyDown);
