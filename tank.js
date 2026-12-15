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
        this.ammo_graphics = scene.add.graphics();
        this.ammo_graphics.setDepth(15);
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

    speed_boost()
    {
        this.speed = 500;

        this.scene.time.delayedCall(8000, () =>
        {
            this.speed = 200;
        });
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
        this.draw_ammo();
    }

    die()
    {
        this.alive = false;
        this.sprite.disableBody(true, true);
        this.ammo_graphics.clear();
    }

    draw_ammo()
    {
        this.ammo_graphics.clear();

        if (!this.alive)
        {
            return;
        }

        var x = this.sprite.x - 25;
        var y = this.sprite.y - 40;

        // Dark background
        this.ammo_graphics.fillStyle(0x222222, 0.9);
        this.ammo_graphics.fillRoundedRect(x - 4, y - 4, 58, 16, 3);

        // Ammo indicators
        for (let i = 0; i < this.max_ammo; i++)
        {
            if (i < this.ammo)
            {
                this.ammo_graphics.fillStyle(0xffcc00);
            }
            else
            {
                this.ammo_graphics.fillStyle(0x666666);
            }

            this.ammo_graphics.fillRect(x + i * 13, y, 11, 8);
        }
    }

}







