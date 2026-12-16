class MenuScene extends Phaser.Scene
{
    constructor()
    {
        super('MenuScene');
    }

    preload()
    {
        this.load.image('menu_sand', 'assets/terrain/sand.png');
        this.load.image('menu_player1', 'assets/player1.png');
        this.load.image('menu_player2', 'assets/player2.png');
    }

    create(data)
    {
        // Background
        this.add.tileSprite(800, 440, 1600, 880, 'menu_sand');

        // Tanks
        this.add.image(280, 440, 'menu_player1')
            .setDisplaySize(170, 200)
            .setAngle(60);

        this.add.image(1320, 440, 'menu_player2')
            .setDisplaySize(170, 200)
            .setAngle(-60);

        // Dark overlay
        this.add.rectangle(800, 440, 1600, 880, 0x151915, 0.75);

        // Title
        this.add.text(800, 140, 'TANKBLASTERS', {
            fontFamily: 'Arial Black',
            fontSize: '110px',
            color: '#ebcf86',
            stroke: '#111111',
            strokeThickness: 8
        }).setOrigin(0.5);

        this.add.text(800, 230, 'LOCAL MULTIPLAYER', {
            fontSize: '26px',
            color: '#dddddd',
            letterSpacing: 8
        }).setOrigin(0.5);

        if (data.page === 'instructions')
        {
            this.show_instructions();
        }
        else if (data.page === 'maps')
        {
            this.show_maps();
        }
        else
        {
            this.create_button(800, 365, 'PLAY', () =>
            {
                score1 = 0;
                score2 = 0;
                this.scene.start('GameScene');
            });

            this.create_button(800, 490, 'SELECT MAP', () =>
            {
                this.scene.restart({ page: 'maps' });
            });

            this.create_button(800, 615, 'HOW TO PLAY', () =>
            {
                this.scene.restart({ page: 'instructions' });
            });
        }

    }

    create_button(x, y, label, action)
    {
        let button = this.add.rectangle(
            x, y, 560, 95, 0x354333
        );

        button.setStrokeStyle(3, 0x9b9d76);

        let text = this.add.text(x, y, label, {
            fontSize: '38px',
            fontFamily: 'Arial Black',
            color: '#ffffff'
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true });

        button.on('pointerover', () =>
        {
            button.setFillStyle(0xdbbe72);
            text.setColor('#222222');
        });

        button.on('pointerout', () =>
        {
            button.setFillStyle(0x354333);
            text.setColor('#ffffff');
        });

        button.on('pointerdown', action);
    }

    show_instructions()
    {
        this.add.text(530, 420,
            'PLAYER 1\n\nArrow keys: Move\nSpace: Shoot', {
                fontSize: '32px',
                color: '#a8d66d',
                align: 'center',
                lineSpacing: 15
            }).setOrigin(0.5);

        this.add.text(1070, 420,
            'PLAYER 2\n\nWASD: Move\nF: Shoot', {
                fontSize: '32px',
                color: '#ff7777',
                align: 'center',
                lineSpacing: 15
            }).setOrigin(0.5);

        this.add.text(800, 585,
            'Collect power-ups and be the first to win 5 rounds!', {
                fontSize: '26px',
                color: '#ffffff'
            }).setOrigin(0.5);

        this.create_button(800, 700, 'BACK', () =>
        {
            this.scene.restart({});
        });
    }

    show_maps()
    {
        this.create_button(800, 400, 'DESERT', () =>
        {
            score1 = 0;
            score2 = 0;
            this.scene.start('GameScene');
        });

        this.create_button(800, 650, 'BACK', () =>
        {
            this.scene.restart({});
        });
    }
}