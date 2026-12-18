// TODO: ?import { Point } from './Point.js';

const ColorsDefault = ["#83BCD4", "#A4D1E0", "#B1DEE0", "#D6F7D2", "#BEE8B7", "#89AAC0", "#66CDAA" ];
const ColorsBlue =    ["#66CCCC", "#66BBCC", "#66AACC", "#6699CC", "#6688CC", "#6677CC", "#6666CC"];
const ColorCount = 10; // colors made up for a game
const MinColorDistance = 160; // colors closer than this look too similar, see Rgb.distance
const MaxColorReplacements = 1000; // usually about 35 are enough

class Rgb
{
    r=0;
    g=0;
    b=0;
    static fromColor(color)
    {
        if (color.length != 7)
            throw Error(color + " not a valid RGB color");
        
        let result = new Rgb();
        color = color.replace("#", "");

        result.r = parseInt(color.substring(0, 2), 16);
        result.g = parseInt(color.substring(2, 4), 16);
        result.b = parseInt(color.substring(4, 6), 16);
        return result; 
    }
    toColor()
    {
        return "#"  + this.r.toString(16).padStart(2, "0") 
                    + this.g.toString(16).padStart(2, "0") 
                    + this.b.toString(16).padStart(2, "0");
    }

    static multiplyComponent(component, multiplier)
    {
        if (multiplier == 1)
            return multiplier;
        if (multiplier < 1)
            return Math.floor(component*multiplier); 
        else
            return 255 - Math.floor((255 - component)/multiplier);
    }
    

    multiply(multiplier)
    {
        //let initial = this.toColor();

        this.r = Rgb.multiplyComponent(this.r, multiplier);
        this.g = Rgb.multiplyComponent(this.g, multiplier);
        this.b = Rgb.multiplyComponent(this.b, multiplier);

        //console.log("multiply ", initial, " -> ", this.toColor());
    }

    static multiplyColor(color, multiplier)
    {
        let rgb = Rgb.fromColor(color);
        rgb.multiply(multiplier);
        return rgb.toColor();
    }

    brightness()
    {
        return 0.299*this.r + 0.587*this.g + 0.114*this.b;
    }

    // How different two colors look ("redmean", cheaper than a real color space and close enough)
    distance(other)
    {
        const red = (this.r + other.r) / 2;
        const dr = this.r - other.r;
        const dg = this.g - other.g;
        const db = this.b - other.b;
        return Math.sqrt((2 + red/256)*dr*dr + 4*dg*dg + (2 + (255 - red)/256)*db*db);
    }

    static random()
    {
        let result = new Rgb();
        result.r = Math.floor(Math.random() * 0xFF);
        result.g = Math.floor(Math.random() * 0xFF);
        result.b = Math.floor(Math.random() * 0xFF);
        return result;
    }
};

function randomVisibleRgb()
{
    let rgb;
    do
        rgb = Rgb.random();
    while (rgb.brightness() < 100 || rgb.brightness() > 220); // hard to see on the dark or the light page
    return rgb;
}

// Random colors that are easy to tell apart, because shapes fall through their own color:
// picks them all, then replaces any that is too close to an earlier one until none is
function randomColors(count)
{
    for (;;)
    {
        const colors = Array.from({ length: count }, randomVisibleRgb);
        const isTooClose = (i) => colors.slice(0, i).some((other) => colors[i].distance(other) < MinColorDistance);
        let i = 1;
        let replaced = 0;
        while (i < count && replaced < MaxColorReplacements)
        {
            if (isTooClose(i))
            {
                colors[i] = randomVisibleRgb();
                ++replaced;
            }
            else
                ++i;
        }
        if (i == count)
            return colors.map((rgb) => rgb.toColor());
        // the earlier colors left no room for the rest, so start over
    }
}

const Palettes = { default: ColorsDefault, blue: ColorsBlue, random: randomColors(ColorCount) };
var Colors = Palettes.random;

function chooseColor()
{
    return Colors[Math.floor(Math.random() * Colors.length)];
};

class Point
{
    x=0;
    y=0;
    constructor(x, y)
    {
        this.x=x;
        this.y=y;
    }

    add(other)
    {
        return new Point(this.x + other.x, this.y + other.y);
    }

    move(other)
    {
        this.x = this.x + other.x;
        this.y = this.y + other.y;
    }
    clone()
    {
        return new Point(this.x, this.y)
    }
}

class Shape
{
    constructor(datas)
    {
        this.datas = []
        for (let data of datas)
        {
            let dataCopy = [];
            for (let point of data)
                dataCopy.push(point.clone());
            this.datas.push(dataCopy);
        }
        this.dataIndex = 0;
        this.color = "yellow";
    }

    move (direction)
    {
        for (let data of this.datas)
            for (let point of data)
                point.move(direction);
    }

    data()
    {
        return this.datas[this.dataIndex];
    }

    draw(ctx)
    {
        for (let point of this.data())
        {
            drawItem(ctx, point, this.color);
        }
    }

    clone()
    {
        let res = new Shape(this.datas);
        res.dataIndex = this.dataIndex;
        res.color = this.color;
        return res;
    }

    rotateLeft()
    {
        this.dataIndex++;
        if (this.dataIndex >= this.datas.length)
            this.dataIndex = 0;
    }

    rotateRight()
    {
        this.dataIndex--;
        if (this.dataIndex < 0)
            this.dataIndex = this.datas.length-1;
    }
}

// Makes a shape with all its turns from a drawing in a square box
function drawnShape(...rows)
{
    const size = rows.length;
    const top = rows.findIndex((row) => row.includes("#")); // the shape appears at the top of the board
    const left = Math.floor((size - 1) / 2);
    const turns = [];
    let turn = rows;
    do
    {
        const data = [];
        for (let y = 0; y < size; ++y)
            for (let x = 0; x < size; ++x)
                if (turn[y][x] == "#")
                    data.push(new Point(x - left, y - top));
        turns.push(data);
        turn = turn.map((_, y) => turn.map((_, x) => turn[size - 1 - x][y]).join(""));
    }
    while (turn.join() != rows.join()); // until it looks the same again
    return new Shape(turns);
}

const Shapes3 = [drawnShape("...", "###", "..."),
                 drawnShape("#.", "##")];
// Not drawn, because the zigzags and the long bar have 2 turns here and would get 4
const Shapes4 = [new Shape([[new Point(0,0),  new Point(1, 0), new Point(0, 1), new Point(1, 1)]]),                
                new Shape([[new Point(-1,0), new Point(0, 0), new Point(0, 1), new Point(1, 1)],        
                           [new Point(1,0), new Point(0, 1), new Point(1, 1), new Point(0, 2)]]),
                new Shape([[new Point(-1,1), new Point(0, 0), new Point(0, 1), new Point(1, 0)],
                           [new Point(0,0), new Point(0, 1), new Point(1, 1), new Point(1, 2)]]),
                new Shape([[new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(1, 1)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(-1, 1)],
                           [new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(-1, -1)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(1, -1)]]),
                new Shape([[new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(-1, 1)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(-1, -1)],
                           [new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(1, -1)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(1, 1)]]),
                 new Shape([[new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(0, 1)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(-1, 0)],
                           [new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(0, -1)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(1, 0)]]),
                 new Shape([[new Point(-1,0), new Point(0, 0), new Point(1, 0), new Point(2, 0)],
                           [new Point(0,-1), new Point(0, 0), new Point(0, 1), new Point(0, 2)]])];
// Shapes that can't be turned into their mirror image come in both versions
const Shapes5 = [drawnShape("###", "##.", "..."), drawnShape("###", ".##", "..."),
                 drawnShape("#..", "#..", "###"),
                 drawnShape("#.#", "###", "..."),
                 drawnShape("....", "###.", "..##", "...."), drawnShape("....", ".###", "##..", "...."),
                 drawnShape("#..", "##.", ".##"),
                 drawnShape("##.", ".#.", ".##"), drawnShape(".##", ".#.", "##.")];
const ShapesBySize = [Shapes3, Shapes4, Shapes5]; // every size comes up equally often
const BoardSize = new Point( 12, 22 );
var Scale = 10;
const BaseScale = 25; // block decoration sizes are designed for 25px cells
const EmptyColor = "white";

class Item
{
     constructor(ctx, start)
     {
         this.ctx = ctx;
         this.start = start;
     }

    clear()
    {
        this.ctx.clearRect(
            this.start.x * Scale,
            this.start.y * Scale,
            Scale,
            Scale);
    }

    fill(margin, color)
    {
        const k = Scale / BaseScale;
        this.ctx.fillStyle = color;
        this.ctx.fillRect(
            this.start.x * Scale+margin*k,
            this.start.y * Scale+margin*k,
            Scale-2*margin*k,
            Scale-2*margin*k);
    }

    roundShifted(margin, radius, color, fill, shift)
    {
        const k = Scale / BaseScale;
        this.ctx.lineWidth = k;
        this.ctx.beginPath();
        this.ctx.roundRect(
            this.start.x * Scale + (margin + shift.x)*k,
            this.start.y * Scale + (margin + shift.y)*k,
            Scale-2*margin*k,
            Scale-2*margin*k,
            radius*k);
        this.ctx.fillStyle = color;
        this.ctx.strokeStyle = color;
        if (fill)
        {
            this.ctx.fill();
        }
        else 
        {
            this.ctx.stroke();
        }
    }

    round(margin, radius, color, fill)
    {
        this.roundShifted(margin, radius, color, fill, new Point(0,0));
    }

    blink(color)
    {
        this.roundShifted(10, 2, Rgb.multiplyColor(color, 2), true, new Point(-3, -3));
    }

}

function drawItemSimplest(item, color)
{
    let margin = 1;
    item.round(margin, 3, color, true)
    item.blink(color);
}

function drawItemGrad(item, color, mult)
{
    let margin = 1;
    const roundSize = 3;
    item.round(margin, roundSize, color, true);

    for (; margin < 6; ++margin)
    {
        let rgb = Rgb.fromColor(color);        
        rgb.multiply(1 + margin*mult);
        item.round(margin, roundSize, rgb.toColor(), true);
    }
}

function drawItemGradDark(item, color)
{
    drawItemGrad(item, color, -0.07);
}

function drawItemGradLight(item, color)
{
    drawItemGrad(item, color, 0.3);
}

function drawItemRound(item, color)
{
    const roundSize = 3;
    const margin = 2;
  
    item.round(margin, roundSize, color, false);
    item.round(margin+2, roundSize, color, true);

    item.blink(color);
}

var drawItemImpl = drawItemRound;
function drawItem(ctx, start, color)
{
    let item = new Item(ctx, start);

    if (color == EmptyColor)
    {
        item.clear();
        return;
    }
    //drawItemSimplest(ctx, start, color);
    drawItemImpl(item, color);
}

function drawItemShadow(item, color)
{
    let margin = 3;
    //item.roundShifted(margin, 3, Rgb.multiplyColor(color, 0.5), true, new Point(1, 1));
    item.roundShifted(margin, 3, "#888888", true, new Point(1, 1));
    item.roundShifted(margin, 3, color, true, new Point(-1, -1));
    item.blink(color);
}




class Board
{
    constructor(size)
    {
        this.size = size;
        this.data = Array(size.y);
        for (let y = 0; y < this.size.y; ++y)
            this.data[y] = Array(size.x).fill(EmptyColor);
        this.score = 0;
    }

    getData(point)
    {
        return this.data[point.y][point.x]
    }
    setData(point, color)
    {
        this.data[point.y][point.x] = color;
    }
    draw(ctx)
    {
        ctx.clearRect(
            0,
            0,
            this.size.x*Scale,
            this.size.y*Scale);
        this.drawGrid(ctx);

        for (let y = 0; y < this.size.y; ++y)
        {
            for (let x = 0; x < this.size.x; ++x)
            {                
                let point = new Point(x, y);                 
                let color = this.getData(point);
                if (color == EmptyColor)
                    continue;
                drawItem(ctx, point, color);
            }
        }
    }
    
    // Tiny dots at the cell corners show which columns a shape is above
    drawGrid(ctx)
    {
        const dot = 2;
        ctx.fillStyle = getComputedStyle(ctx.canvas).getPropertyValue("--grid"); // follows the light or dark mode
        for (let y = 1; y < this.size.y; ++y)
            for (let x = 1; x < this.size.x; ++x)
                ctx.fillRect(x*Scale - dot/2, y*Scale - dot/2, dot, dot);
    }

    isOnBoard(point)
    {
        return point.x >= 0 && point.x < this.size.x &&
               point.y >= 0 && point.y < this.size.y;
    }

    // A shape is stopped by the walls, the floor and squares of other colors.
    // It passes through squares of its own color and merges with them where it lands.
    hasIntersections(shape)
    {
        for (let point of shape.data())
        {
            if (point.x < 0 || point.x >= this.size.x || point.y >= this.size.y)
                return true;
            if (point.y < 0) // above the top is free
                continue;
            const color = this.getData(point);
            if (color != EmptyColor && color != shape.color)
                return true;
        }
        return false;
    }

    isFull(line)
    {
        for (let color of line)
           if(color == EmptyColor)
               return false;
        return true;
    }
    apply(shape)
    {
        for (let point of shape.data())
        {
            if(!this.isOnBoard(point))
                continue;
            this.setData(point, shape.color);
        }
        for (let y = this.size.y-1; y >=0; --y)
        {
            if (!this.isFull(this.data[y]))
                continue;
            this.data.splice(y, 1);
            this.data.unshift(Array(this.size.x).fill(EmptyColor));
            this.score++;
            y++;
        }
    }
}

class Game
{
    constructor(ctx)
    {
        this.ctx = ctx;
        this.board = new Board(BoardSize);
        this.createShare();
        this.ended = false;
    }

    draw()
    {
        this.board.draw(this.ctx)
        this.shape.draw(this.ctx);
    }

    createShare()
    {
        const shapes = ShapesBySize[Math.floor(Math.random() * ShapesBySize.length)];
        this.shape = shapes[Math.floor(Math.random() * shapes.length)].clone();
        this.shape.color = chooseColor();
        this.shape.move(new Point(Math.floor(BoardSize.x / 2) - 1, 0));
        this.shapeId = Symbol(); // moving replaces this.shape, the id stays
    }

    rotate(direction)
    {
        let copy = this.shape.clone();
        if (direction)
            copy.rotateLeft(); 
        else
            copy.rotateRight(); 
        if (this.board.hasIntersections(copy))
            return;
        this.shape = copy;
        this.draw();
    }

    move(direction)
    {
        if (this.ended)
            return false;
        let copy = this.shape.clone();
        copy.move(direction);
        if (this.board.hasIntersections(copy))
           return false;
        this.shape = copy;
        this.draw();
        return true;
    }

    update()
    {
        if (this.ended)
            return;
        if (this.move(new Point(0, 1)))
            return;
        this.board.apply(this.shape);
        this.createShare(); // TODO: check before
        if (this.board.hasIntersections(this.shape))
            this.ended = true; // the end
        this.draw();
    }
}
const Styles = { simple: drawItemSimplest, dark: drawItemGradDark, light: drawItemGradLight,
                 round: drawItemRound, shadow: drawItemShadow };
const Actions = {
    rotate: () => game.rotate(true),
    left:   () => game.move(new Point(-1, 0)),
    right:  () => game.move(new Point(1, 0)),
    down:   () => game.move(new Point(0, 1)),
    drop:   () => { while (game.move(new Point(0, 1))) {} },
};
const KeyBindings = {
    ArrowUp: ["action", "rotate"], ArrowLeft: ["action", "left"], ArrowRight: ["action", "right"],
    ArrowDown: ["action", "down"], Space: ["action", "drop"],
    KeyD: ["palette", "default"], KeyB: ["palette", "blue"], KeyR: ["palette", "random"],
    Digit1: ["style", "simple"], Digit2: ["style", "dark"], Digit3: ["style", "light"],
    Digit4: ["style", "round"], Digit5: ["style", "shadow"],
};

var game = null;
var ctx = null;
var timer = null;
var shownLevel = 1;
var baseLevel = 1; // speed picked with the slider or set for the next round
var baseScore = 0; // lines already cleared when it was set
var roundsEnded = 0;
var roundEndTime = 0; // same clock as event.timeStamp

const LinesPerLevel = 5;
const MaxLevel = 10;
const RoundSpeedDrop = 2; // the next round starts this much slower
const RestartDelay = 500; // ms the end screen ignores Space, so a drop meant for the game doesn't skip it

const QuickTouch = 300; // ms; a longer touch is a drag, not a tap or a drop swipe
const TapDistance = 10; // px the finger may slip during a tap
const DropDistance = 40; // px of a quick swipe down that drops the shape

// Shown in turn when a round ends; \u00a0 keeps the answer on one line on narrow boards
const RoundEndings = [
    { title: "Game over? Not\u00a0today!",   button: "Next round" },
    { title: "The end? As\u00a0if!",         button: "Keep going" },
    { title: "Full board? No\u00a0problem!", button: "Clear it" },
    { title: "Done already? No\u00a0way!",   button: "Next round" },
    { title: "That was getting good!",  button: "Keep rolling" },
];

function currentLevel()
{
    return Math.min(MaxLevel, baseLevel + Math.floor((game.board.score - baseScore) / LinesPerLevel));
}

// 1000ms per row at level 1, down to ~100ms at level 10
function tickDelay(level)
{
    return Math.round(1000 * Math.pow(0.775, level - 1));
}

function setPalette(name)
{
    Colors = Palettes[name];
    game.draw();
}

function setStyle(name)
{
    drawItemImpl = Styles[name];
    game.draw();
}

// The game keeps speeding up from the picked speed
function setSpeed(level)
{
    baseLevel = level;
    baseScore = game.board.score;
    shownLevel = level;
    updateStatus();
}

function toggleSpeedSlider(open)
{
    document.getElementById("speedSlider").hidden = !open;
    document.getElementById("speed").classList.toggle("open", open);
    document.getElementById("level").setAttribute("aria-expanded", open);
}

function setupSpeedSlider()
{
    const slider = document.getElementById("speedSlider");
    let byPointer = false;
    slider.addEventListener("input", () => setSpeed(Number(slider.value)));
    slider.addEventListener("pointerdown", () => { byPointer = true; });
    slider.addEventListener("keydown", (e) => {
        byPointer = false;
        e.stopPropagation(); // arrows move the slider here, not the shape
        if (e.code == "Enter" || e.code == "Escape")
            toggleSpeedSlider(false);
    });
    // Hide once the mouse or finger is released, so the keys go back to the game
    for (let type of ["change", "click"])
        slider.addEventListener(type, () => {
            if (byPointer)
                toggleSpeedSlider(false);
        });
}

// A touch screen has no hover: a tap on the "?" opens the help note, the next tap anywhere closes it
function setupHelp()
{
    const help = document.getElementById("help");
    const mark = document.getElementById("helpMark");
    document.addEventListener("pointerdown", (e) => {
        const opens = e.pointerType != "mouse" && e.target == mark && !help.classList.contains("open");
        help.classList.toggle("open", opens);
    });
}

function runCommand(kind, name)
{
    if (kind == "action")
    {
        if (!game.ended)
            Actions[name]();
    }
    else if (kind == "palette")
        setPalette(name);
    else if (kind == "style")
        setStyle(name);
    else if (kind == "command" && name == "next-round")
        startRound();
    else if (kind == "command" && name == "speed")
        toggleSpeedSlider(document.getElementById("speedSlider").hidden);
}

// Tap to rotate, drag to move the shape cell by cell, swipe down quickly to drop it
function setupTouch()
{
    const canvas = document.getElementById("mainCanvas");
    let touch = null;

    canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType == "mouse" || touch) // one finger at a time
            return;
        touch = { id: e.pointerId, startX: e.clientX, startY: e.clientY, startTime: e.timeStamp,
                  x: e.clientX, y: e.clientY, // where the last step was made
                  shapeId: game.shapeId };
    });

    // A touch controls only the shape it began with, so the next one isn't moved by accident
    const isActive = (e) => e.pointerId == touch?.id && touch.shapeId == game.shapeId;

    const release = (e) => {
        if (e.pointerId == touch?.id)
            touch = null;
    };

    canvas.addEventListener("pointermove", (e) => {
        if (!isActive(e))
            return;
        const dx = e.clientX - touch.x;
        const dy = e.clientY - touch.y;
        const sideways = Math.abs(dx) > Math.abs(dy);
        const distance = sideways ? Math.abs(dx) : dy;
        const steps = Math.floor(distance / Scale);
        if (steps < 1)
            return;
        for (let i = 0; i < steps; ++i)
            runCommand("action", !sideways ? "down" : dx < 0 ? "left" : "right");
        // Keep the rest of the distance, but forget the drift along the other axis
        touch.x = e.clientX - (sideways ? dx % Scale : 0);
        touch.y = e.clientY - (sideways ? 0 : dy % Scale);
    });

    canvas.addEventListener("pointerup", (e) => {
        if (isActive(e) && e.timeStamp - touch.startTime < QuickTouch)
        {
            const dx = Math.abs(e.clientX - touch.startX);
            const dy = e.clientY - touch.startY;
            if (Math.max(dx, Math.abs(dy)) < TapDistance)
                runCommand("action", "rotate");
            else if (dy >= DropDistance && dy > 2 * dx)
                runCommand("action", "drop");
        }
        release(e);
    });
    canvas.addEventListener("pointercancel", release);
}

function updateStatus()
{
    const level = currentLevel();
    document.getElementById("score").textContent = game.board.score;

    const button = document.getElementById("level");
    button.textContent = level;
    button.setAttribute("aria-label", `Speed ${level}, change`);
    document.getElementById("speedSlider").value = level;

    if (level > shownLevel)
    {
        button.classList.remove("level-up");
        void button.offsetWidth; // restart the animation
        button.classList.add("level-up");
    }
    shownLevel = level;
}

// Fits the board into the available space and keeps it sharp on HiDPI screens
function resizeBoard()
{
    const canvas = document.getElementById("mainCanvas");
    const column = canvas.closest(".board-column");
    const box = canvas.closest(".game-box");

    const chrome = box.offsetHeight - canvas.clientHeight; // status line + canvas border
    const chromeWidth = box.offsetWidth - canvas.clientWidth;
    const top = box.getBoundingClientRect().top + window.scrollY;
    const availableHeight = window.innerHeight - top - chrome - 16;
    const availableWidth = column.clientWidth - chromeWidth;

    Scale = Math.max(12, Math.floor(Math.min(availableWidth / BoardSize.x, availableHeight / BoardSize.y)));

    const dpr = window.devicePixelRatio || 1;
    canvas.width = BoardSize.x * Scale * dpr;
    canvas.height = BoardSize.y * Scale * dpr;
    canvas.style.width = BoardSize.x * Scale + "px";
    canvas.style.height = BoardSize.y * Scale + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (game)
        game.draw();
}

// Shows the result and sets the next round's speed, which can still be changed with the slider
function endRound()
{
    const level = currentLevel();
    const ending = RoundEndings[roundsEnded % RoundEndings.length];
    document.getElementById("endTitle").textContent = ending.title;
    document.getElementById("nextRound").textContent = ending.button;
    document.getElementById("finalScore").textContent = game.board.score;
    document.getElementById("finalLevel").textContent = level;
    document.getElementById("overlay").hidden = false;
    roundsEnded++;
    roundEndTime = performance.now();
    setSpeed(Math.max(1, level - RoundSpeedDrop));
}

// Starts with an empty board; the cleared lines add up over the rounds
function startRound()
{
    if (timer)
        window.clearTimeout(timer);
    const total = game ? game.board.score : 0;
    game = new Game(ctx);
    game.board.score = total;
    document.getElementById("overlay").hidden = true;
    game.draw();
    updateStatus();
    scheduleTick();
}

// The delay is recalculated every row, so the game speeds up as lines are cleared
function scheduleTick()
{
    timer = window.setTimeout(() => {
            game.update();
            if (game.ended)
                return endRound();
            updateStatus();
            scheduleTick();
        }, tickDelay(currentLevel()));
}

function main()
{
    ctx = document.getElementById("mainCanvas").getContext("2d");
    resizeBoard();
    window.addEventListener("resize", resizeBoard);

    startRound();
    setStyle("round");
    setupSpeedSlider();
    setupTouch();
    setupHelp();

    document.addEventListener("click", (e) => {
        const button = e.target.closest("button");
        if (!button)
            return;
        runCommand("command", button.dataset.command);
        const slider = document.getElementById("speedSlider");
        if (button.id == "level" && !slider.hidden && e.detail == 0) // opened from the keyboard
            slider.focus();
        else
            button.blur(); // keep Space/arrows for the game, not the focused button
    });

    document.addEventListener("keydown", (e) => {
        const binding = KeyBindings[e.code];
        if (!binding || e.ctrlKey || e.metaKey || e.altKey) // leave Ctrl+R etc. to the browser
            return;
        e.preventDefault();
        if (game.ended && e.code == "Space") // on the end screen Space starts the next round
        {
            if (!e.repeat && e.timeStamp - roundEndTime >= RestartDelay)
                startRound();
            return;
        }
        runCommand(...binding);
    });
}
