document.addEventListener('DOMContentLoaded', () => {
    const gameContainer = document.getElementById('game-container');
    const player = document.getElementById('player');
    const scoreDisplay = document.getElementById('score');
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScoreDisplay = document.getElementById('final-score');
    const restartButton = document.getElementById('restart-button');

    // --- Configurações do Jogo ---
    const playerWidth = 40;
    const playerHeight = 40;
    const gameWidth = 400;
    const gameHeight = 600;

    let score = 0;
    let platforms = [];
    let isGameOver = false;

    // --- Variáveis do Jogador ---
    let playerPos = { x: gameWidth / 2 - playerWidth / 2, y: 550 };
    let playerVelocity = { x: 0, y: 0 };
    let isJumping = false;
    let keys = {};

    // --- Configurações da Física ---
    const gravity = 0.5;
    const jumpPower = -12;
    const moveSpeed = 5;

    // --- Geração de Plataformas ---
    let platformInterval = 1500;
    const minPlatformWidth = 80;
    const maxPlatformWidth = 150;
    const minPlatformGap = 100;
    const maxPlatformGap = 200;
    let lastPlatformY = gameHeight;

    function createPlatform(y, width) {
        const platform = document.createElement('div');
        platform.classList.add('platform');
        platform.style.width = `${width}px`;
        platform.style.left = `${Math.random() * (gameWidth - width)}px`;
        platform.style.top = `${y}px`;
        gameContainer.appendChild(platform);
        platforms.push(platform);
    }

    function generatePlatforms() {
        let platformY = lastPlatformY - (minPlatformGap + Math.random() * (maxPlatformGap - minPlatformGap));
        
        while (platformY > -gameHeight) {
            const platformWidth = minPlatformWidth + Math.random() * (maxPlatformWidth - minPlatformWidth);
            createPlatform(platformY, platformWidth);
            platformY -= minPlatformGap + Math.random() * (maxPlatformGap - minPlatformGap);
        }
        lastPlatformY = platforms[platforms.length - 1].offsetTop;
    }

    // --- Funções do Jogo ---

    function updateScore() {
        scoreDisplay.textContent = `Pontos: ${score}`;
    }

    function movePlatforms() {
        platforms.forEach(platform => {
            const currentY = parseFloat(platform.style.top);
            platform.style.top = `${currentY + playerVelocity.y * 1.5}px`;
        });
        
        platforms = platforms.filter(platform => {
            if (parseFloat(platform.style.top) > gameHeight) {
                platform.remove();
                score++;
                updateScore();
                return false;
            }
            return true;
        });

        if (score > 0 && score % 10 === 0 && platformInterval > 500) {
            platformInterval -= 50;
        }
    }

    function checkPlatformCollision() {
        platforms.forEach(platform => {
            const platRect = platform.getBoundingClientRect();
            const playerRect = player.getBoundingClientRect();

            if (playerVelocity.y > 0 && 
                playerRect.bottom >= platRect.top &&
                playerRect.bottom <= platRect.top + 20 &&
                playerRect.right >= platRect.left &&
                playerRect.left <= platRect.right
            ) {
                isJumping = false;
                playerVelocity.y = 0;
            }
        });
    }

    function checkGameOver() {
        if (playerPos.y > gameHeight) {
            isGameOver = true;
            finalScoreDisplay.textContent = `Sua pontuação final: ${score}`;
            gameOverScreen.style.