const boardElement = document.getElementById("board");
const animationLayer = document.getElementById("animation-layer");
const cells = [];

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

function paintTile(element, value) {
    element.textContent = value === 0 ? "" : value;
    element.style.backgroundColor = TILE_COLORS[value] ||
        "hsl(" + (Math.log2(value) * 37 % 360) + ", 50%, 35%)";
    element.style.color = value >= 16 ? "#ffffff" : "#263442";
    element.classList.toggle("cell-small", value >= 1024);
}

function renderBoard(board, mergedCells = [], newCells = []) {
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        for (let column = 0; column < GAME_SETTINGS.size; column++) {
            const value = board[row][column];
            const cell = cells[row][column];
            cell.classList.remove("cell-merged", "cell-new");
            paintTile(cell, value);
            cell.setAttribute("aria-label", value === 0 ? "Пустая клетка" : "Плитка " + value);
        }
    }
    for (const cell of mergedCells) {
        cells[cell.row][cell.column].classList.add("cell-merged");
    }
    for (const cell of newCells) {
        cells[cell.row][cell.column].classList.add("cell-new");
    }
}

async function animateMove(moves) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }
    const boardRect = boardElement.getBoundingClientRect();
    const movingTiles = [];
    for (const move of moves) {
        const source = cells[move.from.row][move.from.column].getBoundingClientRect();
        const target = cells[move.to.row][move.to.column].getBoundingClientRect();
        const tile = document.createElement("div");
        tile.classList.add("moving-tile");
        paintTile(tile, move.value);
        tile.style.left = source.left - boardRect.left + "px";
        tile.style.top = source.top - boardRect.top + "px";
        tile.style.width = source.width + "px";
        tile.style.height = source.height + "px";
        tile.style.transitionDuration = GAME_SETTINGS.moveDuration + "ms";
        animationLayer.append(tile);
        movingTiles.push({ element: tile, x: target.left - source.left, y: target.top - source.top });
    }
    for (const row of cells) {
        for (const cell of row) {
            cell.classList.remove("cell-merged", "cell-new");
        }
    }
    boardElement.classList.add("is-animating");
    // Сначала браузер должен отрисовать плитки в исходных позициях.
    animationLayer.getBoundingClientRect();
    for (const tile of movingTiles) {
        tile.element.style.transform = "translate(" + tile.x + "px, " + tile.y + "px)";
    }
    await new Promise(function (resolve) {
        setTimeout(resolve, GAME_SETTINGS.moveDuration);
    });
    animationLayer.replaceChildren();
    boardElement.classList.remove("is-animating");
}
