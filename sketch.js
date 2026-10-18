const TILE_SIZE = 30;

// 1: 壁, 0: 通路
const mapData = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const ROWS = mapData.length;
const COLS = mapData[0].length;

let player;
let ghosts = [];
let dots = [];

let gameScale = 1;
let offsetX = 0;
let offsetY = 0;

let ghostImageCache = {};

function getGhostImage(path) {
    if (!path) return null;
    if (ghostImageCache[path] === undefined) {
        ghostImageCache[path] = loadImage(path, () => {}, () => {
            ghostImageCache[path] = null;
        });
    }
    return ghostImageCache[path] || null;
}

function preload() {
    for (let studentName in GhostRegistry) {
        let config = GhostRegistry[studentName];
        if (config.img) {
            getGhostImage(config.img);
        }
    }
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    updateLayout();

    player = new Entity(5, 9, color(255, 255, 0));

    // GhostRegistryに登録された全員のAIを読み込んでゴーストを生成
    for (let studentName in GhostRegistry) {
        let config = GhostRegistry[studentName];
        let count = config.count || 1;
        for (let i = 0; i < count; i++) {
            let displayName = count > 1 ? `${studentName} ${i + 1}` : studentName;
            ghosts.push(new Ghost(
                displayName,
                config.logic,
                color(config.color || 'red'),
                config.img
            ));
        }
    }

    initLevel();
}

function updateLayout() {
    let gameW = COLS * TILE_SIZE;
    let gameH = ROWS * TILE_SIZE;
    gameScale = min(windowWidth / gameW, windowHeight / gameH);
    offsetX = (windowWidth - gameW * gameScale) / 2;
    offsetY = (windowHeight - gameH * gameScale) / 2;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    updateLayout();
}

function initLevel() {
    dots = [];
    // 新しい四隅の位置 (1,1) (15,1) (1,19) (15,19) あたり
    dots.push({ px: 8 * TILE_SIZE + TILE_SIZE / 2, py: 10 * TILE_SIZE + TILE_SIZE / 2 });
    dots.push({ px: 1 * TILE_SIZE + TILE_SIZE / 2, py: 1 * TILE_SIZE + TILE_SIZE / 2 });
    dots.push({ px: 15 * TILE_SIZE + TILE_SIZE / 2, py: 1 * TILE_SIZE + TILE_SIZE / 2 });
    dots.push({ px: 1 * TILE_SIZE + TILE_SIZE / 2, py: 19 * TILE_SIZE + TILE_SIZE / 2 });
    dots.push({ px: 15 * TILE_SIZE + TILE_SIZE / 2, py: 18 * TILE_SIZE + TILE_SIZE / 2 });

    // プレイヤーの初期位置を中央付近 (8, 16) に調整
    player.px = 8 * TILE_SIZE + TILE_SIZE / 2;
    player.py = 16 * TILE_SIZE + TILE_SIZE / 2;
    player.gx = 8;
    player.gy = 16;
    player.pathQueue = [];
    player.dir = '';

    // 敵の出現場所をプレイヤーから10マス以上離れた場所からランダムに選ぶ
    let possibleSpawns = [];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (mapData[r][c] === 0) {
                let d = dist(c, r, player.gx, player.gy);
                if (d >= 10) {
                    possibleSpawns.push({ x: c, y: r });
                }
            }
        }
    }

    for (let g of ghosts) {
        let spawn = possibleSpawns.length > 0
            ? possibleSpawns[Math.floor(Math.random() * possibleSpawns.length)]
            : { x: 8, y: 3 }; // 万が一候補がない場合のフォールバック

        g.gx = spawn.x;
        g.gy = spawn.y;
        g.px = g.gx * TILE_SIZE + TILE_SIZE / 2;
        g.py = g.gy * TILE_SIZE + TILE_SIZE / 2;
        g.dir = '';
    }
}

function draw() {
    background(0);

    push();
    translate(offsetX, offsetY);
    scale(gameScale);

    drawMap();

    fill(255, 180, 180);
    noStroke();
    for (let i = dots.length - 1; i >= 0; i--) {
        let d = dots[i];
        circle(d.px, d.py, 10);
        if (dist(player.px, player.py, d.px, d.py) < TILE_SIZE / 2) {
            dots.splice(i, 1);
        }
    }

    player.update(null);
    player.drawPath();
    player.draw();

    for (let g of ghosts) {
        g.update(player);
        g.draw();
        if (dist(player.px, player.py, g.px, g.py) < TILE_SIZE * 0.7) {
            fill(255, 0, 0);
            textSize(32);
            textAlign(CENTER, CENTER);
            text("GAME OVER", (COLS * TILE_SIZE) / 2, (ROWS * TILE_SIZE) / 2);
            noLoop();
        }
    }

    if (dots.length === 0) {
        fill(0, 255, 0);
        textSize(32);
        textAlign(CENTER, CENTER);
        text("GAME CLEAR!", (COLS * TILE_SIZE) / 2, (ROWS * TILE_SIZE) / 2);
        noLoop();
    }

    pop();
}

function drawMap() {
    fill(0, 0, 200);
    noStroke();
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (mapData[y][x] === 1) {
                rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            }
        }
    }
}

function mousePressed() { handleInput(mouseX, mouseY); }
function touchStarted() { handleInput(mouseX, mouseY); return false; }

function handleInput(mx, my) {
    let scaledX = (mx - offsetX) / gameScale;
    let scaledY = (my - offsetY) / gameScale;
    setTarget(scaledX, scaledY);
}

function setTarget(tx, ty) {
    let targetX = floor(tx / TILE_SIZE);
    let targetY = floor(ty / TILE_SIZE);
    if (targetX < 0 || targetX >= COLS || targetY < 0 || targetY >= ROWS) return;
    if (mapData[targetY][targetX] === 1) return;

    // 現在の開始地点（ノード）を決定
    let startX = player.gx;
    let startY = player.gy;

    // すでに移動中の場合は、その移動先のノードを開始点とする
    if (player.dir !== '') {
        if (player.dir === 'UP') startY--;
        if (player.dir === 'DOWN') startY++;
        if (player.dir === 'LEFT') startX = (startX - 1 + COLS) % COLS;
        if (player.dir === 'RIGHT') startX = (startX + 1) % COLS;
    }

    // 足元をクリックした場合は停止
    if (startX === targetX && startY === targetY) {
        player.pathQueue = [];
        return;
    }

    let newPath = findShortestPath(startX, startY, targetX, targetY);
    if (newPath.length > 0) {
        player.pathQueue = newPath;
    }
}

function findShortestPath(startX, startY, targetX, targetY) {
    let queue = [{ x: startX, y: startY, path: [] }];
    let visited = Array(ROWS).fill().map(() => Array(COLS).fill(false));
    visited[startY][startX] = true;

    const moves = [
        { dx: 0, dy: -1, dir: 'UP' },
        { dx: 0, dy: 1, dir: 'DOWN' },
        { dx: -1, dy: 0, dir: 'LEFT' },
        { dx: 1, dy: 0, dir: 'RIGHT' }
    ];

    while (queue.length > 0) {
        let curr = queue.shift();
        if (curr.x === targetX && curr.y === targetY) return curr.path;

        for (let move of moves) {
            let nx = curr.x + move.dx;
            let ny = curr.y + move.dy;
            if (nx < 0) nx = COLS - 1;
            if (nx >= COLS) nx = 0;
            if (ny >= 0 && ny < ROWS && mapData[ny][nx] === 0 && !visited[ny][nx]) {
                visited[ny][nx] = true;
                queue.push({ x: nx, y: ny, path: [...curr.path, move.dir] });
            }
        }
    }
    return [];
}

class Entity {
    constructor(gx, gy, col) {
        this.gx = gx;
        this.gy = gy;
        this.px = gx * TILE_SIZE + TILE_SIZE / 2;
        this.py = gy * TILE_SIZE + TILE_SIZE / 2;
        this.col = col;
        this.speed = 1;
        this.dir = '';
        this.pathQueue = [];
    }

    getValidDirections(x, y) {
        let valid = [];
        if (y > 0 && mapData[y - 1][x] === 0) valid.push('UP');
        if (y < ROWS - 1 && mapData[y + 1][x] === 0) valid.push('DOWN');
        if (mapData[y][(x - 1 + COLS) % COLS] === 0) valid.push('LEFT');
        if (mapData[y][(x + 1) % COLS] === 0) valid.push('RIGHT');
        return valid;
    }

    update(playerRef) {
        let isAtNode = (this.px % TILE_SIZE === TILE_SIZE / 2 && this.py % TILE_SIZE === TILE_SIZE / 2);

        if (isAtNode) {
            this.gx = floor(this.px / TILE_SIZE);
            this.gy = floor(this.py / TILE_SIZE);
            let validDirs = this.getValidDirections(this.gx, this.gy);

            if (this instanceof Ghost) {
                let chosenDir = this.aiFunc(this.gx, this.gy, playerRef.gx, playerRef.gy, validDirs);
                if (validDirs.includes(chosenDir)) {
                    this.dir = chosenDir;
                } else {
                    this.dir = ''; // 行けない場合や指定がない場合はその場で停止
                }
            } else {
                if (this.pathQueue.length > 0) {
                    let nextMove = this.pathQueue.shift();
                    this.dir = validDirs.includes(nextMove) ? nextMove : '';
                } else {
                    this.dir = '';
                }
            }
        }

        if (this.dir === 'UP') this.py -= this.speed;
        if (this.dir === 'DOWN') this.py += this.speed;
        if (this.dir === 'LEFT') this.px -= this.speed;
        if (this.dir === 'RIGHT') this.px += this.speed;

        if (this.px < 0) this.px += (COLS * TILE_SIZE);
        if (this.px >= (COLS * TILE_SIZE)) this.px -= (COLS * TILE_SIZE);
    }

    drawPath() {
        if (this.pathQueue.length === 0 && this.dir === '') return;

        push();
        stroke(255, 255, 255, 120); // 半透明の白
        strokeWeight(2);
        noFill();
        drawingContext.setLineDash([5, 5]);

        // 現在のピクセル位置からスタート
        let lastPx = this.px;
        let lastPy = this.py;

        let curGx = this.gx;
        let curGy = this.gy;

        // 1. 移動中の場合は、まず次のノードまで線を引く
        if (this.dir !== '') {
            if (this.dir === 'UP') curGy--;
            if (this.dir === 'DOWN') curGy++;
            if (this.dir === 'LEFT') curGx = (curGx - 1 + COLS) % COLS;
            if (this.dir === 'RIGHT') curGx = (curGx + 1) % COLS;

            let nextPx = curGx * TILE_SIZE + TILE_SIZE / 2;
            let nextPy = curGy * TILE_SIZE + TILE_SIZE / 2;

            if (Math.abs(nextPx - lastPx) < (COLS * TILE_SIZE) / 2) {
                line(lastPx, lastPy, nextPx, nextPy);
            }
            lastPx = nextPx;
            lastPy = nextPy;
        }

        // 2. 残りの予定パスを辿る
        for (let dir of this.pathQueue) {
            if (dir === 'UP') curGy--;
            if (dir === 'DOWN') curGy++;
            if (dir === 'LEFT') curGx = (curGx - 1 + COLS) % COLS;
            if (dir === 'RIGHT') curGx = (curGx + 1) % COLS;

            let nextPx = curGx * TILE_SIZE + TILE_SIZE / 2;
            let nextPy = curGy * TILE_SIZE + TILE_SIZE / 2;

            if (Math.abs(nextPx - lastPx) < (COLS * TILE_SIZE) / 2) {
                line(lastPx, lastPy, nextPx, nextPy);
            }
            lastPx = nextPx;
            lastPy = nextPy;
        }

        drawingContext.setLineDash([]);
        pop();
    }

    draw() {
        fill(this.col);
        noStroke();
        circle(this.px, this.py, TILE_SIZE * 0.8);
    }
}

class Ghost extends Entity {
    constructor(name, aiFunc, col, imgPath = null) {
        super(5, 5, col);
        this.name = name;
        this.aiFunc = aiFunc;
        this.imgPath = imgPath;
    }

    draw() {
        // imgプロパティが指定されている場合は画像を描画
        if (this.imgPath) {
            let targetImg = getGhostImage(this.imgPath);
            if (targetImg) {
                let size = TILE_SIZE * 0.9;
                push();
                imageMode(CENTER);
                image(targetImg, this.px, this.py, size, size);
                pop();
                return;
            }
        }

        // img未指定時は従来通りの描画（丸）
        super.draw();
    }
}
