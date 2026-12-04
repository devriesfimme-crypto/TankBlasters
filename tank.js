class Tank
{
    constructor(scene, x, y, skin, controls)
    {
        this.scene = scene;
        this.controls = controls;
        this.sprite = scene.physics.add.sprite(x, y, skin);
        this.sprite.setCollideWorldBounds(true);
        this.sprite.setScale(0.035);

        this.speed = 200;
        this.bullet_speed = 400;
        this.max_ammo = 4;
        this.ammo = this.max_ammo;
        this.reload_time = 5000;
        this.rotation_speed = 150;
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





