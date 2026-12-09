class Tank
{
    constructor(scene, x, y, skin, controls, bullets, walls)
    {
        this.scene = scene;
        this.controls = controls;
        this.bullets = bullets;
        this.walls = walls;
        this.sprite = scene.physics.add.sprite(x, y, skin);
        this.sprite.setCollideWorldBounds(true);

        this.sprite.setScale(0.05);
        this.sprite.setOrigin(0.5, 0.63);

        var radius = 17 / this.sprite.scaleX;

        var offsetX = this.sprite.width * 0.5 - radius;
        var offsetY = this.sprite.height * 0.63 - radius;

        this.sprite.setCircle(radius, offsetX, offsetY);

        this.speed = 200;
        this.bullet_speed = 400;
        this.max_ammo = 4;
        this.ammo = this.max_ammo;
        this.reload_time = 5000;
        this.rotation_speed = 150;
        this.alive = true;
    }

    move()
    {
        if (this.controls.left.isDown)
        {
            this.sprite.setAngularVelocity(-this.rotation_speed);
        }
        else if (this.controls.right.isDown)
        {
            this.sprite.setAngularVelocity(this.rotation_speed);
        }
        else
        {
            this.sprite.setAngularVelocity(0);
        }
        var rotation = this.sprite.rotation;
        var x_velocity = this.speed * Math.sin(rotation);
        var y_velocity = -this.speed * Math.cos(rotation);

        if (this.controls.up.isDown)
        {
            this.sprite.setVelocity(x_velocity, y_velocity);
        }
        else if (this.controls.down.isDown)
        {
            this.sprite.setVelocity(-x_velocity, -y_velocity);
        }
        else
        {
            this.sprite.setVelocity(0, 0);
        }
    }

    shoot()
    {
        var rotation_tank = this.sprite.rotation;
        var distance = 28;
        var x_bullet = this.sprite.x + distance * Math.sin(rotation_tank);
        var y_bullet = this.sprite.y - distance * Math.cos(rotation_tank);

        // Check if a wall blocks the shot
        var line = new Phaser.Geom.Line(
            this.sprite.x,
            this.sprite.y,
            x_bullet,
            y_bullet
        );

        for (var wall of this.walls.getChildren())
        {
            if (Phaser.Geom.Intersects.LineToRectangle(line, wall.getBounds()))
            {
                return false;
            }
        }

        // Create bullet
        var bullet = this.bullets.create(x_bullet, y_bullet, 'bullet');
        bullet.owner = this;
        var x_velocity_bullet = this.bullet_speed * Math.sin(rotation_tank);
        var y_velocity_bullet = -this.bullet_speed * Math.cos(rotation_tank);

        bullet.setVelocity(x_velocity_bullet, y_velocity_bullet);
        bullet.setCollideWorldBounds(true);
        bullet.setBounce(1, 1);
        bullet.bounce_count = 0;
        bullet.body.onWorldBounds = true;

        return true;
    }
    update()
    {
        if (!this.alive)
        {
            return;
        }

        this.move();

        if (Phaser.Input.Keyboard.JustDown(this.controls.space) && this.ammo > 0)
        {
            if (this.shoot())
            {
                this.ammo -= 1;

                this.scene.time.delayedCall(this.reload_time, () =>
                {
                    this.ammo += 1;
                });
            }
        }
    }

    die()
    {
        this.alive = false;
        this.sprite.disableBody(true, true);
    }

}


// if (Phaser.Input.Keyboard.JustDown(cursors.space) && ammo > 0)
//     {
//         shoot();
//         ammo -= 1;
//         this.time.delayedCall(reload_time, function()
//         {
//             ammo += 1;
//         }
//     });





