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
var cursors;
var bullets;
var res_velocity = 200; //standaardsnelheid
var res_velocity_bullet = 400; //standaardsnelheid kogel (natuurlijk sneller)
var max_ammo = 4; 
var ammo = max_ammo;
var reload_time = 5000;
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
    player1 = this.physics.add.sprite(500, 300, 'player1');
    player1.setCollideWorldBounds(true);
    player1.setScale(0.035);

    cursors = this.input.keyboard.createCursorKeys();

    var graphics = this.make.graphics({ x: 0, y: 0, add: false });

    graphics.fillStyle(0xffcc00);
    graphics.fillCircle(5, 5, 5);
    graphics.generateTexture('bullet', 10, 10);

    graphics.destroy();

    bullets = this.physics.add.group();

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
    this.physics.add.collider(player1, walls);
    this.physics.add.collider(bullets, walls, function(bullet, wall)
    {
        bullet_bounce(bullet);
    });

}

function update()
{
    if (cursors.left.isDown)
    {
        player1.setAngularVelocity(-150);
    }
    else if (cursors.right.isDown)
    {
        player1.setAngularVelocity(150);
    }
    else
    {
        player1.setAngularVelocity(0);
    }
    var rotation = player1.rotation; //de radialen van player voor de rijrichting
    var x_velocity = res_velocity * Math.sin(rotation);
    var y_velocity = -res_velocity * Math.cos(rotation);
    //player1.setVelocity(vx, vy);
    if (cursors.up.isDown)
    {
        player1.setVelocity(x_velocity, y_velocity);
    }
    else if (cursors.down.isDown)
    {
        player1.setVelocity(-x_velocity, -y_velocity);
    }
    else
    {
        player1.setVelocity(0, 0);
    }
    if (Phaser.Input.Keyboard.JustDown(cursors.space) && ammo > 0)
    {
        shoot();
        ammo -= 1
        this.time.delayedCall(reload_time, function()
        {
            ammo += 1;
        });
    }
}

function shoot()
{
    var rotation_tank = player1.rotation;
    var distance = 25;
    var x_bullet = player1.x + distance * Math.sin(rotation_tank);
    var y_bullet = player1.y - distance * Math.cos(rotation_tank);
    var bullet = bullets.create(x_bullet, y_bullet, 'bullet');
    var x_velocity_bullet = res_velocity_bullet * Math.sin(rotation_tank);
    var y_velocity_bullet = -res_velocity_bullet * Math.cos(rotation_tank);
    bullet.setVelocity(x_velocity_bullet, y_velocity_bullet);

    bullet.setCollideWorldBounds(true);
    bullet.setBounce(1, 1);
    bullet.bounce_count = 0;
    bullet.body.onWorldBounds = true;
}


function bullet_bounce(bullet) //voorkomt dubbele code
{
    bullet.bounce_count += 1;

    if (bullet.bounce_count > max_bounces)
    {
        bullet.destroy();
    }
}