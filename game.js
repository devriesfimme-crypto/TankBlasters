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

    scene: [
    MenuScene,
    {
        key: 'GameScene',
        preload: preload,
        create: create,
        update: update
    }
]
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
var water;

var game = new Phaser.Game(config);

function preload()
{
    this.load.image('player1', 'assets/player1.png');
    this.load.image('player2', 'assets/player2.png');
    this.load.image('sand', 'assets/terrain/sand.png');
    this.load.image('wall', 'assets/walls/solid.png');
    this.load.image('destructible_wall', 'assets/walls/destructible.png');
    this.load.image('water', 'assets/terrain/water.png');

    this.load.image('water_shallow', 'assets/terrain/water_shallow.png');
    this.load.image('shore_top', 'assets/terrain/shore_top.png');
    this.load.image('shore_bottom', 'assets/terrain/shore_bottom.png');
    this.load.image('shore_left', 'assets/terrain/shore_left.png');
    this.load.image('shore_right', 'assets/terrain/shore_right.png');
    this.load.image('shore_tl', 'assets/terrain/shore_tl.png');
    this.load.image('shore_tr', 'assets/terrain/shore_tr.png');
    this.load.image('shore_bl', 'assets/terrain/shore_bl.png');
    this.load.image('shore_br', 'assets/terrain/shore_br.png');

    this.load.image('bridge', 'assets/terrain/bridge.png');

    this.load.image('palm', 'assets/decorations/palm.png');
    this.load.image('cactus', 'assets/decorations/cactus.png');
    this.load.image('bush', 'assets/decorations/bush.png');

    this.load.image('speed', 'assets/powerups/echtespeed.png');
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
    water = this.physics.add.staticGroup();

    player1 = new Tank(this, 100, 100, 'player1', cursors, bullets, walls);
    player2 = new Tank(this, 1500, 780, 'player2', controls2, bullets, walls);

    if (!this.textures.exists('bullet'))
{
    var graphics = this.make.graphics({
        x: 0,
        y: 0,
        add: false
    });

    graphics.fillStyle(0xffcc00);
    graphics.fillCircle(5, 5, 5);
    graphics.generateTexture('bullet', 10, 10);

    graphics.destroy();
}

    if (!this.textures.exists('big_bullet'))
    {
        var bigGraphics = this.make.graphics({
            x: 0,
            y: 0,
            add: false
        });

        bigGraphics.fillStyle(0xff6600);
        bigGraphics.fillCircle(13, 13, 13);

        bigGraphics.fillStyle(0xffcc00);
        bigGraphics.fillCircle(13, 13, 9);

        bigGraphics.generateTexture('big_bullet', 26, 26);

        bigGraphics.destroy();
    }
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
            let x = TILE_SIZE * j + TILE_SIZE / 2;
            let y = TILE_SIZE * i + TILE_SIZE / 2;
            if (map1[i][j] === 1 || map1[i][j] === 2)
            {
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

            else if (map1[i][j] === 3)
            {
                let texture = get_water_texture(i, j);

                let waterTile = water.create(x, y, texture);

                waterTile.setDisplaySize(TILE_SIZE, TILE_SIZE);
                waterTile.refreshBody();
            }

            else if (map1[i][j] === 4)
            {
                this.add.image(x, y, 'bridge')
                    .setDisplaySize(TILE_SIZE, TILE_SIZE)
                    .setDepth(-0.5);
            }
        }
    }



    this.physics.add.collider(player1.sprite, walls);
    this.physics.add.collider(player2.sprite, walls);
    this.physics.add.collider(player1.sprite, player2.sprite);
    this.physics.add.collider(player1.sprite, water);
    this.physics.add.collider(player2.sprite, water);
    this.physics.add.collider(bullets, walls, function(bullet, wall)
{
    if (!bullet.active || !wall.active)
    {
        return;
    }

    if (wall.destructible)
    {
        if (bullet.big_shot)
        {
            destroy_nearby_walls(wall.x, wall.y);
        }
        else
        {
            destroy_wall(wall);
        }

        destroy_bullet(bullet);
    }
    else
    {
        bullet_bounce(bullet);
    }
});

this.physics.add.overlap(
    player1.sprite, bullets, (tank, bullet) =>
    {
        hit_tank(player1, bullet, 2, this);
    }
);

this.physics.add.overlap(
    player2.sprite, bullets, (tank, bullet) =>
    {
        hit_tank(player2, bullet, 1, this);
    }
);
scoreText = this.add.text(800, 30, score1 + " - " + score2, {
    fontSize: '32px',
    color: '#ffffff'
}).setOrigin(0.5).setDepth(20);
for (let item of decorations)
{
    let decoration = this.add.image(
        item.x,
        item.y,
        item.texture
    );

    decoration.setScale(item.height / decoration.height);
    decoration.setDepth(-0.25);
}
new PowerUpSystem(this, [player1, player2], map1, TILE_SIZE);
}

function destroy_nearby_walls(x, y)
{
    const radius = 45;

    for (let wall of walls.getChildren())
    {
        let distance = Math.hypot(
            wall.x - x,
            wall.y - y
        );

        if (wall.active && wall.destructible &&
            distance <= radius)
        {
            destroy_wall(wall);
        }
    }
}

function hit_tank(player, bullet, winner, scene)
{
    if (roundOver || !player.alive ||
        !bullet.active || bullet.owner === player)
    {
        return;
    }

    destroy_bullet(bullet);

    if (player.shield)
    {
        player.shield = false;
        return;
    }

    player.die();
    end_round(winner, scene);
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

function is_water(i, j)
{
    return map1[i]?.[j] === 3 || map1[i]?.[j] === 4;
}

function get_water_texture(i, j)
{
    let top = !is_water(i - 1, j);
    let bottom = !is_water(i + 1, j);
    let left = !is_water(i, j - 1);
    let right = !is_water(i, j + 1);

    if ((top && bottom) || (left && right))
    {
        return 'water_shallow';
    }

    if (top && left)
    {
        return 'shore_tl';
    }
    if (top && right)
    {
        return 'shore_tr';
    }
    if (bottom && left)
    {
        return 'shore_bl';
    }
    if (bottom && right)
    {
        return 'shore_br';
    }

    if (top)
    {
        return 'shore_top';
    }
    if (bottom)
    {
        return 'shore_bottom';
    }
    if (left)
    {
        return 'shore_left';
    }
    if (right)
    {
        return 'shore_right';
    }

    return 'water';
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
