var config = {
    type: Phaser.AUTO,
    width: 1000,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: true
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
var controls2;
controls2 = this.input.keyboard.addKeys({
    up: 'W',
    down: 'S',
    left: 'A',
    right: 'D',
    space: 'F'
});
var cursors;
var bullets;
var walls;
var max_bounces = 3;

var game = new Phaser.Game(config);

function preload()
{
    this.load.image('player1', 'assets/player1.png');
    this.load.image('player2', 'assets/player2.png');
}


function create()
{
    cursors = this.input.keyboard.createCursorKeys();

    bullets = this.physics.add.group();

    player1 = new Tank(this, 500, 300, 'player1', cursors, bullets);

    var graphics = this.make.graphics({ x: 0, y: 0, add: false });

    graphics.fillStyle(0xffcc00);
    graphics.fillCircle(5, 5, 5);
    graphics.generateTexture('bullet', 10, 10);

    graphics.destroy();


    this.physics.world.on('worldbounds', function(body)
    {
        var bullet = body.gameObject;
        bullet_bounce(bullet);
    });
    walls = this.physics.add.staticGroup();

    var wall_graphics = this.make.graphics({ x: 0, y: 0, add: false });

    wall_graphics.fillStyle(0x777777);
    wall_graphics.fillRect(0, 0, 40, 40);
    wall_graphics.generateTexture('wall', 40, 40);

    wall_graphics.destroy();
    walls.create(300, 300, 'wall');
    walls.create(400, 300, 'wall');
    walls.create(700, 300, 'wall');
    this.physics.add.collider(player1.sprite, walls);
    this.physics.add.collider(bullets, walls, function(bullet, wall)
    {
        bullet_bounce(bullet);
    });

}

function update()
{
    player1.update();
}


function bullet_bounce(bullet) //voorkomt dubbele code
{
    bullet.bounce_count += 1;

    if (bullet.bounce_count > max_bounces)
    {
        bullet.destroy();
    }
}