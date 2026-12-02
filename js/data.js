const GAME_SETTINGS = {
    size: 4,
    startTiles: 2,
    tilesPerMove: 1,
    tileValues: [2, 4],
    storageKey: "2048-game",
    recordsKey: "2048-records",
    recordLimit: 10,
    nameLimit: 20,
    moveDuration: 160
};

const KEY_DIRECTIONS = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down"
};

const TILE_COLORS = {
    0: "#c6cfd7",
    2: "#e4edf5",
    4: "#c5d9ed",
    8: "#9cbfe0",
    16: "#527eaa",
    32: "#3e6696",
    64: "#405397",
    128: "#645094",
    256: "#804b91",
    512: "#994b7a",
    1024: "#a34b5b",
    2048: "#a35c24"
};
