// 游戏配置
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏状态
let gameState = 'playing'; // 'playing' or 'gameOver'
let score = 0;
let lives = 3;
let keys = {};
let particles = [];

// 玩家飞机
const player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 100,
    width: 40,
    height: 40,
    speed: 5,
    shootCooldown: 0,
    shootDelay: 10
};

// 子弹数组
let bullets = [];
const bulletSpeed = 7;

// 敌人数组
let enemies = [];
let enemySpawnTimer = 0;
let enemySpawnDelay = 60;

// 敌人子弹数组
let enemyBullets = [];

// 星空背景
let stars = [];
for (let i = 0; i < 50; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: Math.random() * 2 + 1,
        size: Math.random() * 2
    });
}

// 键盘事件监听
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// 绘制玩家飞机
function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);

    // 飞机主体
    ctx.fillStyle = '#00ff00';
    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(-player.width / 2, player.height / 2);
    ctx.lineTo(0, player.height / 3);
    ctx.lineTo(player.width / 2, player.height / 2);
    ctx.closePath();
    ctx.fill();

    // 飞机驾驶舱
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// 绘制子弹
function drawBullets() {
    ctx.fillStyle = '#ffff00';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x - 2, bullet.y, 4, 10);
    });
}

// 绘制敌人
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.save();
        ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

        // 敌人主体
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.moveTo(0, enemy.height / 2);
        ctx.lineTo(-enemy.width / 2, -enemy.height / 2);
        ctx.lineTo(0, -enemy.height / 3);
        ctx.lineTo(enemy.width / 2, -enemy.height / 2);
        ctx.closePath();
        ctx.fill();

        // 敌人核心
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

// 绘制敌人子弹
function drawEnemyBullets() {
    ctx.fillStyle = '#ff00ff';
    enemyBullets.forEach(bullet => {
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 绘制星空背景
function drawStars() {
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
}

// 绘制粒子效果
function drawParticles() {
    particles.forEach(particle => {
        ctx.fillStyle = `rgba(${particle.color}, ${particle.alpha})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 更新星空
function updateStars() {
    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

// 更新玩家位置
function updatePlayer() {
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.x = Math.max(0, player.x - player.speed);
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.x = Math.min(canvas.width - player.width, player.x + player.speed);
    }
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
        player.y = Math.max(0, player.y - player.speed);
    }
    if (keys['ArrowDown'] || keys['s'] || keys['S']) {
        player.y = Math.min(canvas.height - player.height, player.y + player.speed);
    }

    // 射击
    if ((keys[' '] || keys['j'] || keys['J']) && player.shootCooldown <= 0) {
        bullets.push({
            x: player.x + player.width / 2,
            y: player.y
        });
        player.shootCooldown = player.shootDelay;
    }

    if (player.shootCooldown > 0) {
        player.shootCooldown--;
    }
}

// 更新子弹
function updateBullets() {
    bullets = bullets.filter(bullet => {
        bullet.y -= bulletSpeed;
        return bullet.y > 0;
    });
}

// 生成敌人
function spawnEnemy() {
    const type = Math.random() < 0.7 ? 'normal' : 'fast';
    enemies.push({
        x: Math.random() * (canvas.width - 30),
        y: -40,
        width: 30,
        height: 30,
        speed: type === 'fast' ? 3 : 1.5,
        hp: type === 'fast' ? 1 : 2,
        shootCooldown: Math.floor(Math.random() * 60) + 30,
        type: type
    });
}

// 更新敌人
function updateEnemies() {
    enemySpawnTimer++;
    if (enemySpawnTimer > enemySpawnDelay) {
        spawnEnemy();
        enemySpawnTimer = 0;
        // 逐渐增加难度
        if (enemySpawnDelay > 20) {
            enemySpawnDelay -= 0.5;
        }
    }

    enemies = enemies.filter(enemy => {
        enemy.y += enemy.speed;

        // 敌人射击
        enemy.shootCooldown--;
        if (enemy.shootCooldown <= 0) {
            enemyBullets.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height
            });
            enemy.shootCooldown = Math.floor(Math.random() * 60) + 40;
        }

        return enemy.y < canvas.height;
    });
}

// 更新敌人子弹
function updateEnemyBullets() {
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.y += 4;
        return bullet.y < canvas.height;
    });
}

// 创建爆炸粒子
function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            size: Math.random() * 3 + 1,
            alpha: 1,
            color: color,
            life: 30
        });
    }
}

// 更新粒子
function updateParticles() {
    particles = particles.filter(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.alpha -= 0.03;
        particle.life--;
        return particle.life > 0 && particle.alpha > 0;
    });
}

// 碰撞检测
function checkCollisions() {
    // 子弹击中敌人
    bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            if (bullet.x > enemy.x &&
                bullet.x < enemy.x + enemy.width &&
                bullet.y > enemy.y &&
                bullet.y < enemy.y + enemy.height) {

                enemy.hp--;
                bullets.splice(bulletIndex, 1);

                if (enemy.hp <= 0) {
                    createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '255, 100, 0');
                    enemies.splice(enemyIndex, 1);
                    score += enemy.type === 'fast' ? 15 : 10;
                    updateScore();
                }
            }
        });
    });

    // 敌人撞到玩家
    enemies.forEach((enemy, index) => {
        if (player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {

            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '255, 0, 0');
            enemies.splice(index, 1);
            lives--;
            updateLives();

            if (lives <= 0) {
                gameOver();
            }
        }
    });

    // 敌人子弹击中玩家
    enemyBullets.forEach((bullet, index) => {
        if (bullet.x > player.x &&
            bullet.x < player.x + player.width &&
            bullet.y > player.y &&
            bullet.y < player.y + player.height) {

            createExplosion(player.x + player.width / 2, player.y + player.height / 2, '0, 255, 0');
            enemyBullets.splice(index, 1);
            lives--;
            updateLives();

            if (lives <= 0) {
                gameOver();
            }
        }
    });
}

// 更新分数显示
function updateScore() {
    document.getElementById('score').textContent = score;
}

// 更新生命显示
function updateLives() {
    document.getElementById('lives').textContent = lives;
}

// 游戏结束
function gameOver() {
    gameState = 'gameOver';
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
}

// 重新开始游戏
function restartGame() {
    gameState = 'playing';
    score = 0;
    lives = 3;
    bullets = [];
    enemies = [];
    enemyBullets = [];
    particles = [];
    enemySpawnTimer = 0;
    enemySpawnDelay = 60;
    player.x = canvas.width / 2 - 20;
    player.y = canvas.height - 100;

    updateScore();
    updateLives();
    document.getElementById('gameOver').style.display = 'none';
}

// 游戏主循环
function gameLoop() {
    // 清空画布
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制和更新
    updateStars();
    drawStars();

    if (gameState === 'playing') {
        updatePlayer();
        updateBullets();
        updateEnemies();
        updateEnemyBullets();
        updateParticles();
        checkCollisions();
    }

    drawPlayer();
    drawBullets();
    drawEnemies();
    drawEnemyBullets();
    drawParticles();

    requestAnimationFrame(gameLoop);
}

// 启动游戏
gameLoop();
