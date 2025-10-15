// 获取DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreDisplay = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

// 游戏常量
const GRID_SIZE = 20;
let CANVAS_WIDTH = canvas.width;
let CANVAS_HEIGHT = canvas.height;
const INITIAL_SPEED = 150; // 初始速度（毫秒）
const MIN_SPEED = 50; // 最小速度限制

// 游戏变量
let snake = [];
let food = {};
let direction = '';
let nextDirection = '';
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameInterval = null;
let gameSpeed = INITIAL_SPEED;
let isPaused = false;
let isGameOver = false;

// 初始化游戏
highScoreDisplay.textContent = highScore;

// 初始化蛇
function initSnake() {
    const centerX = Math.floor(CANVAS_WIDTH / (2 * GRID_SIZE)) * GRID_SIZE;
    const centerY = Math.floor(CANVAS_HEIGHT / (2 * GRID_SIZE)) * GRID_SIZE;
    
    snake = [
        { x: centerX, y: centerY },
        { x: centerX - GRID_SIZE, y: centerY },
        { x: centerX - 2 * GRID_SIZE, y: centerY }
    ];
    
    direction = 'right';
    nextDirection = 'right';
}

// 生成食物
function generateFood() {
    // 确保食物不会出现在蛇身上
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * (CANVAS_WIDTH / GRID_SIZE)) * GRID_SIZE,
            y: Math.floor(Math.random() * (CANVAS_HEIGHT / GRID_SIZE)) * GRID_SIZE
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    food = newFood;
}

// 绘制蛇
function drawSnake() {
    snake.forEach((segment, index) => {
        if (index === 0) {
            // 蛇头
            ctx.fillStyle = '#4CAF50';
        } else {
            // 蛇身体
            ctx.fillStyle = '#8BC34A';
        }
        
        ctx.fillRect(segment.x, segment.y, GRID_SIZE, GRID_SIZE);
        
        // 添加边框
        ctx.strokeStyle = '#333';
        ctx.strokeRect(segment.x, segment.y, GRID_SIZE, GRID_SIZE);
    });
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = '#FF5722';
    ctx.fillRect(food.x, food.y, GRID_SIZE, GRID_SIZE);
    
    // 添加食物边框
    ctx.strokeStyle = '#C62828';
    ctx.strokeRect(food.x, food.y, GRID_SIZE, GRID_SIZE);
}

// 移动蛇
function moveSnake() {
    const head = { ...snake[0] };
    
    // 更新方向
    direction = nextDirection;
    
    // 根据方向移动蛇头
    switch (direction) {
        case 'up':
            head.y -= GRID_SIZE;
            break;
        case 'down':
            head.y += GRID_SIZE;
            break;
        case 'left':
            head.x -= GRID_SIZE;
            break;
        case 'right':
            head.x += GRID_SIZE;
            break;
    }
    
    // 将新的头部添加到蛇的前面
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        scoreDisplay.textContent = score;
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreDisplay.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // 生成新食物
        generateFood();
        
        // 随着分数增加，速度加快
        if (gameSpeed > MIN_SPEED) {
            gameSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - Math.floor(score / 100) * 5);
            if (gameInterval) {
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, gameSpeed);
            }
        }
    } else {
        // 如果没吃到食物，移除尾部
        snake.pop();
    }
}

// 检查游戏结束条件
function checkGameOver() {
    const head = snake[0];
    
    // 检查是否撞到墙壁
    if (head.x < 0 || head.x >= CANVAS_WIDTH || head.y < 0 || head.y >= CANVAS_HEIGHT) {
        return true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 绘制游戏画面
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制蛇和食物
    drawSnake();
    drawFood();
    
    // 如果游戏暂停，显示暂停文字
    if (isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }
}

// 游戏主循环
function gameLoop() {
    if (!isPaused && !isGameOver) {
        moveSnake();
        
        if (checkGameOver()) {
            endGame();
            return;
        }
    }
    
    draw();
}

// 开始游戏
function startGame() {
    if (isGameOver) {
        resetGame();
    }
    
    isPaused = false;
    isGameOver = false;
    
    // 更新按钮状态
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    gameOverScreen.style.display = 'none';
    
    // 启动游戏循环
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    gameInterval = setInterval(gameLoop, gameSpeed);
}

// 暂停/继续游戏
function togglePause() {
    if (isGameOver) return;
    
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? '继续' : '暂停';
}

// 结束游戏
function endGame() {
    isGameOver = true;
    clearInterval(gameInterval);
    
    // 更新UI
    pauseBtn.disabled = true;
    startBtn.disabled = false;
    finalScoreDisplay.textContent = score;
    gameOverScreen.style.display = 'block';
}

// 重置游戏
function resetGame() {
    score = 0;
    scoreDisplay.textContent = score;
    gameSpeed = INITIAL_SPEED;
    initSnake();
    generateFood();
}

// 处理键盘输入
function handleKeyPress(e) {
    const key = e.key;
    
    // 防止蛇直接反向移动
    switch (key) {
        case 'ArrowUp':
            if (direction !== 'down') {
                nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
            if (direction !== 'up') {
                nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
            if (direction !== 'right') {
                nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
            if (direction !== 'left') {
                nextDirection = 'right';
            }
            break;
        case ' ': // 空格键暂停/继续
            e.preventDefault(); // 防止页面滚动
            if (!isGameOver) {
                togglePause();
            }
            break;
    }
}

// 获取Canvas尺寸的函数
function updateCanvasSize() {
    CANVAS_WIDTH = canvas.width;
    CANVAS_HEIGHT = canvas.height;
}

// 添加虚拟按钮事件监听器
function setupVirtualButtons() {
    const controlBtns = document.querySelectorAll('.control-btn');
    controlBtns.forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault(); // 防止触摸事件的默认行为
            const direction = btn.getAttribute('data-direction');
            handleDirectionChange(direction);
        });
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const direction = btn.getAttribute('data-direction');
            handleDirectionChange(direction);
        });
    });
}

// 处理方向变更
function handleDirectionChange(newDirection) {
    if (isGameOver) return;
    
    // 防止蛇直接反向移动
    switch (newDirection) {
        case 'up':
            if (direction !== 'down') {
                nextDirection = 'up';
            }
            break;
        case 'down':
            if (direction !== 'up') {
                nextDirection = 'down';
            }
            break;
        case 'left':
            if (direction !== 'right') {
                nextDirection = 'left';
            }
            break;
        case 'right':
            if (direction !== 'left') {
                nextDirection = 'right';
            }
            break;
    }
}

// 窗口大小变化时重新调整游戏
window.addEventListener('resize', () => {
    updateCanvasSize();
    if (!isGameOver && !isPaused) {
        // 重新绘制以适应新尺寸
        draw();
    }
});

// 事件监听器
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', startGame);
window.addEventListener('keydown', handleKeyPress);

// 设置虚拟按钮
setupVirtualButtons();

// 等待Canvas尺寸确定后初始化游戏
window.addEventListener('load', () => {
    updateCanvasSize();
    initSnake();
    generateFood();
    draw();
});

// 禁用页面滚动，提供更好的移动体验
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });

// 优化触摸事件处理
const controlBtns = document.querySelectorAll('.control-btn');
controlBtns.forEach(btn => {
    // 添加触摸反馈
    btn.addEventListener('touchstart', () => {
        btn.style.transform = 'scale(0.95)';
    });
    btn.addEventListener('touchend', () => {
        btn.style.transform = 'scale(1)';
    });
    btn.addEventListener('touchcancel', () => {
        btn.style.transform = 'scale(1)';
    });
});