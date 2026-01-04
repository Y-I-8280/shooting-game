// DOM Elements
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const messageContainer = document.getElementById('message-container');
const startButton = document.getElementById('start-button');
const uiContainer = document.getElementById('ui-container');
const livesEl = document.getElementById('lives');
const bossAlertEl = document.getElementById('boss-alert');

// Game variables
let player;
let bullets = [];
let enemies = [];
let hearts = [];
let boss = null;
let bossBullets = [];
let score = 0;
let heartsSpawned = 0;
let gameOver = false;
let gameWon = false;
let gameRunning = false;
let enemySpawnInterval;
let bulletSpawnInterval;
let bossAttackInterval;
let bossActive = false;

// Input handling
const keysPressed = {
    ArrowLeft: false,
    ArrowRight: false,
};

// Game Constants
const BOSS_SCORE_THRESHOLD = 200;
const HEART_SPAWN_SCORES = [50, 150];

// --- Player ---
class Player {
    constructor(x, y, width, height, color) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = 7;
        this.lives = 1;
        this.invincible = false;
    }

    draw() {
        ctx.save();
        if (this.invincible) {
            ctx.globalAlpha = 0.5; // Make player semi-transparent when invincible
        }
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    update() {


        if (keysPressed.ArrowLeft) {
            this.x -= this.speed;
        }
        if (keysPressed.ArrowRight) {
            this.x += this.speed;
        }

        // Keep player within canvas bounds
        if (this.x - this.width / 2 < 0) {
            this.x = this.width / 2;
        }
        if (this.x + this.width / 2 > canvas.width) {
            this.x = canvas.width - this.width / 2;
        }
    }

    hit() {
        if (this.invincible) return;

        this.lives--;
        updateLivesUI();
        if (this.lives <= 0) {
            gameOver = true;
        } else {
            this.invincible = true;
            setTimeout(() => {
                this.invincible = false;
            }, 2000); // 2 seconds of invincibility
        }
    }
}

// --- Bullet ---
class Bullet {
    constructor(x, y, width, height, color, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = speed;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    update() {
        this.y -= this.speed;
    }
}

// --- Boss Bullet ---
class BossBullet {
    constructor(x, y, dx, dy, radius, color) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.radius = radius;
        this.color = color;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
    }
}

// --- Heart ---
class Heart {
    constructor(x, y, size, speed) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speed = speed;
    }

    draw() {
        ctx.fillStyle = 'green';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.size / 4);
        ctx.quadraticCurveTo(this.x, this.y, this.x + this.size / 4, this.y);
        ctx.quadraticCurveTo(this.x + this.size / 2, this.y, this.x + this.size / 2, this.y + this.size / 4);
        ctx.quadraticCurveTo(this.x + this.size / 2, this.y, this.x + (this.size * 3) / 4, this.y);
        ctx.quadraticCurveTo(this.x + this.size, this.y, this.x + this.size, this.y + this.size / 4);
        ctx.quadraticCurveTo(this.x + this.size, this.y + this.size / 2, this.x + (this.size * 3) / 4, this.y + (this.size * 3) / 4);
        ctx.lineTo(this.x + this.size / 2, this.y + this.size);
        ctx.lineTo(this.x + this.size / 4, this.y + (this.size * 3) / 4);
        ctx.quadraticCurveTo(this.x, this.y + this.size / 2, this.x, this.y + this.size / 4);
        ctx.fill();
    }

    update() {
        this.y += this.speed;
    }
}


// --- Enemy ---
class Enemy {
    constructor(x, y, width, height, color, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = speed;
    }

    draw() {
        ctx.fillStyle = this.color;
        // Simple "invader" shape
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.fillRect(this.x - this.width * 0.2, this.y + this.height * 0.4, this.width * 1.4, this.height * 0.4);
        ctx.fillRect(this.x + this.width * 0.2, this.y - this.height * 0.2, this.width * 0.6, this.height * 0.6);
    }

    update() {
        this.y += this.speed;
    }
}

// --- Boss ---
class Boss {
    constructor(x, y, width, height, color, speed, health) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = speed;
        this.health = health;
        this.maxHealth = health;
    }

    draw() {
        // Draw Boss
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height / 3);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.lineTo(this.x + this.width * 0.8, this.y + this.height);
        ctx.lineTo(this.x + this.width * 0.2, this.y + this.height);
        ctx.closePath();
        ctx.fill();


        // Draw Health Bar
        if (this.health > 0) {
            const healthBarWidth = this.width;
            const healthBarHeight = 10;
            const currentHealthWidth = (this.health / this.maxHealth) * healthBarWidth;

            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y - healthBarHeight - 5, healthBarWidth, healthBarHeight);
            ctx.fillStyle = 'green';
            ctx.fillRect(this.x, this.y - healthBarHeight - 5, currentHealthWidth, healthBarHeight);
        }


        // Draw Boss Face (simple eyes and mouth)
        ctx.fillStyle = 'white'; // Eye color
        const eyeRadius = this.width * 0.08;
        // Left eye
        ctx.beginPath();
        ctx.arc(this.x + this.width * 0.3, this.y + this.height * 0.3, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
        // Right eye
        ctx.beginPath();
        ctx.arc(this.x + this.width * 0.7, this.y + this.height * 0.3, eyeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Mouth
        ctx.fillStyle = 'black'; // Mouth color
        const mouthWidth = this.width * 0.4;
        const mouthHeight = this.height * 0.1;
        ctx.fillRect(this.x + this.width * 0.3, this.y + this.height * 0.6, mouthWidth, mouthHeight);
    }

    update() {
        this.x += this.speed;
        if (this.x < 0 || this.x + this.width > canvas.width) {
            this.speed *= -1; // Reverse direction
        }
    }

    attack() {
        const choice = Math.random();
        if (choice < 0.5) {
            // Pattern 1: Circular Burst
            const bulletCount = 20;
            const speed = 2.5;
            const angleIncrement = (Math.PI * 2) / bulletCount;
            for (let i = 0; i < bulletCount; i++) {
                const angle = i * angleIncrement;
                const dx = Math.cos(angle) * speed;
                const dy = Math.sin(angle) * speed;
                bossBullets.push(new BossBullet(this.x + this.width / 2, this.y + this.height / 2, dx, dy, 5, 'orange'));
            }
        } else {
            // Pattern 2: Downward Fan
            const bulletCount = 15;
            const speed = 3;
            for (let i = 0; i < bulletCount; i++) {
                const spread = -1 + (i / (bulletCount - 1)) * 2; // from -1 to 1
                const dx = spread;
                const dy = speed;
                bossBullets.push(new BossBullet(this.x + this.width / 2, this.y + this.height, dx, dy, 5, 'red'));
            }
        }
    }
}

// --- Earth ---
class Earth {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
    }

    draw() {
        ctx.fillStyle = 'blue';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'green';
        // Simple continents
        ctx.fillRect(this.x - this.radius * 0.5, this.y - this.radius * 0.5, this.radius * 0.8, this.radius * 0.3);
        ctx.fillRect(this.x, this.y, this.radius * 0.5, this.radius * 0.6);
    }
}


// --- Game Functions ---

function spawnEnemy() {
    if (bossActive) return; // Don't spawn enemies during boss sequence
    const width = 30;
    const height = 20;
    const x = Math.random() * (canvas.width - width);
    const y = -height;
    const color = `hsl(${Math.random() * 360}, 100%, 50%)`;
    const speed = Math.random() * 2 + 1;
    enemies.push(new Enemy(x, y, width, height, color, speed));
}

function spawnHeart() {
    const size = 30;
    const x = Math.random() * (canvas.width - size);
    const y = -size;
    const speed = 2;
    hearts.push(new Heart(x, y, size, speed));
    heartsSpawned++;
}

function spawnBoss() {
    bossActive = true;
    enemies = []; // Clear regular enemies
    clearInterval(enemySpawnInterval); // Stop spawning regular enemies

    // Show boss alert
    bossAlertEl.textContent = 'ボス出現!';
    bossAlertEl.style.display = 'block';
    setTimeout(() => {
        bossAlertEl.style.display = 'none';
    }, 2000);


    const width = 120;
    const height = 60;
    const x = canvas.width / 2 - width / 2;
    const y = 50;
    const color = 'purple';
    const speed = 3;
    const health = 50;
    boss = new Boss(x, y, width, height, color, speed, health);
    bossAttackInterval = setInterval(() => { if (boss) boss.attack(); }, 1500);
}


function spawnBullet() {
    const width = 5;
    const height = 15;
    const x = player.x - width / 2;
    const y = player.y;
    const color = 'white';
    const speed = 7;
    bullets.push(new Bullet(x, y, width, height, color, speed));
}

function updateScore() {
    scoreEl.textContent = score;
}

function updateLivesUI() {
    livesEl.textContent = player.lives;
}



function checkCollisions() {
    // Player bullets vs. other entities
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        let bulletRemoved = false;

        // vs. Boss
        if (bossActive && boss) {
            if (
                bullet.x < boss.x + boss.width &&
                bullet.x + bullet.width > boss.x &&
                bullet.y < boss.y + boss.height &&
                bullet.y + bullet.height > boss.y
            ) {
                boss.health--;
                score += 20;
                bullets.splice(i, 1);
                bulletRemoved = true;
                if (boss.health <= 0) {
                    gameWon = true; // Direct win on boss defeat
                }
            }
        }

        if (bulletRemoved) {
            updateScore();
            continue; // Go to the next bullet
        }

        // vs. Enemies
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 10;
                updateScore();
                break; // Stop checking this bullet against other enemies
            }
        }
    }

    // Other entities vs. Player
    const playerBox = { x: player.x - player.width / 2, y: player.y, width: player.width, height: player.height };

    // vs. Hearts
    for (let i = hearts.length - 1; i >= 0; i--) {
        const heart = hearts[i];
        if (
            playerBox.x < heart.x + heart.size &&
            playerBox.x + playerBox.width > heart.x &&
            playerBox.y < heart.y + heart.size &&
            playerBox.y + playerBox.height > heart.y
        ) {
            hearts.splice(i, 1);
            player.lives++;
            updateLivesUI();
        }
    }

    // vs. Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        if (
            playerBox.x < enemy.x + enemy.width &&
            playerBox.x + playerBox.width > enemy.x &&
            playerBox.y < enemy.y + enemy.height &&
            playerBox.y + playerBox.height > enemy.y
        ) {
            player.hit();
            if (gameOver) return;
            // remove enemy that hit player
            enemies.splice(i, 1); 
        }
    }

    // vs. Boss
    if (bossActive && boss) {
        if (
            playerBox.x < boss.x + boss.width &&
            playerBox.x + playerBox.width > boss.x &&
            playerBox.y < boss.y + boss.height &&
            playerBox.y + playerBox.height > boss.y
        ) {
            player.hit();
            if (gameOver) return;
        }
    }

    // vs. Boss Bullets
    for (let i = bossBullets.length - 1; i >= 0; i--) {
        const bossBullet = bossBullets[i];
        // Using AABB for player vs circle collision - simple approximation
        if (
            playerBox.x < bossBullet.x + bossBullet.radius &&
            playerBox.x + playerBox.width > bossBullet.x - bossBullet.radius &&
            playerBox.y < bossBullet.y + bossBullet.radius &&
            playerBox.y + playerBox.height > bossBullet.y - bossBullet.radius
        ) {
             bossBullets.splice(i, 1);
             player.hit();
             if (gameOver) return;
        }
    }
}

function init() {
    // Reset game state
    player = new Player(canvas.width / 2, canvas.height - 50, 40, 20, 'cyan');
    bullets = [];
    enemies = [];
    hearts = [];
    boss = null;
    bossBullets = [];
    score = 0;
    heartsSpawned = 0;
    gameOver = false;
    gameWon = false;
    gameRunning = true;
    bossActive = false;
    keysPressed.ArrowLeft = false;
    keysPressed.ArrowRight = false;
    updateScore();
    updateLivesUI();

    // Hide start menu
    uiContainer.style.justifyContent = 'flex-start';
    startButton.style.display = 'none';
    messageContainer.style.display = 'none';
    bossAlertEl.style.display = 'none';

    // Clear any existing intervals
    clearInterval(enemySpawnInterval);
    clearInterval(bulletSpawnInterval);
    clearInterval(bossAttackInterval);

    // Start spawning
    enemySpawnInterval = setInterval(spawnEnemy, 1000);
    bulletSpawnInterval = setInterval(spawnBullet, 250); // Fire 4 bullets per second
    
    // Start game loop
    gameLoop();
}

// --- Main Game Loop ---
function gameLoop() {
    if (gameOver || gameWon) {
        let finalMessage = '';
        if (gameWon) {
            finalMessage = `ゲームクリア！<br>最終スコア: ${score}`;
        } else { // gameOver
            finalMessage = `ゲームオーバー<br>最終スコア: ${score}`;
        }
        
        messageContainer.innerHTML = finalMessage;
        messageContainer.style.display = 'block';
        
        // Center UI again
        uiContainer.style.justifyContent = 'center';
        startButton.style.display = 'block';
        startButton.textContent = 'もう一度プレイ';

        gameRunning = false;
        clearInterval(enemySpawnInterval);
        clearInterval(bulletSpawnInterval);
        clearInterval(bossAttackInterval);
        return; // Stop the loop
    }

    // --- Spawning Logic ---
    // Spawn Hearts
    if (heartsSpawned < HEART_SPAWN_SCORES.length) {
        if (score >= HEART_SPAWN_SCORES[heartsSpawned]) {
            spawnHeart();
        }
    }
    
    // Spawn Boss
    if (!bossActive && score >= BOSS_SCORE_THRESHOLD) {
        spawnBoss();
    }

    // --- Clear and Draw ---
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update and draw player
    player.update();
    player.draw();

    // Update and draw player bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        bullet.update();
        bullet.draw();
        if (bullet.y + bullet.height < 0) {
            bullets.splice(i, 1);
        }
    }
    
    // Update and draw enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.update();
        enemy.draw();
        if (enemy.y > canvas.height) {
            enemies.splice(i, 1);
        }
    }

    // Update and draw hearts
    for (let i = hearts.length - 1; i >= 0; i--) {
        const heart = hearts[i];
        heart.update();
        heart.draw();
        if (heart.y > canvas.height) {
            hearts.splice(i, 1);
        }
    }

    // Update and draw boss
    if (bossActive && boss) {
        boss.update();
        boss.draw();
    }

    // Update and draw boss bullets
    for (let i = bossBullets.length - 1; i >= 0; i--) {
        const bossBullet = bossBullets[i];
        bossBullet.update();
        bossBullet.draw();
        if (bossBullet.y > canvas.height || bossBullet.x < 0 || bossBullet.x > canvas.width) {
            bossBullets.splice(i, 1);
        }
    }
    
    // Check for collisions
    checkCollisions();

    // Request next frame
    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// --- Event Listeners ---
document.addEventListener('keydown', (e) => {
    if (gameRunning && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        keysPressed[e.key] = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (gameRunning && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        keysPressed[e.key] = false;
    }
});

startButton.addEventListener('click', init);