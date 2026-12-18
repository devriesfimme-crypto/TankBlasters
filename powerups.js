// General power-up settings.
const POWERUP_RESPAWN_TIME = 15000;
const POWERUP_SIZE = 60;

// Set a specific power-up type for testing or use null for random selection.
const FORCE_POWERUP = null;

// Available power-ups with their own colors and labels.
const POWERUP_TYPES = [
    { type: 'speed', color: '#ffcc00', label: 'SPEED' },
    { type: 'shield', color: '#68b6ec', label: 'SHIELD' },
    { type: 'reload', color: '#91bc60', label: 'RELOAD' },
    { type: 'reverse', color: '#a17bd0', label: 'REVERSE' },
    { type: 'big', color: '#e77b46', label: 'BIG' },
    { type: 'machine', color: '#dc6554', label: 'MG' }
];

// Handles the spawning, collecting and respawning of all power-ups.
class PowerUpSystem
{
    constructor(scene, players, map, tileSize)
    {
        this.scene = scene;
        this.players = players;
        this.map = map;
        this.tileSize = tileSize;
        this.group = scene.physics.add.staticGroup();

        this.create_textures();

        // Detect when either player drives over a power-up.
        for (let player of players)
        {
            scene.physics.add.overlap(
                player.sprite,
                this.group,
                (tank, powerup) =>
                {
                    this.collect(player, powerup);
                }
            );
        }

        // Spawn the first power-up of the round.
        this.spawn();
    }

    // Generate images for power-ups that do not have their own image.
    create_textures()
    {
        for (let item of POWERUP_TYPES)
        {
            // Keep existing textures, such as the hand-drawn speed power-up.
            if (this.scene.textures.exists(item.type))
            {
                continue;
            }

            let texture = this.scene.textures.createCanvas(
                item.type, 128, 128
            );

            let ctx = texture.getContext();

            // Draw a colored circle.
            ctx.beginPath();
            ctx.arc(64, 64, 59, 0, Math.PI * 2);
            ctx.fillStyle = item.color;
            ctx.fill();

            // Draw the border of the circle.
            ctx.strokeStyle = '#222222';
            ctx.lineWidth = 6;
            ctx.stroke();

            // Place the name of the power-up in the center.
            ctx.font = 'bold 22px Arial';
            ctx.fillStyle = '#222222';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(item.label, 64, 64);

            texture.refresh();
        }
    }

    // Find a random free position in the arena.
    get_position()
    {
        let positions = [];

        // Calculate how many surrounding tiles need to be free.
        let margin = Math.ceil(
            (POWERUP_SIZE / this.tileSize - 1) / 2
        );

        // Loop through the map while keeping a margin from the edges.
        for (let i = margin; i < this.map.length - margin; i++)
        {
            for (let j = margin; j < this.map[i].length - margin; j++)
            {
                let free = true;

                // Check the surrounding tiles for obstacles.
                for (let di = -margin; di <= margin; di++)
                {
                    for (let dj = -margin; dj <= margin; dj++)
                    {
                        if (this.map[i + di]?.[j + dj] !== 0)
                        {
                            free = false;
                        }
                    }
                }

                if (free)
                {
                    // Convert the array indices to coordinates in the arena.
                    let x = this.tileSize * j + this.tileSize / 2;
                    let y = this.tileSize * i + this.tileSize / 2;

                    // Avoid spawning a power-up within 100 pixels of a player.
                    let nearPlayer = this.players.some(player =>
                        Math.hypot(
                            player.sprite.x - x,
                            player.sprite.y - y
                        ) < 100
                    );

                    if (!nearPlayer)
                    {
                        positions.push({ x: x, y: y });
                    }
                }
            }
        }

        // Randomly select one of the suitable positions.
        return Phaser.Utils.Array.GetRandom(positions);
    }

    // Spawn a new power-up.
    spawn()
    {
        if (roundOver)
        {
            return;
        }

        // let position = this.get_position();
        let position = this.get_position();

        // Try again after one second if no suitable position was found.
        if (!position)
        {
            this.scene.time.delayedCall(1000, () =>
            {
                this.spawn();
            });

            return;
        }

        // Select a specific power-up for testing or choose a random one.
        let item = POWERUP_TYPES.find(
            p => p.type === FORCE_POWERUP
        ) || Phaser.Utils.Array.GetRandom(POWERUP_TYPES);

        let powerup = this.group.create(
            position.x,
            position.y,
            item.type
        );

        // Resize the power-up while keeping its original proportions.
        powerup.setScale(POWERUP_SIZE / powerup.height);

        // Update the hitbox after resizing.
        powerup.refreshBody();
        powerup.setDepth(1);

        // Store the type so the correct effect can be applied.
        powerup.type_of_powerup = item.type;
    }

    // Handle a player collecting a power-up.
    collect(player, powerup)
    {
        // Prevent inactive power-ups from being collected again.
        if (!powerup.active || roundOver || !player.alive)
        {
            return;
        }

        powerup.disableBody(true, true);

        // Reverse controls affects the opponent instead of the collector.
        if (powerup.type_of_powerup === 'reverse')
        {
            let opponent = this.players.find(
                other => other !== player
            );

            opponent.apply_powerup('reverse');
        }
        else
        {
            // All other power-ups affect the player who collects them.
            player.apply_powerup(powerup.type_of_powerup);
        }

        // Remove the collected power-up after the current collision step.
        this.scene.time.delayedCall(0, () =>
        {
            powerup.destroy();
        });

        // Spawn a new power-up after the respawn time.
        this.scene.time.delayedCall(POWERUP_RESPAWN_TIME, () =>
        {
            this.spawn();
        });
    }
}