// Canvas setup
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game variables
const gameState = {
    isRunning: false,
    gameStarted: false,
    playerScore: 0,
    computerScore: 0
};

// Paddle properties
const paddleWidth = 10;
const paddleHeight = 80;

// Player paddle
const player = {
    x: 15,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 6,
    mouseY: canvas.height / 2
};

// Computer paddle
const computer = {
    x: canvas.width - paddleWidth - 15,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    speed: 4.5
};

// Ball properties
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 8,
    dx: 5,
    dy: 5,
    speed: 5
};

// Keyboard input handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        if (!gameState.gameStarted) {
            gameState.gameStarted = true;
            gameState.isRunning = true;
            resetBall(true);
        } else if (gameState.isRunning) {
            gameState.isRunning = false;
        } else {
            gameState.isRunning = true;
        }
    }

    if (e.key.toLowerCase() === 'r') {
        resetGame();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse input handling
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    player.mouseY = e.clientY - rect.top;
});

// Update player paddle position
function updatePlayer() {
    // Mouse control (primary)
    player.y = player.mouseY - player.height / 2;

    // Keyboard control (arrow keys or W/S)
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] || keys['s'] || keys['S']) {
        player.y += player.speed;
    }

    // Clamp player paddle within canvas
    if (player.y < 0) {
        player.y = 0;
    }
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
}

// Update computer paddle position (AI)
function updateComputer() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;

    // Simple AI: follow the ball
    if (computerCenter < ballCenter - 35) {
        computer.y += computer.speed;
    } else if (computerCenter > ballCenter + 35) {
        computer.y -= computer.speed;
    }

    // Clamp computer paddle within canvas
    if (computer.y < 0) {
        computer.y = 0;
    }
    if (computer.y + computer.height > canvas.height) {
        computer.y = canvas.height - computer.height;
    }
}

// Update ball position
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top and bottom collision
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy = -ball.dy;
        // Keep ball in bounds
        if (ball.y - ball.radius < 0) {
            ball.y = ball.radius;
        } else {
            ball.y = canvas.height - ball.radius;
        }
    }

    // Paddle collisions
    if (
        ball.x - ball.radius < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + player.height
    ) {
        ball.dx = -ball.dx;
        ball.x = player.x + player.width + ball.radius;

        // Add spin based on where ball hits paddle
        const collidePoint = ball.y - (player.y + player.height / 2);
        collidePoint / (player.height / 2);
        ball.dy = (collidePoint / (player.height / 2)) * ball.speed;
    }

    if (
        ball.x + ball.radius > computer.x &&
        ball.y > computer.y &&
        ball.y < computer.y + computer.height
    ) {
        ball.dx = -ball.dx;
        ball.x = computer.x - ball.radius;

        // Add spin based on where ball hits paddle
        const collidePoint = ball.y - (computer.y + computer.height / 2);
        collidePoint / (computer.height / 2);
        ball.dy = (collidePoint / (computer.height / 2)) * ball.speed;
    }

    // Scoring
    if (ball.x - ball.radius < 0) {
        gameState.computerScore++;
        updateScore();
        resetBall();
    }

    if (ball.x + ball.radius > canvas.width) {
        gameState.playerScore++;
        updateScore();
        resetBall();
    }
}

// Reset ball position
function resetBall(start = false) {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;

    if (start) {
        ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
        ball.dy = (Math.random() - 0.5) * ball.speed;
    } else {
        ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
        ball.dy = (Math.random() - 0.5) * ball.speed;
        gameState.isRunning = false;
    }
}

// Reset entire game
function resetGame() {
    gameState.playerScore = 0;
    gameState.computerScore = 0;
    gameState.gameStarted = false;
    gameState.isRunning = false;
    updateScore();
    resetBall();
}

// Update score display
function updateScore() {
    document.getElementById('playerScore').textContent = gameState.playerScore;
    document.getElementById('computerScore').textContent = gameState.computerScore;
}

// Draw functions
function drawRectangle(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawCenterLine() {
    ctx.strokeStyle = '#00ff88';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawGameObjects() {
    // Draw paddles
    drawRectangle(player.x, player.y, player.width, player.height, '#00ff88');
    drawRectangle(computer.x, computer.y, computer.width, computer.height, '#00ff88');

    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius, '#00ff88');

    // Draw center line
    drawCenterLine();
}

function drawStartScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS SPACE TO START', canvas.width / 2, canvas.height / 2 - 50);

    ctx.font = '20px Arial';
    ctx.fillText('Use mouse or arrow keys to move', canvas.width / 2, canvas.height / 2 + 50);
}

function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2 - 30);

    ctx.font = '20px Arial';
    ctx.fillText('Press SPACE to resume', canvas.width / 2, canvas.height / 2 + 30);
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!gameState.gameStarted) {
        drawGameObjects();
        drawStartScreen();
    } else if (gameState.isRunning) {
        updatePlayer();
        updateComputer();
        updateBall();
        drawGameObjects();
    } else {
        drawGameObjects();
        drawPauseScreen();
    }

    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();