class Tank
{
    constructor(scene, x, y, skin, controls, bullets, walls)
    {
        this.scene = scene;
        this.controls = controls;
        this.bullets = bullets;
        this.walls = walls;
        // Create the tank and prevent it from leaving the arena.
        this.sprite = scene.physics.add.sprite(x, y, skin);
        this.sprite.setCollideWorldBounds(true);

        this.sprite.setScale(0.05);
        this.sprite.setOrigin(0.5, 0.63);

        // Create a circular hitbox
        // Divide by the scale because Phaser uses the original image size.
        var radius = 17 / this.sprite.scaleX;

        var offsetX = this.sprite.width * 0.5 - radius;
        var offsetY = this.sprite.height * 0.63 - radius;

        this.sprite.setCircle(radius, offsetX, offsetY);

        // Default tank properties.
        this.speed = 200;
        this.bullet_speed = 400;
        this.max_ammo = 4;
        this.ammo = this.max_ammo;
        this.reload_time = 5000;
        this.rotation_speed = 150;
        this.alive = true;
        this.shield = false;
        this.big_shot = false;

        this.speed_until = 0;
        this.reload_until = 0;
        this.reverse_until = 0;
        this.machine_until = 0;

        this.next_machine_shot = 0;
        this.ammo_graphics = scene.add.graphics();
        this.ammo_graphics.setDepth(15);
    }

    move()
    {
        let direction = 1;
        // Reverse both movement and rotation when tank is sabotaged.
        if (this.scene.time.now < this.reverse_until)
        {
            direction = -1;
        }
        //rotate with input
        if (this.controls.left.isDown)
        {
            this.sprite.setAngularVelocity(
                -this.rotation_speed * direction
            );
        }
        else if (this.controls.right.isDown)
        {
            this.sprite.setAngularVelocity(
                this.rotation_speed * direction
            );
        }
        else
        {
            this.sprite.setAngularVelocity(0);
        }

        var rotation = this.sprite.rotation;
        // Calculate horizontal and vertical velocity using the tank's rotation.

        // The y-component is negative because the screen's y-axis points downwards.
        var x_velocity = this.speed * Math.sin(rotation) * direction;
        var y_velocity = -this.speed * Math.cos(rotation) * direction;
        // Move forwards or backwards in the direction the tank is facing.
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


    shoot(large = false)
    {
        var rotation_tank = this.sprite.rotation;
        // Large bullets need more distance from the tank 
        var distance = large ? 38 : 28;
        // Calculate the bullet's starting position in front of the tank.

        var x_bullet = this.sprite.x +
            distance * Math.sin(rotation_tank);

        var y_bullet = this.sprite.y -
            distance * Math.cos(rotation_tank);
        // Create a line between the tank and the bullet's starting position.
        // This is used to prevent bullets from spawning through walls.
        var line = new Phaser.Geom.Line(
            this.sprite.x,
            this.sprite.y,
            x_bullet,
            y_bullet
        );

        for (let wall of this.walls.getChildren())
        {
            // Ignore walls that have already been destroyed.
            if (!wall.active)
            {
                continue;
            }

            let bounds = wall.getBounds();

            if (large)
            {
                bounds = new Phaser.Geom.Rectangle(
                    bounds.x - 13,
                    bounds.y - 13,
                    bounds.width + 26,
                    bounds.height + 26
                );
            }
            // Cancel the shot if a wall blocks the bullet's starting position.
            if (Phaser.Geom.Intersects.LineToRectangle(line, bounds))
            {
                return false;
            }
        }
        // Select the texture based on the type of bullet.
        var texture = large ? 'big_bullet' : 'bullet';

        var bullet = this.bullets.create(
            x_bullet,
            y_bullet,
            texture
        );
        // Store the owner to prevent players from hitting themselves.
        bullet.owner = this;
        // Identify large bullets for the wall collision.
        bullet.big_shot = large;

        if (large)
        {
            bullet.setCircle(13);
        }
        // Calculate bullet velocity using the direction of the tank.
        var x_velocity_bullet =
            this.bullet_speed * Math.sin(rotation_tank);

        var y_velocity_bullet =
            -this.bullet_speed * Math.cos(rotation_tank);

        bullet.setVelocity(x_velocity_bullet, y_velocity_bullet);
        // Allow bullets to bounce without losing speed, so scale is 1
        bullet.setCollideWorldBounds(true);
        bullet.setBounce(1, 1);
        // Track the number of bounces
        bullet.bounce_count = 0;
        bullet.body.onWorldBounds = true;

        return true;
    }
    // Increase movement speed for eight seconds.
    speed_boost()
    {
        this.speed = 300;
        this.speed_until = this.scene.time.now + 8000;
    }
    // Update the tank's movement, shooting and visual indicators every frame.
    update()
    {
        if (!this.alive)
        {
            return;
        }

        let now = this.scene.time.now;
        //  the default speed when the speed boost expires.
        if (now >= this.speed_until)
        {
            this.speed = 200;
        }

        this.move();

        let pressed = Phaser.Input.Keyboard.JustDown(
            this.controls.space
        );

        // Machine gun: holding the shooting key fires a bullet every 160 ms.
        if (now < this.machine_until)
        {
            if (this.controls.space.isDown &&
                now >= this.next_machine_shot)
            {
                this.shoot(false);

                this.next_machine_shot = now + 160;
            }
        }

        // Normal shooting
        else if (pressed && this.ammo > 0)
        {
            if (this.shoot(this.big_shot))
            {
                this.big_shot = false;
                this.ammo -= 1;

                let delay = this.reload_time;
                // Reduce the reload time while the reload power-up is active.
                if (now < this.reload_until)
                {
                    delay = 1500;
                }

                this.scene.time.delayedCall(delay, () =>
                {
                    this.ammo = Math.min(
                        this.ammo + 1,
                        this.max_ammo
                    );
                });
            }
        }
        // Draw ammunition first because draw_ammo() clears the graphics.
        this.draw_ammo();
        this.draw_powerups();
    }
    // Activate the effect corresponding to the collected power-up.
    apply_powerup(type)
    {
        let now = this.scene.time.now;

        switch (type)
        {
            case 'speed':
                this.speed_boost();
                break;

            case 'shield':
                this.shield = true;
                break;

            case 'reload':
                this.reload_until = now + 8000;
                break;

            case 'reverse':
                this.reverse_until = now + 5000;
                break;

            case 'big':
                this.big_shot = true;
                break;

            case 'machine':
                this.machine_until = now + 5000;
                this.next_machine_shot = now;
                break;
        }
    }
    // Disable the tank's physics body and remove its visual indicators.
    die()
    {
        this.alive = false;
        this.sprite.disableBody(true, true);
        this.ammo_graphics.clear();
    }
    // Draw the ammunition indicator and the shield above and around the tank.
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

        if (this.shield)
        {
            this.ammo_graphics.lineStyle(3, 0x52c9ff, 0.9);

            this.ammo_graphics.strokeCircle(
                this.sprite.x,
                this.sprite.y,
                26
            );
        }
    }
    // Display the remaining duration of each active temporary power-up.
    draw_powerups()
    {
        let now = this.scene.time.now;
        // Store the expiration time, total duration and color of each effect.
        let effects = [
            {
                until: this.speed_until,
                duration: 8000,
                color: 0xffcc00
            },
            {
                until: this.reload_until,
                duration: 8000,
                color: 0x91bc60
            },
            {
                until: this.reverse_until,
                duration: 5000,
                color: 0xa17bd0
            },
            {
                until: this.machine_until,
                duration: 5000,
                color: 0xdc6554
            }
        ];

        let x = this.sprite.x - 29;
        let y = this.sprite.y - 60;

        for (let effect of effects)
        {
            if (now < effect.until)
            {
                // Only display power-ups that have not expired.
                let remaining = effect.until - now;
                // Convert the remaining duration into a fraction between 0 and 1.
                let fraction = remaining / effect.duration;

                // Background
                this.ammo_graphics.fillStyle(0x222222);
                this.ammo_graphics.fillRoundedRect(
                    x, y, 58, 8, 2
                );

                // Remaining time
                this.ammo_graphics.fillStyle(effect.color);
                this.ammo_graphics.fillRect(
                    x + 2, y + 2, 54 * fraction, 4
                );
                // Stack multiple active power-up bars above each other.
                y -= 11;
            }
        }
    }

}
