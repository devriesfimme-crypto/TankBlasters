var config = {
    type: Phaser.AUTO,
    width: 1600,
    height: 880,

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },

    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

var player1;
var player2;
var cursors;
var bullets;
var walls;
var max_bounces = 3;
var explosion;
var score1 = 0;
var score2 = 0;
var roundOver = false;
const WINNING_SCORE = 5;
var scoreText;

var game = new Phaser.Game(config);

function preload()
{
    this.load.image('player1', 'assets/player1.png');
    this.load.image('player2', 'assets/player2.png');
    this.load.image('sand', 'assets/terrain/sand.png');
    this.load.image('wall', 'assets/walls/solid.png');
    this.load.image('destructible_wall', 'assets/walls/destructible.png');
}


function create()
{
    this.add.tileSprite(0, 0, 1600, 880, 'sand')
    .setOrigin(0)
    .setDepth(-1);
    roundOver = false;
    cursors = this.input.keyboard.createCursorKeys();

    var controls2;
    controls2 = this.input.keyboard.addKeys({
        up: 'W',
        down: 'S',
        left: 'A',
        right: 'D',
        space: 'F'
    });

    bullets = this.physics.add.group();
    this.physics.add.overlap(bullets, bullets, bulletCollision, null, this);
    walls = this.physics.add.staticGroup();

    player1 = new Tank(this, 100, 100, 'player1', cursors, bullets, walls);
    player2 = new Tank(this, 1500, 780, 'player2', controls2, bullets, walls);

    var graphics = this.make.graphics({ x: 0, y: 0, add: false });

    graphics.fillStyle(0xffcc00);
    graphics.fillCircle(5, 5, 5);
    graphics.generateTexture('bullet', 10, 10);

    graphics.destroy();
    explosion = this.add.particles(0, 0, 'bullet', {
    speed: { min: 80, max: 200 },
    angle: { min: 0, max: 360 },
    scale: { start: 1.2, end: 0 },
    alpha: { start: 1, end: 0 },
    lifespan: 700,
    tint: [0xffcc00, 0xff6600, 0xff9900],
    emitting: false
});
    explosion.setDepth(10);


    this.physics.world.on('worldbounds', function(body)
    {
        var bullet = body.gameObject;
        bullet_bounce(bullet);
    });

    

    
    for (let i = 0; i < map1.length; i++)
    {
        for (let j = 0; j < map1[i].length; j++)
        {
            if (map1[i][j] === 1 || map1[i][j] === 2)
            {
                let x = TILE_SIZE * j + TILE_SIZE / 2;
                let y = TILE_SIZE * i + TILE_SIZE / 2;

                let texture = 'wall';

                if (map1[i][j] === 2)
                {
                    texture = 'destructible_wall';
                }
                let wall = walls.create(x, y, texture);

                wall.setDisplaySize(TILE_SIZE, TILE_SIZE);
                wall.refreshBody();
                wall.destructible = (map1[i][j] === 2);
            }
        }
    }



    this.physics.add.collider(player1.sprite, walls);
    this.physics.add.collider(player2.sprite, walls);
    this.physics.add.collider(player1.sprite, player2.sprite);
    this.physics.add.collider(bullets, walls, function(bullet, wall)
    {
        if (!bullet.active || !wall.active)
        {
            return;
        }

        if (wall.destructible)
        {
            destroy_wall(wall);
            destroy_bullet(bullet);
        }
        else
        {
            bullet_bounce(bullet);
        }
    });

this.physics.add.overlap(player1.sprite, bullets, function(tank, bullet)
{
    if (bullet.owner === player1 || roundOver || !bullet.active)
    {
        return;
    }

    destroy_bullet(bullet);
    player1.die();
    end_round(2, this);

}, null, this);

this.physics.add.overlap(player2.sprite, bullets, function(tank, bullet)
{
    if (bullet.owner === player2 || roundOver || !bullet.active)
    {
        return;
    }

    destroy_bullet(bullet);
    player2.die();
    end_round(1, this);

}, null, this);
scoreText = this.add.text(800, 30, score1 + " - " + score2, {
    fontSize: '32px',
    color: '#ffffff'
}).setOrigin(0.5).setDepth(20);

}

function update()
{
    if (roundOver)
    {
        return;
    }
    player1.update();
    player2.update();
}


function bullet_bounce(bullet)
{
    bullet.bounce_count += 1;

    if (bullet.bounce_count > max_bounces)
    {
        destroy_bullet(bullet);
    }
}

function destroy_bullet(bullet)
{
    if (!bullet.active)
    {
        return;
    }

    explosion.explode(15, bullet.x, bullet.y);

    bullet.disableBody(true, true);

    bullet.scene.time.delayedCall(0, () =>
    {
        bullet.destroy();
    });
}

function destroy_wall(wall)
{
    if (!wall.active)
    {
        return;
    }

    explosion.explode(15, wall.x, wall.y);

    wall.disableBody(true, true);

    wall.scene.time.delayedCall(0, () =>
    {
        wall.destroy();
    });
}

function bulletCollision(bullet1, bullet2)
{
    destroy_bullet(bullet1);
    destroy_bullet(bullet2);
}

function end_round(winner, scene)
{
    if (roundOver)
    {
        return;
    }

    roundOver = true;

    if (winner === 2)
    {
        score2 += 1;
    }
    else
    {
        score1 += 1;
    }
    scoreText.setText(score1 + " - " + score2);
    console.log("Score:", score1, "-", score2);

    if (score1 >= WINNING_SCORE || score2 >= WINNING_SCORE)
    {
        scene.add.text(800, 440, "Player " + winner + " has won!", {
            fontSize: '64px',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(20);
        scene.add.text(800, 540, "Play again", {
        fontSize: '32px',
        color: '#ffffff'
    }).setOrigin(0.5).setDepth(20)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () =>
    {
        score1 = 0;
        score2 = 0;
        scene.scene.restart();
    });
        return;
    }
    scene.time.delayedCall(2000, () =>
    {
        scene.scene.restart();
    });

}
