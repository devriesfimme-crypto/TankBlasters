const POWERUP_RESPAWN_TIME = 15000;
const POWERUP_SIZE = 60;
const FORCE_POWERUP = null;

const POWERUP_TYPES = [
    { type: 'speed', color: '#ffcc00', label: 'SPEED' },
    { type: 'shield', color: '#68b6ec', label: 'SHIELD' },
    { type: 'reload', color: '#91bc60', label: 'RELOAD' },
    { type: 'reverse', color: '#a17bd0', label: 'REVERSE' },
    { type: 'big', color: '#e77b46', label: 'BIG' },
    { type: 'machine', color: '#dc6554', label: 'MG' }
];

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

        this.spawn();
    }

    create_textures()
    {
        for (let item of POWERUP_TYPES)
        {
            if (this.scene.textures.exists(item.type))
            {
                continue;
            }

            let texture = this.scene.textures.createCanvas(
                item.type, 128, 128
            );

            let ctx = texture.getContext();

            ctx.beginPath();
            ctx.arc(64, 64, 59, 0, Math.PI * 2);
            ctx.fillStyle = item.color;
            ctx.fill();

            ctx.strokeStyle = '#222222';
            ctx.lineWidth = 6;
            ctx.stroke();

            ctx.font = 'bold 22px Arial';
            ctx.fillStyle = '#222222';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(item.label, 64, 64);

            texture.refresh();
        }
    }

    get_position()
    {
        let positions = [];

        let margin = Math.ceil(
            (POWERUP_SIZE / this.tileSize - 1) / 2
        );

        for (let i = margin; i < this.map.length - margin; i++)
        {
            for (let j = margin; j < this.map[i].length - margin; j++)
            {
                let free = true;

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
                    let x = this.tileSize * j + this.tileSize / 2;
                    let y = this.tileSize * i + this.tileSize / 2;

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

        return Phaser.Utils.Array.GetRandom(positions);
    }

    spawn()
    {
        if (roundOver)
        {
            return;
        }

        let position = this.get_position();

        if (!position)
        {
            this.scene.time.delayedCall(1000, () =>
            {
                this.spawn();
            });

            return;
        }

        let item = POWERUP_TYPES.find(
            p => p.type === FORCE_POWERUP
        ) || Phaser.Utils.Array.GetRandom(POWERUP_TYPES);

        let powerup = this.group.create(
            position.x,
            position.y,
            item.type
        );

        powerup.setScale(POWERUP_SIZE / powerup.height);
        powerup.refreshBody();
        powerup.setDepth(1);

        powerup.type_of_powerup = item.type;
    }

    collect(player, powerup)
    {
        if (!powerup.active || roundOver || !player.alive)
        {
            return;
        }

        powerup.disableBody(true, true);

        if (powerup.type_of_powerup === 'reverse')
        {
            let opponent = this.players.find(
                other => other !== player
            );

            opponent.apply_powerup('reverse');
        }
        else
        {
            player.apply_powerup(powerup.type_of_powerup);
        }

        this.scene.time.delayedCall(0, () =>
        {
            powerup.destroy();
        });

        this.scene.time.delayedCall(POWERUP_RESPAWN_TIME, () =>
        {
            this.spawn();
        });
    }
}