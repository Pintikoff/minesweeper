/** @format */

const width = 15;
const height = 15;

density = 0.12;
const bombs = Math.floor(width * height * density);

let bombsCords = [];
let cells = [];

let moves = 0;
let wins = 0;

let winCondition = height * width - bombs;
console.log(winCondition);

let gameActive = false;
let state = "Pause";

let seconds = 0;
let intervalId;

let emCells = 0;

const frame = document.querySelector(".frame");
const stats = frame.querySelector(".test");
const movesHtml = stats.getElementsByClassName("moves")[0];
let stateHtml = stats.getElementsByClassName("status")[0];
const timerHtml = stats.getElementsByClassName("seconds")[0];
let field = document.getElementById("field-js");
field.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
field.style.gridTemplateRows = `repeat(${height}, 1fr)`;

addEventListener("keydown", function (event) {
    if (event.key.toLowerCase() === "r") {
        fieldRemove();
        this.setTimeout(() => {
            restartGame();
        }, 1);
    }
});

function fieldRemove() {
    stopTimer();
    field.remove();
    field = null;
}

function fieldRender() {
    gameActive = true;
    stateHtml.textContent = "Pause";
    if (field === null) {
        field = document.createElement("div");
        field.classList.add("field");
        field.id = "field-js";
        frame.appendChild(field);
        field.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
        field.style.gridTemplateRows = `repeat(${height}, 1fr)`;
    }
    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            const cell = document.createElement("button");
            cell.classList.add("cell");
            field.appendChild(cell);
            cell.id = `${j + 1}-${i + 1}`;
            cells.push(cell);
        }
    }
}

function bombRender() {
    let i = 0;
    while (i < bombs) {
        widthCords = Math.floor(Math.random() * width) + 1;
        heightCords = Math.floor(Math.random() * height) + 1;

        let bombCords = `${widthCords}-${heightCords}`;
        if (!bombsCords.includes(bombCords)) {
            bombsCords.push(bombCords);
            i++;
        }
    }
}

//!!!
function clickHandler() {
    cells.forEach((cell) => {
        cell.addEventListener("click", function () {
            if (gameActive) {
                state = "PLAYING";
                stateHtml.textContent = state;
            }

            if (
                bombsCords.includes(cell.id) &&
                gameActive == true &&
                cell.innerHTML !== "P"
            ) {
                //lost
                loose();
            }

            if (cell.innerHTML != "P" && gameActive == true) {
                //+move
                console.log(cell.id);
                cell.classList.add("cell-remove");
                scan(cell);
                moves = moves + emCells;
                emCells = 0;
                cell.disabled = true;
                moves++;
                movesHtml.textContent = moves;
                winCheck();
                timer();
            } else return;
        });
    });

    cells.forEach((cell) => {
        cell.addEventListener("contextmenu", function (event) {
            if (cell.innerHTML === "" && gameActive == true) {
                if (cell.classList.contains("cell-remove")) {
                    return;
                }
                event.preventDefault();
                cell.innerHTML = "P";
            } else if (gameActive == true && cell.innerHTML === "P") {
                event.preventDefault();
                cell.innerHTML = "";
            } else return;
        });
    });
}

function scan(cell) {
    const id = cell.id;
    const parts = id.split("-");
    const x = parseInt(parts[0]);
    const y = parseInt(parts[1]);

    if (cell.classList.contains("opened")) return;

    let bombsInRadius = 0;
    let radius = [
        [`${x - 1}-${y + 1}`, `${x}-${y + 1}`, `${x + 1}-${y + 1}`],
        [`${x - 1}-${y}`, `${x + 1}-${y}`],
        [`${x - 1}-${y - 1}`, `${x}-${y - 1}`, `${x + 1}-${y - 1}`],
    ];

    radius.forEach((radiusRow) => {
        radiusRow.forEach((radiusCell) => {
            if (bombsCords.includes(radiusCell)) {
                bombsInRadius++;
            }
        });
    });

    cell.classList.add("opened");

    if (bombsInRadius != 0) {
        cell.innerHTML = bombsInRadius;
        switch (bombsInRadius) {
            case 1:
                cell.style.color = "cyan";
                break;
            case 2:
                cell.style.color = "#66c266";
                break;
            case 3:
                cell.style.color = "red";
                break;
            case 4:
                cell.style.color = "#ee88ff";
                break;
            case 5:
                cell.style.color = "yellow";
                break;
            case 6:
                cell.style.color = "blue";
                break;
            case 7:
                cell.style.color = "brown";
                break;
            case 8:
                cell.style.color = "black";
                break;
        }
    } else {
        cell.innerHTML = "";

        radius.forEach((radiusRows) => {
            radiusRows.forEach((radiusCell) => {
                const nextCell = document.getElementById(radiusCell);
                if (nextCell) {
                    scan(nextCell);
                    if (!nextCell.classList.contains("cell-remove")) {
                        nextCell.classList.add("cell-remove");
                        emCells++;
                    }
                }
            });
        });
    }
}

function timer() {
    if (intervalId) return;
    if (gameActive) {
        intervalId = setInterval(() => {
            seconds++;
            timerHtml.textContent = seconds;
        }, 1000);
    } else return;
}

function stopTimer() {
    clearInterval(intervalId);
    intervalId = null;
    seconds = 0;
}

function showBombs() {
    cells.forEach((cell) => {
        if (bombsCords.includes(cell.id)) {
            cell.classList.add("cell-bomb");
            cell.innerHTML = "o";
        }
    });
}

function winCheck() {
    if (moves >= winCondition) {
        state = "YOU WON!";
        stateHtml.textContent = state;
        stateHtml.style.color = "#64c065";
        gameActive = false;
        showBombs();
        stopTimer();
    }
}

function loose() {
    state = "YOU LOST!";
    stateHtml.textContent = state;
    stateHtml.style.color = "#ff7788";
    gameActive = false;
    showBombs();
    stopTimer();
}

function restartGame() {
    moves = 0;
    seconds = 0;
    emCells = 0;
    cells = [];
    bombsCords = [];
    fieldRender();
    bombRender();
    clickHandler();
    timerHtml.textContent = seconds;
    movesHtml.textContent = moves;
    stateHtml.style.color = "rgb(224, 224, 116)";
    winCondition = height * width - bombs;
}
function startGame() {
    fieldRender();
    clickHandler();
    bombRender();
}
startGame();
