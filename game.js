// Configure the game, screen size and physics.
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

// Start with the menu before opening the game scene.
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

// Shared game objects and match state.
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

// Load the images before creating the game scene.
function preload()
{
    this.load.image('player1', 'assets/player1.png');
    this.load.image('player2', 'assets/player2.png');
    this.load.image('sand', 'assets/terrain/sand.png');
    this.load.image('wall', 'assets/walls/solid.png');
    this.load.image('destructible_wall', 'assets/walls/destructible.png');
    this.load.image('water', 'assets/terrain/water.png');

    // Load the water textures for edges and corners.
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


// Set up the arena and players at the start of each round.
function create()
{
    // Place the background behind all other objects.
    this.add.tileSprite(0, 0, 1600, 880, 'sand')
    .setOrigin(0)
    .setDepth(-1);

    // Reset the round state but keep the match scores.
    roundOver = false;

    // Player 1 uses the arrow keys; player 2 uses WASD and F.
    cursors = this.input.keyboard.createCursorKeys();

    var controls2;
    controls2 = this.input.keyboard.addKeys({
        up: 'W',
        down: 'S',
        left: 'A',
        right: 'D',
        space: 'F'
    });

    // Bullets move, while walls and water have static physics bodies.
    bullets = this.physics.add.group();
    this.physics.add.overlap(bullets, bullets, bulletCollision, null, this);
    walls = this.physics.add.staticGroup();
    water = this.physics.add.staticGroup();

    // Create both tanks at their starting positions.
    player1 = new Tank(this, 830, 390, 'player1', cursors, bullets, walls);
    player2 = new Tank(this, 1030, 390, 'player2', controls2, bullets, walls);

    player1.sprite.setAngle(90);
    player2.sprite.setAngle(-90);

    // Generate bullet textures only if they do not already exist.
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

    // Create particles for explosions without emitting them continuously.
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


    // Count bullet bounces against the edges of the arena.
    this.physics.world.on('worldbounds', function(body)
    {
        var bullet = body.gameObject;
        bullet_bounce(bullet);
    });


    // Loop through the map array to create the arena tile by tile.
    for (let i = 0; i < map1.length; i++)
    {
        for (let j = 0; j < map1[i].length; j++)
        {
            // Convert row and column indices to the center of each tile.
            let x = TILE_SIZE * j + TILE_SIZE / 2;
            let y = TILE_SIZE * i + TILE_SIZE / 2;

            // Values 1 and 2 represent solid and destructible walls.
            if (map1[i][j] === 1 || map1[i][j] === 2)
            {
                let texture = 'wall';

                if (map1[i][j] === 2)
                {
                    texture = 'destructible_wall';
                }
                let wall = walls.create(x, y, texture);

                wall.setDisplaySize(TILE_SIZE, TILE_SIZE);

                // Update the physics body after resizing the wall.
                wall.refreshBody();
                wall.destructible = (map1[i][j] === 2);
            }

            // Water blocks tanks and uses a texture based on neighboring tiles.
            else if (map1[i][j] === 3)
            {
                let texture = get_water_texture(i, j);

                let waterTile = water.create(x, y, texture);

                waterTile.setDisplaySize(TILE_SIZE, TILE_SIZE);
                waterTile.refreshBody();
            }

            // Bridges have no physics body, so tanks can drive over them.
            else if (map1[i][j] === 4)
            {
                this.add.image(x, y, 'bridge')
                    .setDisplaySize(TILE_SIZE, TILE_SIZE)
                    .setDepth(-0.5);
            }
        }
    }


    // Prevent tanks from driving through walls, water or each other.
    this.physics.add.collider(player1.sprite, walls);
    this.physics.add.collider(player2.sprite, walls);
    this.physics.add.collider(player1.sprite, player2.sprite);
    this.physics.add.collider(player1.sprite, water);
    this.physics.add.collider(player2.sprite, water);

    // Destroy breakable walls on impact or count a bounce against solid walls.
    this.physics.add.collider(bullets, walls, function(bullet, wall)
{
    if (!bullet.active || !wall.active)
    {
        return;
    }

    if (wall.destructible)
    {
        // A large bullet can destroy several nearby breakable walls.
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

// Detect hits on either tank without physically bouncing the bullet.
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

// Display the current match score.
scoreText = this.add.text(800, 30, score1 + " - " + score2, {
    fontSize: '32px',
    color: '#ffffff'
}).setOrigin(0.5).setDepth(20);

// Place decorative images without adding collision bodies.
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

// Start the shared power-up system for both players.
new PowerUpSystem(this, [player1, player2], map1, TILE_SIZE);
}

// Destroy active breakable walls within the explosion radius.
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

// Handle bullet hits, shields and the end of a round.
function hit_tank(player, bullet, winner, scene)
{
    // Ignore inactive objects, self-hits and hits after a round has ended.
    if (roundOver || !player.alive ||
        !bullet.active || bullet.owner === player)
    {
        return;
    }

    destroy_bullet(bullet);

    // A shield absorbs one hit and is then removed.
    if (player.shield)
    {
        player.shield = false;
        return;
    }

    player.die();
    end_round(winner, scene);
}


// Update both tanks while the round is active.
function update()
{
    if (roundOver)
    {
        return;
    }
    player1.update();
    player2.update();
}

// Treat bridges as water when selecting neighboring water textures.
function is_water(i, j)
{
    return map1[i]?.[j] === 3 || map1[i]?.[j] === 4;
}

// Select a water texture based on its four neighboring tiles.
function get_water_texture(i, j)
{
    // A direction is true if there is no water or bridge next to that side.
    let top = !is_water(i - 1, j);
    let bottom = !is_water(i + 1, j);
    let left = !is_water(i, j - 1);
    let right = !is_water(i, j + 1);

    // Check narrow water tiles before checking corners and edges.
    if ((top && bottom) || (left && right))
    {
        return 'water_shallow';
    }

    // Select a corner texture when two adjacent sides are exposed.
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

    // Select a shore texture when only an individual edge needs one.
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

    // Use the regular water texture when surrounded by water or bridges.
    return 'water';
}


// Remove a bullet once it exceeds the maximum number of bounces.
function bullet_bounce(bullet)
{
    bullet.bounce_count += 1;

    if (bullet.bounce_count > max_bounces)
    {
        destroy_bullet(bullet);
    }
}

// Show an explosion and safely remove a bullet.
function destroy_bullet(bullet)
{
    if (!bullet.active)
    {
        return;
    }

    explosion.explode(15, bullet.x, bullet.y);

    // Disable collisions immediately and destroy the object after this step.
    bullet.disableBody(true, true);

    bullet.scene.time.delayedCall(0, () =>
    {
        bullet.destroy();
    });
}

// Show an explosion and safely remove a destructible wall.
function destroy_wall(wall)
{
    if (!wall.active)
    {
        return;
    }

    explosion.explode(15, wall.x, wall.y);

    // Disable collisions immediately and destroy the object after this step.
    wall.disableBody(true, true);

    wall.scene.time.delayedCall(0, () =>
    {
        wall.destroy();
    });
}

// Destroy both bullets when they collide.
function bulletCollision(bullet1, bullet2)
{
    destroy_bullet(bullet1);
    destroy_bullet(bullet2);
}

// Update the score and decide whether the match or only the round has ended.
function end_round(winner, scene)
{
    // Prevent the same round from being counted twice.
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

    // Show the winner and a rematch button when the winning score is reached.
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
        // Reset the scores before starting a new match.
        score1 = 0;
        score2 = 0;
        scene.scene.restart();
    });
        return;
    }

    // Start the next round after two seconds, keeping the scores.
    scene.time.delayedCall(2000, () =>
    {
        scene.scene.restart();
    });

}
