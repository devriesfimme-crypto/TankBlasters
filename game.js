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

var game = new Phaser.Game(config);

function preload()
{
    this.load.image('player1', 'assets/player1.png');
    this.load.image('player2', 'assets/player2.png');
}


function create()
{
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

    var wall_graphics = this.make.graphics({ x: 0, y: 0, add: false });

    wall_graphics.fillStyle(0x777777);
    wall_graphics.fillRect(0, 0, 10, 10);
    wall_graphics.generateTexture('wall', 10, 10);

    wall_graphics.destroy();

    walls.create(300, 300, 'wall');
    walls.create(400, 300, 'wall');
    walls.create(700, 300, 'wall');


    this.physics.add.collider(player1.sprite, walls);
    this.physics.add.collider(player2.sprite, walls);
    this.physics.add.collider(player1.sprite, player2.sprite);
    this.physics.add.collider(bullets, walls, function(bullet, wall)
    {
        bullet_bounce(bullet);
    });

    this.physics.add.overlap(bullets, player1.sprite, function(bullet, tank)
    {
        destroy_bullet(bullet);
        player1.die();
    });

    this.physics.add.overlap(bullets, player2.sprite, function(bullet, tank)
    {
        destroy_bullet(bullet);
        player2.die();
    });
}

function update()
{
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

function bulletCollision(bullet1, bullet2)
{
    destroy_bullet(bullet1);
    destroy_bullet(bullet2);

    bullet1.destroy();
    bullet2.destroy();
}
