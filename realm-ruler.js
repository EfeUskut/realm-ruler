// === BOOT SCENE ===
class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }
    create() { this.scene.start('MainMenuScene'); }
}

// === MAIN MENU SCENE ===
class MainMenuScene extends Phaser.Scene {
    constructor() { super('MainMenuScene'); }

    create() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;
        const centerX = w / 2;

        this.drawTerrainBackground(w, h);
        this.drawTrees(w, h);
        this.drawTitleBanner(centerX);
        this.drawMenuButtons(centerX);
    }

    drawTerrainBackground(w, h) {
        const g = this.add.graphics();
        const tileSize = 16;
        const dirtColors = [0x6b4a2f, 0x7a5738, 0x5a3d24, 0x836142];
        const grassColors = [0x4a6741, 0x557a4a, 0x3d5a35];

        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                const isGrass = Math.random() < 0.12;
                const palette = isGrass ? grassColors : dirtColors;
                const color = palette[Math.floor(Math.random() * palette.length)];
                g.fillStyle(color, 1);
                g.fillRect(x, y, tileSize, tileSize);
            }
        }

        g.fillStyle(0x000000, 0.15);
        g.fillRect(0, 0, w, 40);
        g.fillRect(0, h - 40, w, 40);
    }

    drawTrees(w, h) {
        const g = this.add.graphics();
        const treeSpots = [
            {x: 60, y: 60}, {x: 60, y: 300}, {x: 60, y: 560},
            {x: w - 60, y: 60}, {x: w - 60, y: 300}, {x: w - 60, y: 560},
            {x: w / 2, y: 600}
        ];
        treeSpots.forEach(spot => this.drawPixelTree(g, spot.x, spot.y));
    }

    drawPixelTree(g, x, y) {
        const scale = 0.8 + Math.random() * 0.6;
        g.fillStyle(0x4a3020, 1);
        g.fillRect(x - 4 * scale, y + 10 * scale, 8 * scale, 16 * scale);
        g.fillStyle(0x2f4a2a, 1);
        g.fillRect(x - 20 * scale, y - 20 * scale, 40 * scale, 24 * scale);
        g.fillStyle(0x3d6134, 1);
        g.fillRect(x - 15 * scale, y - 26 * scale, 30 * scale, 20 * scale);
        g.fillStyle(0x4f7a43, 1);
        g.fillRect(x - 8 * scale, y - 30 * scale, 16 * scale, 12 * scale);
    }

    drawTitleBanner(centerX) {
        const g = this.add.graphics();
        g.fillStyle(0x3b2415, 0.9);
        g.fillRoundedRect(centerX - 260, 60, 520, 100, 8);
        g.lineStyle(4, 0x1f130b, 1);
        g.strokeRoundedRect(centerX - 260, 60, 520, 100, 8);

        this.add.text(centerX, 90, 'REALM RULER', {
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#d97b3f',
            stroke: '#2b160a',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(centerX, 138, 'Bir krallık yönet, halkını mutlu tut', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#e8d5b5'
        }).setOrigin(0.5);
    }

    drawMenuButtons(centerX) {
        this.createWoodButton(centerX, 340, 240, 58, 'Oyuna Başla', () => {
            this.scene.start('MainGameScene');
        });

        this.createWoodButton(centerX, 410, 220, 48, 'Nasıl Oynanır?', () => {
            this.toggleHowToOverlay();
        });
    }

    createWoodButton(x, y, w, h, label, onClick) {
        const base = 0x6b4426;
        const hoverColor = 0x84582f;

        const btnBg = this.add.rectangle(x, y, w, h, base)
            .setStrokeStyle(3, 0x2b160a)
            .setInteractive({ useHandCursor: true });

        this.add.rectangle(x, y - h / 2 + 4, w - 10, 4, 0x9c7247, 0.6);

        this.add.text(x, y, label, {
            fontFamily: 'Georgia, serif',
            fontSize: '22px',
            color: '#f2e3c6'
        }).setOrigin(0.5);

        btnBg.on('pointerover', () => btnBg.setFillStyle(hoverColor));
        btnBg.on('pointerout', () => btnBg.setFillStyle(base));
        btnBg.on('pointerdown', onClick);

        return btnBg;
    }

    toggleHowToOverlay() {
        if (this.overlayOpen === undefined) this.overlayOpen = false;
        this.overlayOpen = !this.overlayOpen;

        if (!this.overlayBg) {
            const centerX = this.cameras.main.width / 2;
            const centerY = this.cameras.main.height / 2;

            this.overlayBg = this.add.rectangle(centerX, centerY, 700, 400, 0x1f130b, 0.92)
                .setStrokeStyle(4, 0x6b4426);
            this.overlayText = this.add.text(centerX, centerY,
                'Krallığını yönet:\n\n- Çiftlik, ev, pazar ve kışla inşa et\n- Vergi, tayın ve sınır politikalarını ayarla\n- Halkını mutlu tut, aksi halde isyan çıkar\n- Gün sonunda hedeflerine ulaş, kazan!',
                { fontFamily: 'Arial', fontSize: '18px', color: '#f2e3c6', align: 'center', lineSpacing: 8 }
            ).setOrigin(0.5);
        }

        this.overlayBg.setVisible(this.overlayOpen);
        this.overlayText.setVisible(this.overlayOpen);
    }
}

// === BİNA TANIMLARI ===
const BUILDING_TYPES = {
    farm: {
        name: 'Çiftlik',
        cost: 30,
        description: '+4 Yemek / gün',
        onBuild: (state) => {},
        onTick: (state) => { state.food += 4; }
    },
    house: {
        name: 'Ev',
        cost: 40,
        description: '+5 Nüfus Kapasitesi',
        onBuild: (state) => { state.populationCap += 5; },
        onTick: (state) => {}
    },
    market: {
        name: 'Pazar',
        cost: 50,
        description: 'Nüfusa bağlı Altın üretir',
        onBuild: (state) => {},
        onTick: (state) => { state.gold += Math.max(1, Math.floor(state.population / 3)); }
    },
    barracks: {
        name: 'Kışla',
        cost: 60,
        description: '+5 Savunma',
        onBuild: (state) => { state.defense = (state.defense || 0) + 5; },
        onTick: (state) => {}
    }
};

// === POLİTİKA TANIMLARI ===
const POLICY_DEFS = {
    tax: {
        label: 'Vergi Oranı',
        options: {
            low:    { name: 'Düşük',  effectText: 'Etki yok',              goldBonus: 0, happinessDelta: 0 },
            medium: { name: 'Orta',   effectText: '+3 Altın, -2 Mutluluk', goldBonus: 3, happinessDelta: -2 },
            high:   { name: 'Yüksek', effectText: '+7 Altın, -5 Mutluluk', goldBonus: 7, happinessDelta: -5 }
        }
    },
    rations: {
        label: 'Tayın',
        options: {
            normal:  { name: 'Normal',  effectText: 'Standart tüketim',          consumptionMultiplier: 1,   happinessDelta: 0 },
            reduced: { name: 'Kısıtlı', effectText: '%30 az tüketim, -4 Mutluluk', consumptionMultiplier: 0.7, happinessDelta: -4 }
        }
    },
    border: {
        label: 'Sınır Politikası',
        options: {
            open:   { name: 'Açık',   effectText: 'Hızlı büyüme, -3 Savunma, -1 Mutluluk', growthAmount: 2, growthHappinessReq: 40, defenseDelta: -3, happinessDelta: -1 },
            closed: { name: 'Kapalı', effectText: 'Yavaş büyüme, +3 Savunma, +1 Mutluluk', growthAmount: 1, growthHappinessReq: 60, defenseDelta: 3,  happinessDelta: 1 }
        }
    }
};

// === RASTGELE EVENT TANIMLARI ===
const RANDOM_EVENTS = [
    {
        id: 'raid',
        title: 'Haydut Baskını!',
        description: 'Bir haydut çetesi köyünüzü tehdit ediyor. Ne yapacaksınız?',
        choices: [
            {
                label: 'Altın Öde (-25 Altın)',
                apply: (state) => {
                    const paid = Math.min(25, state.gold);
                    state.gold -= paid;
                    return `Haydutlara ${paid} altın ödendi, köy güvende kaldı.`;
                }
            },
            {
                label: 'Savunmana Güven',
                apply: (state) => {
                    if (state.defense >= 10) {
                        state.happiness = Math.min(100, state.happiness + 2);
                        return 'Kışlaların sayesinde saldırı püskürtüldü! Halk cesaretlendi (+2 Mutluluk).';
                    } else {
                        state.population = Math.max(0, state.population - 1);
                        state.happiness = Math.max(0, state.happiness - 8);
                        return 'Savunma yetersizdi... -1 Nüfus, -8 Mutluluk.';
                    }
                }
            }
        ]
    },
    {
        id: 'harvest',
        title: 'Bereketli Hasat',
        description: 'Bu yıl hasat beklenenden bol oldu. Fazlalığı ne yapmalı?',
        choices: [
            {
                label: 'Pazarda Sat (+15 Altın)',
                apply: (state) => { state.gold += 15; return '+15 Altın kazanıldı.'; }
            },
            {
                label: 'Depola (+15 Yemek)',
                apply: (state) => { state.food += 15; return '+15 Yemek depolandı.'; }
            }
        ]
    },
    {
        id: 'plague',
        title: 'Veba Salgını',
        description: 'Köyde bir hastalık yayılıyor. Nasıl karşılık vereceksiniz?',
        choices: [
            {
                label: 'Karantina Uygula (-20 Altın)',
                apply: (state) => {
                    const paid = Math.min(20, state.gold);
                    state.gold -= paid;
                    return `Karantina sayesinde kayıp yaşanmadı (-${paid} Altın).`;
                }
            },
            {
                label: 'Doğal Bağışıklığa Güven',
                apply: (state) => {
                    if (state.happiness >= 60) {
                        return 'Halk güçlüydü, salgın kayıpsız atlatıldı.';
                    } else {
                        const popLoss = Math.max(1, Math.ceil(state.population * 0.2));
                        state.population = Math.max(0, state.population - popLoss);
                        return `Salgın can aldı... -${popLoss} Nüfus.`;
                    }
                }
            }
        ]
    },
    {
        id: 'merchant',
        title: 'Gezgin Tüccar',
        description: 'Gezgin bir tüccar köyünüze uğradı, kalıcı bir yatırım teklif ediyor.',
        choices: [
            {
                label: 'Yatırım Yap (-30 Altın)',
                apply: (state) => {
                    if (state.gold < 30) {
                        return 'Yeterli altının yoktu, tüccar teklifini geri çekti.';
                    }
                    state.gold -= 30;
                    state.populationCap += 3;
                    return '+3 kalıcı Nüfus Kapasitesi kazanıldı.';
                }
            },
            {
                label: 'Teşekkür Et, Geç',
                apply: (state) => 'Tüccar yoluna devam etti, bir şey değişmedi.'
            }
        ]
    }
];

// === KÖY DUVARI (palisade) ===
// Haritanın ortasında 11x11'lik kare. Kenar tile'ları duvar, içi inşa alanı (9x9).
const VILLAGE_WALL = { col0: 4, row0: 2, col1: 14, row1: 12 };

// === SAVAŞ DENGESİ ===
// Düşman, köy askerinin yarısı kadar güçlü (yarı can + daha düşük vuruş).
// Sonuç: 1 köy askeri tam olarak 2 düşman öldürüp 3.'sünde düşüyor.
const COMBAT = {
    soldier: { hp: 100, damage: 25, attackMs: 600, speed: 46, range: 30 },
    enemy:   { hp: 50,  damage: 17, attackMs: 600, speed: 40, range: 30 },
    wallHitsToBreak: 50,      // 1 düşman duvarı 50 vuruşta yıkar
    wallRange: 44,            // düşmanın duvara vurabildiği mesafe
    enemyAggroRange: 150,     // bu mesafedeki askere yönelir
    soldiersPerBarracks: 2,
    lootGoldPerEnemy: 10
};

// === MERKEZİ OYUN DURUMU (gameState) ===
const gameState = {
    gold: 100,
    food: 50,
    population: 5,
    populationCap: 10,
    happiness: 70,
    day: 1,
    defense: 0,
    revoltCount: 0,
    policies: { tax: 'low', rations: 'normal', border: 'closed' },
    pendingPolicies: { tax: 'low', rations: 'normal', border: 'closed' },
    tickDurationMs: 10000 // TEST İÇİN GEÇİCİ: 1 gün = 10 saniye (normalde 180000 / 3 dakika)
};

// === OYUN DURUMUNU SIFIRLA ("Tekrar Oyna" için) ===
function resetGameState() {
    gameState.gold = 100;
    gameState.food = 50;
    gameState.population = 5;
    gameState.populationCap = 10;
    gameState.happiness = 70;
    gameState.day = 1;
    gameState.defense = 0;
    gameState.revoltCount = 0;
    gameState.policies = { tax: 'low', rations: 'normal', border: 'closed' };
    gameState.pendingPolicies = { tax: 'low', rations: 'normal', border: 'closed' };
}

// === MAIN GAME SCENE ===
class MainGameScene extends Phaser.Scene {
    constructor() { super('MainGameScene'); }

    // Kenney "RTS Pack: Medieval" (CC0) — 128px retina sprite'lar, ekranda 64px'e küçültülüyor
    preload() {
        this.load.setPath('assets/');
        this.load.image('bld_farm', 'buildings/farm.png');
        this.load.image('bld_farm_blades', 'buildings/farm-blades.png');
        this.load.image('bld_house', 'buildings/house.png');
        this.load.image('bld_market', 'buildings/market.png');
        this.load.image('bld_barracks', 'buildings/barracks.png');
        this.load.image('unit_soldier', 'units/soldier.png');
        this.load.image('unit_enemy', 'units/enemy.png');
    }

    create() {
        this.gridCols = 20;
        this.gridRows = 15;
        this.tileSize = 64;
        this.worldWidth = this.gridCols * this.tileSize;
        this.worldHeight = this.gridRows * this.tileSize;
        this.worldMargin = 160;

        this.tileData = Array.from({ length: this.gridRows }, () => Array(this.gridCols).fill(null));
        this.buildingObjects = {};
        this.placedBuildingsList = [];
        this.suppressTileClick = false;
        this.buildMenuOpen = false;
        this.govMenuOpen = false;
        this.eventModalOpen = false;
        this.lowHappinessStreak = 0;
        this.gameEnded = false;
        this.nextEventDay = gameState.day + Phaser.Math.Between(3, 5);

        this.raidActive = false;
        this.raidSpawnComplete = false;
        this.raidUnits = [];

        this.worldContainer = this.add.container(0, 0);
        this.hudContainer = this.add.container(0, 0);

        this.drawWorldBorder();
        this.drawGrid();
        this.buildVillageWall();
        this.setupCameras();
        this.setupCameraControls();
        this.buildHud();
        this.createBuildMenu();
        this.createGovernmentMenu();
        this.createEventModal();
        this.createDebugPanel();
        this.setupDayCycle();
        this.refreshHud();
        this.updateTimerDisplay(this.tickDuration);
    }

    update(time, delta) {
        if (this.gameEnded) return;

        // Baskın, event modalı açıkken de sürer — sadece gün sayacı durur.
        if (this.raidActive) this.updateRaid(delta);

        if (this.eventModalOpen) return;

        this.tickElapsed += delta;
        const remaining = Math.max(0, this.tickDuration - this.tickElapsed);
        this.updateTimerDisplay(remaining);

        const pct = Phaser.Math.Clamp(this.tickElapsed / this.tickDuration, 0, 1);
        this.dayProgressFill.setSize(this.cameras.main.width * pct, 4);

        if (this.tickElapsed >= this.tickDuration) {
            this.tickElapsed = 0;
            this.advanceDay();
        }
    }

    // === ZENGİN ARAZİ DOKUSU (grid hissi olmadan organik çim/toprak) ===
    drawRichTerrain(g, w, h) {
        g.fillStyle(0x4f7042, 1);
        g.fillRect(0, 0, w, h);

        const patchCount = Math.floor((w * h) / 3500);
        for (let i = 0; i < patchCount; i++) {
            const isDirt = Math.random() < 0.28;
            const palette = isDirt
                ? [0x6b4a2f, 0x7a5738, 0x5a3d24]
                : [0x5c8049, 0x466339, 0x6a9457];
            const color = palette[Math.floor(Math.random() * palette.length)];
            const x = Math.random() * w;
            const y = Math.random() * h;
            const r = 20 + Math.random() * 45;

            g.fillStyle(color, 0.5 + Math.random() * 0.3);
            g.fillEllipse(x, y, r * (0.8 + Math.random() * 0.4), r * (0.6 + Math.random() * 0.5));
        }

        const detailCount = Math.floor((w * h) / 900);
        for (let i = 0; i < detailCount; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const type = Math.random();

            if (type < 0.6) {
                g.lineStyle(1.5, 0x3a5230, 0.6);
                const bladeLen = 3 + Math.random() * 4;
                const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
                g.lineBetween(x, y, x + Math.cos(angle) * bladeLen, y + Math.sin(angle) * bladeLen);
            } else if (type < 0.85) {
                g.fillStyle(0x776b5d, 0.5);
                g.fillCircle(x, y, 1.5 + Math.random() * 1.5);
            } else {
                g.fillStyle(0x2f2013, 0.15);
                g.fillCircle(x, y, 3 + Math.random() * 3);
            }
        }
    }

    // === DOĞAL SINIR: DAĞLAR + NEHİR ===
    drawWorldBorder() {
        const margin = this.worldMargin;
        const w = this.worldWidth;
        const h = this.worldHeight;
        const g = this.add.graphics();

        // Vahşi doğa zemini (dış bölge)
        g.fillStyle(0x33422f, 1);
        g.fillRect(-margin, -margin, w + margin * 2, margin);
        g.fillRect(-margin, h, w + margin * 2, margin);
        g.fillRect(-margin, 0, margin, h);
        g.fillRect(w, 0, margin, h);

        // Üç kenar: dağ silsilesi
        this.drawMountainRow(g, -margin, w + margin, -40, -1);
        this.drawMountainColumn(g, -margin, h + margin, -40, -1);
        this.drawMountainColumn(g, -margin, h + margin, w + 40, 1);

        // Alt kenar: nehir
        this.drawRiverStrip(g, -margin, h + 60, w + margin, h + 60, 55);

        this.worldContainer.add(g);
    }

    drawMountainRow(g, startX, endX, baseY, peakDirection) {
        const length = endX - startX;
        const peakCount = Math.max(4, Math.floor(Math.abs(length) / 90));
        for (let i = 0; i < peakCount; i++) {
            const t = peakCount === 1 ? 0 : i / (peakCount - 1);
            const baseX = startX + length * t;
            const peakHeight = 70 + Math.random() * 50;
            const peakWidth = Math.abs(length) / peakCount * 1.5;
            const tipY = baseY + peakDirection * peakHeight;

            g.fillStyle(0x4a4658, 1);
            g.fillTriangle(baseX - peakWidth / 2, baseY, baseX + peakWidth / 2, baseY, baseX, tipY);

            g.fillStyle(0x8a8a9a, 0.85);
            const snowY = baseY + peakDirection * peakHeight * 0.65;
            g.fillTriangle(baseX - peakWidth * 0.22, snowY, baseX + peakWidth * 0.22, snowY, baseX, tipY);
        }
    }

    drawMountainColumn(g, startY, endY, baseX, peakDirection) {
        const length = endY - startY;
        const peakCount = Math.max(4, Math.floor(Math.abs(length) / 90));
        for (let i = 0; i < peakCount; i++) {
            const t = peakCount === 1 ? 0 : i / (peakCount - 1);
            const baseY = startY + length * t;
            const peakHeight = 70 + Math.random() * 50;
            const peakWidth = Math.abs(length) / peakCount * 1.5;
            const tipX = baseX + peakDirection * peakHeight;

            g.fillStyle(0x4a4658, 1);
            g.fillTriangle(baseX, baseY - peakWidth / 2, baseX, baseY + peakWidth / 2, tipX, baseY);

            g.fillStyle(0x8a8a9a, 0.85);
            const snowX = baseX + peakDirection * peakHeight * 0.65;
            g.fillTriangle(snowX, baseY - peakWidth * 0.22, snowX, baseY + peakWidth * 0.22, tipX, baseY);
        }
    }

    drawRiverStrip(g, x1, y1, x2, y2, width) {
        const segments = 24;
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const baseX = x1 + (x2 - x1) * t;
            const baseY = y1 + (y2 - y1) * t;
            const dx = x2 - x1, dy = y2 - y1;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const wobble = Math.sin(t * Math.PI * 4) * (width * 0.3);
            const px = baseX + nx * wobble;
            const py = baseY + ny * wobble;

            g.fillStyle(0x2c5e73, 1);
            g.fillEllipse(px, py, width, width * 0.7);
        }

        for (let i = 0; i < segments; i += 3) {
            const t = i / segments;
            const baseX = x1 + (x2 - x1) * t;
            const baseY = y1 + (y2 - y1) * t;
            const dx = x2 - x1, dy = y2 - y1;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const wobble = Math.sin(t * Math.PI * 4) * (width * 0.3);

            g.fillStyle(0x6fb3c9, 0.5);
            g.fillCircle(baseX + nx * wobble, baseY + ny * wobble, width * 0.15);
        }
    }

    // === ARAZİ + ARSA SINIRLARI + TILE TIKLAMA ===
    drawGrid() {
        const g = this.add.graphics();
        this.drawRichTerrain(g, this.worldWidth, this.worldHeight);

        g.lineStyle(1, 0x1f2b18, 0.15);
        for (let row = 0; row <= this.gridRows; row++) {
            g.lineBetween(0, row * this.tileSize, this.worldWidth, row * this.tileSize);
        }
        for (let col = 0; col <= this.gridCols; col++) {
            g.lineBetween(col * this.tileSize, 0, col * this.tileSize, this.worldHeight);
        }

        this.worldContainer.add(g);

        this.input.on('pointerup', (pointer) => {
            if (this.suppressTileClick) { this.suppressTileClick = false; return; }
            if (this.isDragging) return;
            if (this.buildMenuOpen || this.govMenuOpen || this.eventModalOpen) return;

            const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
            const col = Math.floor(worldPoint.x / this.tileSize);
            const row = Math.floor(worldPoint.y / this.tileSize);
            if (col < 0 || col >= this.gridCols || row < 0 || row >= this.gridRows) return;

            if (!this.isBuildableTile(col, row)) {
                this.showCenterHint('Sadece köy duvarının içine inşa edebilirsin!');
                return;
            }

            if (this.tileData[row][col]) return;

            this.openBuildMenu(col, row);
        });
    }

    // === İKİ KAMERA: DÜNYA (pan/zoom) + HUD (sabit) ===
    setupCameras() {
        const margin = this.worldMargin;
        this.cameras.main.setBounds(-margin, -margin, this.worldWidth + margin * 2, this.worldHeight + margin * 2);
        this.cameras.main.centerOn(this.worldWidth / 2, this.worldHeight / 2);
        this.cameras.main.setZoom(0.8);

        this.hudCamera = this.cameras.add(0, 0, this.cameras.main.width, this.cameras.main.height);
        this.hudCamera.setScroll(0, 0);

        this.cameras.main.ignore(this.hudContainer);
        this.hudCamera.ignore(this.worldContainer);
    }

    // === SÜRÜKLE-GEZ + TEKERLEKLE ZOOM ===
    setupCameraControls() {
        this.isDragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let camStartX = 0;
        let camStartY = 0;

        this.input.on('pointerdown', (pointer) => {
            dragStartX = pointer.x;
            dragStartY = pointer.y;
            camStartX = this.cameras.main.scrollX;
            camStartY = this.cameras.main.scrollY;
            this.isDragging = false;
        });

        this.input.on('pointermove', (pointer) => {
            if (!pointer.isDown) return;
            const dx = pointer.x - dragStartX;
            const dy = pointer.y - dragStartY;

            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                this.isDragging = true;
            }

            if (this.isDragging) {
                this.cameras.main.scrollX = camStartX - dx / this.cameras.main.zoom;
                this.cameras.main.scrollY = camStartY - dy / this.cameras.main.zoom;
            }
        });

        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
            const zoomChange = deltaY > 0 ? -0.1 : 0.1;
            const newZoom = Phaser.Math.Clamp(this.cameras.main.zoom + zoomChange, 0.5, 1.4);
            this.cameras.main.setZoom(newZoom);
        });
    }

    // === HUD (AoE2 tarzı ikon + sayı çubuğu) ===
    buildHud() {
        const w = this.cameras.main.width;
        const barHeight = 52;
        const midY = barHeight / 2;

        const bar = this.add.rectangle(w / 2, midY, w, barHeight, 0x2b160a, 0.95)
            .setStrokeStyle(3, 0x1a0e06);
        this.hudContainer.add(bar);

        const topHighlight = this.add.rectangle(w / 2, 3, w - 8, 2, 0x9c7247, 0.5);
        this.hudContainer.add(topHighlight);

        const iconGfx = this.add.graphics();
        this.hudContainer.add(iconGfx);

        this.drawCoinIcon(iconGfx, 26, midY);
        this.goldText = this.addHudText(40, midY, '');
        this.addDivider(iconGfx, 95, barHeight);

        this.drawFoodIcon(iconGfx, 118, midY);
        this.foodText = this.addHudText(132, midY, '');
        this.addDivider(iconGfx, 185, barHeight);

        this.drawHouseIcon(iconGfx, 208, midY);
        this.popText = this.addHudText(224, midY, '');
        this.addDivider(iconGfx, 295, barHeight);

        this.drawHeartIcon(iconGfx, 318, midY);
        this.happinessBarBg = this.add.rectangle(400, midY, 90, 14, 0x3b2415)
            .setStrokeStyle(1, 0x6b4426);
        this.happinessBarFill = this.add.rectangle(357, midY, 0, 14, 0x557a4a)
            .setOrigin(0, 0.5);
        this.hudContainer.add(this.happinessBarBg);
        this.hudContainer.add(this.happinessBarFill);
        this.happinessPercentText = this.add.text(400, midY, '', {
            fontFamily: 'Arial', fontSize: '10px', color: '#ffffff',
            stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5);
        this.hudContainer.add(this.happinessPercentText);
        this.addDivider(iconGfx, 460, barHeight);

        this.drawSunIcon(iconGfx, 482, midY);
        this.dayText = this.addHudText(496, midY, '');
        this.addDivider(iconGfx, 555, barHeight);

        this.drawClockIcon(iconGfx, 578, midY);
        this.timerText = this.addHudText(592, midY, '');

        this.addHudButton(740, midY, 90, 34, 'İnşa Et', () => {
            this.showCenterHint('Boş bir araziye tıklayarak inşa et!');
        });
        this.addHudButton(845, midY, 90, 34, 'Yönetim', () => {
            this.openGovernmentMenu();
        });
    }

    // === TEST PANELİ (geçici — geliştirme bittiğinde kaldırılabilir) ===
    createDebugPanel() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        const label = this.add.text(w - 10, h - 138, 'TEST PANELİ', {
            fontFamily: 'Arial', fontSize: '11px', color: '#c1445a'
        }).setOrigin(1, 0.5);
        this.hudContainer.add(label);

        this.createDebugButton(w - 10, h - 112, 'Baskın Başlat', () => {
            if (this.gameEnded) return;
            this.startRaid();
        });

        this.createDebugButton(w - 10, h - 82, 'Günü Bitir', () => {
            if (this.eventModalOpen || this.gameEnded) return;
            this.tickElapsed = 0;
            this.advanceDay();
        });

        this.createDebugButton(w - 10, h - 52, 'Mutluluk -30', () => {
            gameState.happiness = Math.max(0, gameState.happiness - 30);
            this.refreshHud();
        });

        this.createDebugButton(w - 10, h - 22, "Gün 29'a Atla", () => {
            gameState.day = 29;
            this.refreshHud();
        });
    }

    createDebugButton(x, y, label, onClick) {
        const btn = this.add.rectangle(x, y, 140, 24, 0x3b2415)
            .setOrigin(1, 0.5)
            .setStrokeStyle(1, 0xc1445a)
            .setInteractive({ useHandCursor: true });
        const text = this.add.text(x - 70, y, label, {
            fontFamily: 'Arial', fontSize: '11px', color: '#f2e3c6'
        }).setOrigin(0.5);

        btn.on('pointerover', () => btn.setFillStyle(0x4a2f1c));
        btn.on('pointerout', () => btn.setFillStyle(0x3b2415));
        btn.on('pointerdown', () => {
            this.suppressTileClick = true;
            onClick();
        });

        this.hudContainer.add(btn);
        this.hudContainer.add(text);
    }

    // === GÜN/TICK DÖNGÜSÜ ===
    setupDayCycle() {
        this.tickDuration = gameState.tickDurationMs;
        this.tickElapsed = 0;

        const w = this.cameras.main.width;
        const barY = 54;

        this.dayProgressBg = this.add.rectangle(w / 2, barY, w, 4, 0x1a0e06, 0.6);
        this.dayProgressFill = this.add.rectangle(0, barY, 0, 4, 0xd97b3f, 0.9).setOrigin(0, 0.5);
        this.hudContainer.add(this.dayProgressBg);
        this.hudContainer.add(this.dayProgressFill);
    }

    advanceDay() {
        if (this.gameEnded) return;

        gameState.day += 1;

        // Politika değişikliklerini uygula (bu tick'ten itibaren geçerli)
        const previousBorder = gameState.policies.border;
        gameState.policies = { ...gameState.pendingPolicies };
        if (gameState.policies.border !== previousBorder) {
            gameState.defense += POLICY_DEFS.border.options[gameState.policies.border].defenseDelta;
        }

        // Bina üretim/tüketim etkileri
        this.placedBuildingsList.forEach(b => {
            BUILDING_TYPES[b.type].onTick(gameState);
        });

        // Vergi bonusu
        const taxDef = POLICY_DEFS.tax.options[gameState.policies.tax];
        gameState.gold += taxDef.goldBonus;

        // Yemek tüketimi (tayın politikasına göre)
        const rationsDef = POLICY_DEFS.rations.options[gameState.policies.rations];
        const foodConsumption = Math.max(0, Math.round(gameState.population * rationsDef.consumptionMultiplier));

        if (gameState.food >= foodConsumption) {
            gameState.food -= foodConsumption;
            gameState.happiness = Math.min(100, gameState.happiness + 2);
        } else {
            gameState.food = 0;
            gameState.happiness = Math.max(0, gameState.happiness - 10);
        }

        // Politikaların günlük mutluluk etkisi
        const borderDef = POLICY_DEFS.border.options[gameState.policies.border];
        const dailyHappinessDelta = taxDef.happinessDelta + rationsDef.happinessDelta + borderDef.happinessDelta;
        gameState.happiness = Phaser.Math.Clamp(gameState.happiness + dailyHappinessDelta, 0, 100);

        // Nüfus büyümesi (sınır politikasına göre)
        if (gameState.happiness >= borderDef.growthHappinessReq && gameState.population < gameState.populationCap && gameState.food >= gameState.population) {
            gameState.population = Math.min(gameState.populationCap, gameState.population + borderDef.growthAmount);
        }

        // Nüfus sıfırlanma kontrolü
        if (gameState.population <= 0) {
            this.triggerGameEnd('defeat', 'Nüfus sıfıra düştü');
            return;
        }

        // İsyan kontrolü
        if (gameState.happiness < 20) {
            this.lowHappinessStreak += 1;
        } else {
            this.lowHappinessStreak = 0;
        }

        if (this.lowHappinessStreak >= 3) {
            this.triggerRevolt();
            this.lowHappinessStreak = 0;
        }

        // Kritik negatif altın kontrolü (güvenlik amaçlı)
        if (!this.gameEnded && gameState.gold < -50) {
            this.triggerGameEnd('defeat', 'Hazine iflas etti');
        }

        // 30. gün kontrolü (Zafer)
        if (!this.gameEnded && gameState.day >= 30) {
            const fullTargetsMet = gameState.population >= 50 && gameState.gold >= 500;
            this.triggerGameEnd('victory', fullTargetsMet
                ? 'Hedeflenen nüfus ve altına ulaşıldı!'
                : '30 gün boyunca krallık ayakta kaldı!');
        }

        this.refreshHud();
        this.flashHudText(this.foodText);
        this.flashHudText(this.goldText);
        this.flashHudText(this.dayText);

        if (!this.gameEnded) {
            this.maybeTriggerEvent();
        }
    }

    triggerRevolt() {
        const popLoss = Math.ceil(gameState.population * 0.3);
        const goldLoss = Math.floor(gameState.gold * 0.5);

        gameState.population = Math.max(0, gameState.population - popLoss);
        gameState.gold = Math.max(0, gameState.gold - goldLoss);
        gameState.revoltCount += 1;

        this.showCenterHint(`İSYAN! -${popLoss} Nüfus, -${goldLoss} Altın`);

        if (gameState.population <= 0) {
            this.triggerGameEnd('defeat', 'İsyan sonrası nüfus sıfırlandı');
            return;
        }

        if (gameState.revoltCount >= 2) {
            this.triggerGameEnd('defeat', 'İki kez isyan yaşandı');
            return;
        }

        // İsyanın kargaşasında dışarıdan akıncılar köye saldırır.
        this.startRaid();
    }

    triggerGameEnd(result, reason) {
        if (this.gameEnded) return;
        this.gameEnded = true;

        const stats = {
            day: gameState.day,
            population: gameState.population,
            gold: gameState.gold,
            happiness: gameState.happiness
        };

        this.time.delayedCall(800, () => {
            this.scene.start('GameOverScene', { result, reason, stats });
        });
    }

    // === RASTGELE EVENT SİSTEMİ ===
    maybeTriggerEvent() {
        if (gameState.day < this.nextEventDay) return;

        const event = Phaser.Utils.Array.GetRandom(RANDOM_EVENTS);
        this.openEventModal(event);
        this.nextEventDay = gameState.day + Phaser.Math.Between(3, 5);
    }

    createEventModal() {
        const cx = this.cameras.main.width / 2;
        const cy = this.cameras.main.height / 2;

        this.eventModalContainer = this.add.container(cx, cy).setVisible(false);
        this.hudContainer.add(this.eventModalContainer);

        const bg = this.add.rectangle(0, 0, 480, 260, 0x1f130b, 0.98).setStrokeStyle(4, 0xb5451b);
        this.eventModalContainer.add(bg);

        this.eventTitleText = this.add.text(0, -95, '', {
            fontFamily: 'Georgia, serif', fontSize: '22px', color: '#d97b3f'
        }).setOrigin(0.5);
        this.eventModalContainer.add(this.eventTitleText);

        this.eventDescText = this.add.text(0, -45, '', {
            fontFamily: 'Arial', fontSize: '14px', color: '#e8d5b5',
            align: 'center', wordWrap: { width: 420 }
        }).setOrigin(0.5);
        this.eventModalContainer.add(this.eventDescText);

        this.eventChoiceButtons = [];
        const xPositions = [-120, 120];
        for (let i = 0; i < 2; i++) {
            const btn = this.add.rectangle(xPositions[i], 60, 210, 70, 0x3b2415)
                .setStrokeStyle(2, 0x6b4426)
                .setInteractive({ useHandCursor: true });
            const label = this.add.text(xPositions[i], 60, '', {
                fontFamily: 'Arial', fontSize: '13px', color: '#f2e3c6',
                align: 'center', wordWrap: { width: 190 }
            }).setOrigin(0.5);

            this.eventModalContainer.add(btn);
            this.eventModalContainer.add(label);
            this.eventChoiceButtons.push({ btn, label });
        }
    }

    openEventModal(event) {
        this.eventModalOpen = true;
        this.eventTitleText.setText(event.title);
        this.eventDescText.setText(event.description);

        event.choices.forEach((choice, i) => {
            const { btn, label } = this.eventChoiceButtons[i];
            label.setText(choice.label);
            btn.setFillStyle(0x3b2415);

            btn.removeAllListeners();
            btn.on('pointerover', () => btn.setFillStyle(0x4a2f1c));
            btn.on('pointerout', () => btn.setFillStyle(0x3b2415));
            btn.on('pointerdown', () => {
                this.suppressTileClick = true;
                const resultText = choice.apply(gameState);

                gameState.happiness = Phaser.Math.Clamp(gameState.happiness, 0, 100);
                gameState.gold = Math.max(0, gameState.gold);
                gameState.food = Math.max(0, gameState.food);
                gameState.population = Math.max(0, gameState.population);

                this.refreshHud();
                this.closeEventModal();
                this.showCenterHint(resultText);

                if (gameState.population <= 0) {
                    this.triggerGameEnd('defeat', 'Nüfus sıfıra düştü');
                }
            });
        });

        this.eventModalContainer.setVisible(true);
    }

    closeEventModal() {
        this.eventModalOpen = false;
        this.eventModalContainer.setVisible(false);
    }

    refreshHud() {
        this.goldText.setText(`${gameState.gold}`);
        this.foodText.setText(`${gameState.food}`);
        this.popText.setText(`${gameState.population}/${gameState.populationCap}`);
        this.dayText.setText(`Gün ${gameState.day}`);
        this.updateHappinessBar();
    }

    updateHappinessBar() {
        const pct = gameState.happiness / 100;
        const maxWidth = 84;
        this.happinessBarFill.setSize(maxWidth * pct, 14);
        this.happinessPercentText.setText(`${gameState.happiness}%`);

        let color = 0x557a4a;
        if (gameState.happiness < 30) color = 0xb5451b;
        else if (gameState.happiness < 60) color = 0xc99a3b;

        this.happinessBarFill.setFillStyle(color);
    }

    updateTimerDisplay(remainingMs) {
        const totalSeconds = Math.ceil(remainingMs / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        this.timerText.setText(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    }

    flashHudText(textObj) {
        textObj.setScale(1.3);
        this.tweens.add({
            targets: textObj,
            scale: 1,
            duration: 300,
            ease: 'Cubic.Out'
        });
    }

    // === İNŞA MENÜSÜ ===
    createBuildMenu() {
        const cx = this.cameras.main.width / 2;
        const cy = this.cameras.main.height / 2;

        this.buildMenuContainer = this.add.container(cx, cy).setVisible(false);
        this.hudContainer.add(this.buildMenuContainer);

        const bg = this.add.rectangle(0, 0, 420, 340, 0x1f130b, 0.97).setStrokeStyle(4, 0x6b4426);
        this.buildMenuContainer.add(bg);

        const title = this.add.text(0, -150, 'İnşa Et', {
            fontFamily: 'Georgia, serif', fontSize: '24px', color: '#d97b3f'
        }).setOrigin(0.5);
        this.buildMenuContainer.add(title);

        const positions = [
            { x: -105, y: -55 }, { x: 105, y: -55 },
            { x: -105, y: 45 }, { x: 105, y: 45 }
        ];

        Object.keys(BUILDING_TYPES).forEach((key, i) => {
            const pos = positions[i];
            this.buildMenuContainer.add(this.createBuildOption(pos.x, pos.y, key));
        });

        const cancelBtn = this.add.rectangle(0, 140, 140, 38, 0x6b4426)
            .setStrokeStyle(2, 0x2b160a)
            .setInteractive({ useHandCursor: true });
        const cancelText = this.add.text(0, 140, 'İptal', {
            fontFamily: 'Arial', fontSize: '15px', color: '#f2e3c6'
        }).setOrigin(0.5);

        cancelBtn.on('pointerover', () => cancelBtn.setFillStyle(0x84582f));
        cancelBtn.on('pointerout', () => cancelBtn.setFillStyle(0x6b4426));
        cancelBtn.on('pointerdown', () => {
            this.suppressTileClick = true;
            this.closeBuildMenu();
        });

        this.buildMenuContainer.add(cancelBtn);
        this.buildMenuContainer.add(cancelText);
    }

    createBuildOption(x, y, key) {
        const def = BUILDING_TYPES[key];
        const optContainer = this.add.container(x, y);

        const optBg = this.add.rectangle(0, 0, 190, 90, 0x3b2415)
            .setStrokeStyle(2, 0x6b4426)
            .setInteractive({ useHandCursor: true });
        optContainer.add(optBg);

        const iconWrap = this.add.container(0, -26);
        this.createBuildingVisual(iconWrap, key, 34);
        optContainer.add(iconWrap);

        const nameText = this.add.text(0, -2, def.name, {
            fontFamily: 'Arial', fontSize: '15px', color: '#f2e3c6'
        }).setOrigin(0.5);
        const costText = this.add.text(0, 16, `${def.cost} Altın`, {
            fontFamily: 'Arial', fontSize: '13px', color: '#d4af37'
        }).setOrigin(0.5);
        const descText = this.add.text(0, 33, def.description, {
            fontFamily: 'Arial', fontSize: '11px', color: '#a8c3b0'
        }).setOrigin(0.5);

        optContainer.add(nameText);
        optContainer.add(costText);
        optContainer.add(descText);

        optBg.on('pointerover', () => optBg.setFillStyle(0x4a2f1c));
        optBg.on('pointerout', () => optBg.setFillStyle(0x3b2415));
        optBg.on('pointerdown', () => {
            this.suppressTileClick = true;
            const success = this.placeBuilding(this.buildMenuTargetCol, this.buildMenuTargetRow, key);
            if (success) this.closeBuildMenu();
        });

        return optContainer;
    }

    openBuildMenu(col, row) {
        this.buildMenuTargetCol = col;
        this.buildMenuTargetRow = row;
        this.buildMenuOpen = true;
        this.buildMenuContainer.setVisible(true);
    }

    closeBuildMenu() {
        this.buildMenuOpen = false;
        this.buildMenuContainer.setVisible(false);
    }

    // === BİNA YERLEŞTİRME ===
    placeBuilding(col, row, type) {
        const def = BUILDING_TYPES[type];

        if (!this.isBuildableTile(col, row)) return false;

        if (gameState.gold < def.cost) {
            this.showFloatingMessage(col, row, 'Yetersiz Altın!', '#c1445a');
            return false;
        }

        gameState.gold -= def.cost;
        def.onBuild(gameState);

        const cx = col * this.tileSize + this.tileSize / 2;
        const cy = row * this.tileSize + this.tileSize / 2;

        const container = this.add.container(cx, cy).setScale(0);
        this.createBuildingVisual(container, type, this.tileSize);
        this.worldContainer.add(container);

        this.tweens.add({
            targets: container,
            scale: 1,
            duration: 300,
            ease: 'Back.Out'
        });

        this.tileData[row][col] = type;
        this.buildingObjects[`${col}_${row}`] = container;
        this.placedBuildingsList.push({ type, col, row });

        this.refreshHud();
        this.showFloatingMessage(col, row, `-${def.cost} Altın`, '#d97b3f');

        return true;
    }

    showFloatingMessage(col, row, text, color) {
        this.showFloatingWorld(
            col * this.tileSize + this.tileSize / 2,
            row * this.tileSize + this.tileSize / 2,
            text, color
        );
    }

    showFloatingWorld(worldX, worldY, text, color) {
        const x = worldX;
        const y = worldY - 25;

        const msg = this.add.text(x, y, text, {
            fontFamily: 'Arial', fontSize: '15px', color: color
        }).setOrigin(0.5);
        this.worldContainer.add(msg);

        this.tweens.add({
            targets: msg,
            y: y - 30,
            alpha: 0,
            duration: 900,
            ease: 'Cubic.Out',
            onComplete: () => msg.destroy()
        });
    }

    showCenterHint(text) {
        if (this.centerHintText) this.centerHintText.destroy();
        const cx = this.cameras.main.width / 2;
        this.centerHintText = this.add.text(cx, 100, text, {
            fontFamily: 'Arial', fontSize: '16px', color: '#f2e3c6',
            backgroundColor: '#2b160acc', padding: { x: 12, y: 6 }
        }).setOrigin(0.5);
        this.hudContainer.add(this.centerHintText);

        this.tweens.add({
            targets: this.centerHintText,
            alpha: 0,
            delay: 1200,
            duration: 500,
            onComplete: () => {
                if (this.centerHintText) { this.centerHintText.destroy(); this.centerHintText = null; }
            }
        });
    }

    // === BİNA GÖRSELLERİ (Kenney "RTS Pack: Medieval" sprite'ları) ===
    // Sprite'lar 128px; `size` ekranda kaplayacakları piksel (dünyada tile boyutu, menüde daha küçük).
    createBuildingVisual(container, type, size) {
        // Kışla sprite'ı kendi karesinde alta yaslı çizilmiş; diğerleriyle optik hizası için yukarı alınıyor.
        const yOffset = type === 'barracks' ? -size * 0.156 : 0;

        const sprite = this.add.image(0, yOffset, `bld_${type}`).setDisplaySize(size, size);
        container.add(sprite);

        // Çiftliğin değirmen kanatları ayrı bir sprite — sürekli dönüyor.
        if (type === 'farm') {
            const bladeSize = size * 0.45;
            const blades = this.add.image(0, -size * 0.156, 'bld_farm_blades')
                .setDisplaySize(bladeSize, bladeSize);
            container.add(blades);

            this.tweens.add({
                targets: blades,
                angle: 360,
                duration: 9000,
                repeat: -1,
                ease: 'Linear'
            });
        }
    }

    // === KÖY DUVARI ===
    isBuildableTile(col, row) {
        return col > VILLAGE_WALL.col0 && col < VILLAGE_WALL.col1
            && row > VILLAGE_WALL.row0 && row < VILLAGE_WALL.row1;
    }

    buildVillageWall() {
        this.wallSegments = [];
        this.wallBreached = false;

        const { col0, row0, col1, row1 } = VILLAGE_WALL;
        const maxHp = COMBAT.wallHitsToBreak * COMBAT.enemy.damage;
        const rotationFor = { up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 };

        for (let row = row0; row <= row1; row++) {
            for (let col = col0; col <= col1; col++) {
                const onEdge = (col === col0 || col === col1 || row === row0 || row === row1);
                if (!onEdge) continue;

                // Kazıkların sivri ucu köyün dışını gösterir.
                let dir;
                if (row === row0) dir = 'up';
                else if (row === row1) dir = 'down';
                else if (col === col0) dir = 'left';
                else dir = 'right';

                const g = this.add.graphics();
                g.setPosition(col * this.tileSize + this.tileSize / 2, row * this.tileSize + this.tileSize / 2);
                g.setRotation(rotationFor[dir]);
                this.drawPalisade(g, 1);
                this.worldContainer.add(g);

                this.wallSegments.push({ col, row, x: g.x, y: g.y, hp: maxHp, maxHp, g, alive: true });
            }
        }
    }

    // Her zaman 'yukarı' yönünde çizilir; segmentin Graphics'i döndürülerek diğer kenarlara uyarlanır.
    drawPalisade(g, healthRatio) {
        g.clear();

        const brokenCount = healthRatio > 0.66 ? 0 : (healthRatio > 0.33 ? 1 : 2);
        const stakes = [-24, -8, 8, 24];

        // Kazıkları bağlayan yatay kiriş
        g.fillStyle(0x3b2415, 1);
        g.fillRect(-32, 4, 64, 10);
        g.fillStyle(0x6b4426, 1);
        g.fillRect(-32, 5, 64, 7);

        stakes.forEach((px, i) => {
            const broken = i >= stakes.length - brokenCount;

            if (broken) {
                g.fillStyle(0x3b2415, 1);
                g.fillRect(px - 8, -2, 16, 22);
                g.fillStyle(0x6f4a2d, 1);
                g.fillRect(px - 6, 0, 12, 19);
                g.fillStyle(0x2b1c10, 1);
                g.fillTriangle(px - 6, 0, px, 5, px + 6, 0);   // kırılmış, çentikli üst
            } else {
                g.fillStyle(0x3b2415, 1);
                g.fillRect(px - 8, -14, 16, 34);
                g.fillTriangle(px - 8, -12, px + 8, -12, px, -28);

                g.fillStyle(0x8a5a2b, 1);
                g.fillRect(px - 6, -12, 12, 31);
                g.fillTriangle(px - 6, -11, px + 6, -11, px, -25);

                g.fillStyle(0xa0703a, 1);
                g.fillRect(px - 6, -12, 4, 31);
            }
        });
    }

    damageWallSegment(seg, amount) {
        if (!seg.alive) return;

        seg.hp -= amount;

        if (seg.hp <= 0) {
            seg.alive = false;
            this.wallBreached = true;
            this.spawnPuff(seg.x, seg.y, 0x8a5a2b, 16);
            seg.g.destroy();
            this.showCenterHint('Duvar yıkıldı!');
            return;
        }

        this.drawPalisade(seg.g, seg.hp / seg.maxHp);
        seg.g.setAlpha(0.6);
        this.tweens.add({ targets: seg.g, alpha: 1, duration: 130 });
    }

    nearestWallSegment(x, y) {
        let best = null;
        let bestDist = Infinity;
        for (const seg of this.wallSegments) {
            if (!seg.alive) continue;
            const d = Phaser.Math.Distance.Between(x, y, seg.x, seg.y);
            if (d < bestDist) { bestDist = d; best = seg; }
        }
        return best;
    }

    // Yıkılmış segment = duvardaki gedik. Düşmanlar içeri buradan girer.
    nearestBreach(x, y) {
        let best = null;
        let bestDist = Infinity;
        for (const seg of this.wallSegments) {
            if (seg.alive) continue;
            const d = Phaser.Math.Distance.Between(x, y, seg.x, seg.y);
            if (d < bestDist) { bestDist = d; best = seg; }
        }
        return best;
    }

    villageCenter() {
        return {
            x: (VILLAGE_WALL.col0 + VILLAGE_WALL.col1 + 1) / 2 * this.tileSize,
            y: (VILLAGE_WALL.row0 + VILLAGE_WALL.row1 + 1) / 2 * this.tileSize
        };
    }

    // Duvarın iç yüzü — askerlerimiz bu alanın içinde tutulur.
    villageInnerBounds() {
        return {
            left:   (VILLAGE_WALL.col0 + 1) * this.tileSize,
            right:  VILLAGE_WALL.col1 * this.tileSize,
            top:    (VILLAGE_WALL.row0 + 1) * this.tileSize,
            bottom: VILLAGE_WALL.row1 * this.tileSize
        };
    }

    // Duvarın dış yüzü — düşmanlar bu alanın dışında tutulur.
    // İki sınır arasında tam bir tile (duvarın kendisi) kalır, böylece
    // iki taraf sağlam duvarın üzerinden birbirine vuramaz.
    villageOuterBounds() {
        return {
            left:   VILLAGE_WALL.col0 * this.tileSize,
            right:  (VILLAGE_WALL.col1 + 1) * this.tileSize,
            top:    VILLAGE_WALL.row0 * this.tileSize,
            bottom: (VILLAGE_WALL.row1 + 1) * this.tileSize
        };
    }

    // Sınıra tam oturan asker de "içeride" sayılmalı — bu yüzden kapsayıcı karşılaştırma.
    isInsideVillage(x, y) {
        const b = this.villageInnerBounds();
        return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
    }

    // Gedikten geçen düşmanın hedefi: gediğin bir tile içerisi.
    breachEntryPoint(seg) {
        const c = this.villageCenter();
        const dx = c.x - seg.x;
        const dy = c.y - seg.y;
        const d = Math.hypot(dx, dy) || 1;
        return { x: seg.x + (dx / d) * this.tileSize * 1.3, y: seg.y + (dy / d) * this.tileSize * 1.3 };
    }

    // Sağlam duvardan sızmayı engeller: içeri düşen noktayı en yakın kenardan dışarı iter.
    keepOutsideVillage(x, y) {
        const b = this.villageOuterBounds();
        if (x <= b.left || x >= b.right || y <= b.top || y >= b.bottom) return { x, y };

        const dLeft = x - b.left, dRight = b.right - x;
        const dTop = y - b.top, dBottom = b.bottom - y;
        const min = Math.min(dLeft, dRight, dTop, dBottom);

        if (min === dLeft) return { x: b.left, y };
        if (min === dRight) return { x: b.right, y };
        if (min === dTop) return { x, y: b.top };
        return { x, y: b.bottom };
    }

    // === BASKIN: SPAWN ===
    startRaid() {
        if (this.raidActive || this.gameEnded) return;

        this.raidActive = true;
        this.raidSpawnComplete = false;
        this.raidUnits = [];

        const enemyCount = Phaser.Math.Clamp(3 + Math.floor(gameState.day / 6), 3, 10);
        const side = Phaser.Utils.Array.GetRandom(['top', 'left', 'right']);

        this.showCenterHint(`Düşman saldırısı! ${enemyCount} akıncı köye yaklaşıyor...`);

        for (let i = 0; i < enemyCount; i++) {
            this.time.delayedCall(i * 260, () => {
                if (this.gameEnded) return;
                const pos = this.raidSpawnPoint(side, i, enemyCount);
                this.spawnUnit('enemy', pos.x, pos.y);
            });
        }
        this.time.delayedCall(enemyCount * 260 + 60, () => { this.raidSpawnComplete = true; });

        // Kışla varsa askerlerimiz kışlanın dibinde toplanır.
        const barracks = this.placedBuildingsList.filter(b => b.type === 'barracks');
        barracks.forEach((b, bi) => {
            for (let i = 0; i < COMBAT.soldiersPerBarracks; i++) {
                this.time.delayedCall(300 + (bi * COMBAT.soldiersPerBarracks + i) * 240, () => {
                    if (this.gameEnded) return;
                    const bx = b.col * this.tileSize + this.tileSize / 2;
                    const by = b.row * this.tileSize + this.tileSize / 2;
                    const angle = Math.PI * 0.25 + i * (Math.PI / 2);
                    this.spawnUnit('soldier', bx + Math.cos(angle) * 42, by + Math.sin(angle) * 42);
                });
            }
        });

        if (barracks.length === 0) {
            this.time.delayedCall(1400, () => {
                if (!this.gameEnded) this.showCenterHint('Kışlan yok — duvarı savunacak asker yok!');
            });
        }
    }

    // Düşmanlar dağların eteğinde, köyün dışında belirir.
    raidSpawnPoint(side, i, count) {
        const spread = (i - (count - 1) / 2) * 54;
        const foot = 34;
        if (side === 'top')  return { x: this.worldWidth / 2 + spread, y: -foot };
        if (side === 'left') return { x: -foot, y: this.worldHeight / 2 + spread };
        return { x: this.worldWidth + foot, y: this.worldHeight / 2 + spread };
    }

    spawnUnit(side, x, y) {
        const def = COMBAT[side];
        const sprite = this.add.image(x, y, side === 'soldier' ? 'unit_soldier' : 'unit_enemy');
        sprite.setDisplaySize(72, 72);
        const fullScale = sprite.scaleX;
        sprite.setScale(0).setAlpha(0);
        this.worldContainer.add(sprite);

        const barBg = this.add.rectangle(x, y - 24, 26, 4, 0x1a0e06, 0.85).setAlpha(0);
        const barFill = this.add.rectangle(x - 13, y - 24, 26, 4,
            side === 'soldier' ? 0x4a8ed6 : 0xc1445a).setOrigin(0, 0.5).setAlpha(0);
        this.worldContainer.add(barBg);
        this.worldContainer.add(barFill);

        // Pat diye belirmesin: küçük bir toz bulutu + büyüyerek gelme
        this.spawnPuff(x, y, side === 'soldier' ? 0x9fd0f0 : 0xd98a6a, 12);
        this.tweens.add({ targets: sprite, scale: fullScale, alpha: 1, duration: 380, ease: 'Back.Out' });
        this.tweens.add({ targets: [barBg, barFill], alpha: 1, duration: 380 });

        const unit = { side, def, sprite, barBg, barFill, hp: def.hp, maxHp: def.hp, attackTimer: 0, alive: true, fullScale };
        this.raidUnits.push(unit);
        return unit;
    }

    spawnPuff(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 12 + Math.random() * 24;
            const dot = this.add.circle(x, y, 2 + Math.random() * 3, color, 0.9);
            this.worldContainer.add(dot);

            this.tweens.add({
                targets: dot,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0,
                scale: 0.2,
                duration: 420 + Math.random() * 280,
                ease: 'Cubic.Out',
                onComplete: () => dot.destroy()
            });
        }
    }

    // === BASKIN: SAVAŞ DÖNGÜSÜ ===
    updateRaid(delta) {
        const living = this.raidUnits.filter(u => u.alive);
        const enemies = living.filter(u => u.side === 'enemy');
        const soldiers = living.filter(u => u.side === 'soldier');

        for (const unit of living) {
            this.updateUnit(unit, delta, enemies, soldiers);
        }

        if (this.raidSpawnComplete && enemies.length === 0) this.endRaid();
    }

    updateUnit(unit, delta, enemies, soldiers) {
        const target = this.pickTarget(unit, enemies, soldiers);
        if (!target) return;

        const dx = target.x - unit.sprite.x;
        const dy = target.y - unit.sprite.y;
        const dist = Math.hypot(dx, dy) || 1;

        if (dist > target.range) {
            const step = Math.min(unit.def.speed * delta / 1000, dist);
            let nx = unit.sprite.x + (dx / dist) * step;
            let ny = unit.sprite.y + (dy / dist) * step;

            // Duvar sağlamken askerlerimiz köyün içinde kalır; gedik açılınca dışarı çıkabilirler.
            if (unit.side === 'soldier' && !this.wallBreached) {
                const b = this.villageInnerBounds();
                nx = Phaser.Math.Clamp(nx, b.left, b.right);
                ny = Phaser.Math.Clamp(ny, b.top, b.bottom);
            }

            // Düşmanlar sağlam duvarın içinden geçemez; ancak gediğe yakınsalar içeri girebilirler.
            if (unit.side === 'enemy' && !this.isInsideVillage(unit.sprite.x, unit.sprite.y)) {
                const breach = this.nearestBreach(nx, ny);
                const throughGap = breach &&
                    Phaser.Math.Distance.Between(nx, ny, breach.x, breach.y) < this.tileSize * 1.4;
                if (!throughGap) {
                    const pushed = this.keepOutsideVillage(nx, ny);
                    nx = pushed.x;
                    ny = pushed.y;
                }
            }

            unit.sprite.setPosition(nx, ny);
            unit.sprite.setFlipX(dx < 0);
            unit.attackTimer = 0;
        } else {
            unit.attackTimer -= delta;
            if (unit.attackTimer <= 0) {
                unit.attackTimer = unit.def.attackMs;
                target.hit();
                this.attackPulse(unit);
            }
        }

        this.syncUnitBars(unit);
    }

    pickTarget(unit, enemies, soldiers) {
        if (unit.side === 'soldier') {
            const foe = this.nearestUnit(unit, enemies);
            if (!foe) return null;
            return {
                x: foe.sprite.x, y: foe.sprite.y, range: unit.def.range,
                hit: () => this.unitAttack(unit, foe)
            };
        }

        // Düşman: sadece duvarın kendi tarafındaki askere saldırabilir —
        // sağlam duvarın ardındaki askere ulaşamaz, önce duvarı yıkması gerekir.
        const ux = unit.sprite.x;
        const uy = unit.sprite.y;
        const unitInside = this.isInsideVillage(ux, uy);

        const foe = this.nearestUnit(unit, soldiers);
        if (foe && this.isInsideVillage(foe.sprite.x, foe.sprite.y) === unitInside
            && Phaser.Math.Distance.Between(ux, uy, foe.sprite.x, foe.sprite.y) < COMBAT.enemyAggroRange) {
            return {
                x: foe.sprite.x, y: foe.sprite.y, range: unit.def.range,
                hit: () => this.unitAttack(unit, foe)
            };
        }

        if (!unitInside) {
            // Duvarda gedik açıldıysa oradan içeri süzülür.
            const breach = this.nearestBreach(ux, uy);
            if (breach) {
                const entry = this.breachEntryPoint(breach);
                return { x: entry.x, y: entry.y, range: 8, hit: () => {} };
            }

            const seg = this.nearestWallSegment(ux, uy);
            if (seg) {
                return {
                    x: seg.x, y: seg.y, range: COMBAT.wallRange,
                    hit: () => this.damageWallSegment(seg, unit.def.damage)
                };
            }
        }

        // İçeride ve karşısında kimse kalmadı: köyün ortasını yağmalar.
        const center = this.villageCenter();
        return { x: center.x, y: center.y, range: 30, hit: () => this.enemyLoot(unit) };
    }

    nearestUnit(from, candidates) {
        let best = null;
        let bestDist = Infinity;
        for (const c of candidates) {
            if (!c.alive) continue;
            const d = Phaser.Math.Distance.Between(from.sprite.x, from.sprite.y, c.sprite.x, c.sprite.y);
            if (d < bestDist) { bestDist = d; best = c; }
        }
        return best;
    }

    unitAttack(attacker, foe) {
        if (!foe.alive) return;

        foe.hp -= attacker.def.damage;
        this.slashFx(foe.sprite.x, foe.sprite.y);

        if (foe.hp <= 0) this.killUnit(foe);
        else this.syncUnitBars(foe);
    }

    killUnit(unit) {
        unit.alive = false;
        unit.barBg.destroy();
        unit.barFill.destroy();
        this.spawnPuff(unit.sprite.x, unit.sprite.y, unit.side === 'soldier' ? 0x4a8ed6 : 0xc1445a, 10);

        this.tweens.add({
            targets: unit.sprite,
            alpha: 0,
            angle: unit.side === 'soldier' ? -80 : 80,
            duration: 520,
            ease: 'Cubic.In',
            onComplete: () => unit.sprite.destroy()
        });
    }

    enemyLoot(unit) {
        unit.alive = false;
        unit.barBg.destroy();
        unit.barFill.destroy();

        gameState.gold = Math.max(0, gameState.gold - COMBAT.lootGoldPerEnemy);
        this.refreshHud();
        this.showFloatingWorld(unit.sprite.x, unit.sprite.y, `-${COMBAT.lootGoldPerEnemy} Altın`, '#c1445a');

        this.tweens.add({
            targets: unit.sprite,
            alpha: 0,
            duration: 420,
            onComplete: () => unit.sprite.destroy()
        });
    }

    syncUnitBars(unit) {
        const pct = Phaser.Math.Clamp(unit.hp / unit.maxHp, 0, 1);
        unit.barBg.setPosition(unit.sprite.x, unit.sprite.y - 24);
        unit.barFill.setPosition(unit.sprite.x - 13, unit.sprite.y - 24);
        unit.barFill.setSize(26 * pct, 4);
    }

    attackPulse(unit) {
        this.tweens.add({
            targets: unit.sprite,
            scaleX: unit.fullScale * 1.18,
            scaleY: unit.fullScale * 1.18,
            duration: 90,
            yoyo: true,
            ease: 'Quad.Out'
        });
    }

    slashFx(x, y) {
        const spark = this.add.circle(x, y, 9, 0xffffff, 0.85);
        this.worldContainer.add(spark);
        this.tweens.add({
            targets: spark,
            scale: 0.2,
            alpha: 0,
            duration: 190,
            onComplete: () => spark.destroy()
        });
    }

    endRaid() {
        if (!this.raidActive) return;
        this.raidActive = false;

        this.showCenterHint('Baskın püskürtüldü!');

        // Hayatta kalan askerlerimiz geri çekilir.
        this.raidUnits.filter(u => u.alive).forEach(u => {
            u.alive = false;
            u.barBg.destroy();
            u.barFill.destroy();
            this.tweens.add({
                targets: u.sprite,
                alpha: 0,
                duration: 700,
                delay: 700,
                onComplete: () => u.sprite.destroy()
            });
        });

        this.raidUnits = [];
    }

    // === YÖNETİM / POLİTİKA MENÜSÜ ===
    createGovernmentMenu() {
        const cx = this.cameras.main.width / 2;
        const cy = this.cameras.main.height / 2;

        this.govMenuContainer = this.add.container(cx, cy).setVisible(false);
        this.hudContainer.add(this.govMenuContainer);

        const bg = this.add.rectangle(0, 0, 580, 460, 0x1f130b, 0.97).setStrokeStyle(4, 0x6b4426);
        this.govMenuContainer.add(bg);

        const title = this.add.text(0, -205, 'Yönetim / Politikalar', {
            fontFamily: 'Georgia, serif', fontSize: '22px', color: '#d97b3f'
        }).setOrigin(0.5);
        this.govMenuContainer.add(title);

        this.policyButtons = {};
        this.policyStatusTexts = {};

        this.buildPolicyRow('tax', -155, [-165, 0, 165]);
        this.buildPolicyRow('rations', -35, [-100, 100]);
        this.buildPolicyRow('border', 85, [-100, 100]);

        const note = this.add.text(0, 175, '* Politika değişiklikleri bir sonraki gün başlar', {
            fontFamily: 'Arial', fontSize: '12px', color: '#a8c3b0'
        }).setOrigin(0.5);
        this.govMenuContainer.add(note);

        const closeBtn = this.add.rectangle(0, 205, 140, 36, 0x6b4426)
            .setStrokeStyle(2, 0x2b160a)
            .setInteractive({ useHandCursor: true });
        const closeText = this.add.text(0, 205, 'Kapat', {
            fontFamily: 'Arial', fontSize: '15px', color: '#f2e3c6'
        }).setOrigin(0.5);

        closeBtn.on('pointerover', () => closeBtn.setFillStyle(0x84582f));
        closeBtn.on('pointerout', () => closeBtn.setFillStyle(0x6b4426));
        closeBtn.on('pointerdown', () => {
            this.suppressTileClick = true;
            this.closeGovernmentMenu();
        });

        this.govMenuContainer.add(closeBtn);
        this.govMenuContainer.add(closeText);

        this.refreshPolicyHighlights();
    }

    buildPolicyRow(categoryKey, labelY, xOffsets) {
        const def = POLICY_DEFS[categoryKey];
        const optionKeys = Object.keys(def.options);

        const label = this.add.text(-260, labelY, def.label, {
            fontFamily: 'Arial', fontSize: '15px', color: '#e8d5b5'
        }).setOrigin(0, 0.5);
        this.govMenuContainer.add(label);

        const status = this.add.text(-260, labelY + 18, '', {
            fontFamily: 'Arial', fontSize: '11px', color: '#f2c14e'
        }).setOrigin(0, 0.5);
        this.govMenuContainer.add(status);
        this.policyStatusTexts[categoryKey] = status;

        const buttonY = labelY + 40;

        optionKeys.forEach((optKey, i) => {
            const optDef = def.options[optKey];
            const x = xOffsets[i];
            const btnW = xOffsets.length === 3 ? 150 : 180;

            const btn = this.add.rectangle(x, buttonY, btnW, 46, 0x3b2415)
                .setStrokeStyle(2, 0x6b4426)
                .setInteractive({ useHandCursor: true });
            const nameText = this.add.text(x, buttonY - 9, optDef.name, {
                fontFamily: 'Arial', fontSize: '14px', color: '#f2e3c6'
            }).setOrigin(0.5);
            const effectText = this.add.text(x, buttonY + 10, optDef.effectText, {
                fontFamily: 'Arial', fontSize: '9px', color: '#a8c3b0'
            }).setOrigin(0.5);

            const key = `${categoryKey}_${optKey}`;
            this.policyButtons[key] = { rect: btn, state: 'default' };

            btn.on('pointerover', () => {
                if (this.policyButtons[key].state !== 'active') btn.setFillStyle(0x4a2f1c);
            });
            btn.on('pointerout', () => this.refreshPolicyHighlights());
            btn.on('pointerdown', () => {
                this.suppressTileClick = true;
                gameState.pendingPolicies[categoryKey] = optKey;
                this.refreshPolicyHighlights();
            });

            this.govMenuContainer.add(btn);
            this.govMenuContainer.add(nameText);
            this.govMenuContainer.add(effectText);
        });
    }

    refreshPolicyHighlights() {
        Object.keys(POLICY_DEFS).forEach(categoryKey => {
            const activeOpt = gameState.policies[categoryKey];
            const pendingOpt = gameState.pendingPolicies[categoryKey];

            Object.keys(POLICY_DEFS[categoryKey].options).forEach(optKey => {
                const entry = this.policyButtons[`${categoryKey}_${optKey}`];
                if (!entry) return;

                if (optKey === activeOpt && optKey === pendingOpt) {
                    entry.rect.setStrokeStyle(4, 0xd97b3f);
                    entry.rect.setFillStyle(0x4a2f1c);
                    entry.state = 'active';
                } else if (optKey === pendingOpt) {
                    entry.rect.setStrokeStyle(3, 0xf2c14e);
                    entry.rect.setFillStyle(0x3b2415);
                    entry.state = 'pending';
                } else {
                    entry.rect.setStrokeStyle(2, 0x6b4426);
                    entry.rect.setFillStyle(0x3b2415);
                    entry.state = 'default';
                }
            });

            const statusText = this.policyStatusTexts[categoryKey];
            if (activeOpt !== pendingOpt) {
                const pendingName = POLICY_DEFS[categoryKey].options[pendingOpt].name;
                statusText.setText(`→ ${pendingName} (yarından itibaren)`);
            } else {
                statusText.setText('');
            }
        });
    }

    openGovernmentMenu() {
        this.govMenuOpen = true;
        this.govMenuContainer.setVisible(true);
        this.refreshPolicyHighlights();
    }

    closeGovernmentMenu() {
        this.govMenuOpen = false;
        this.govMenuContainer.setVisible(false);
    }

    addHudText(x, y, label) {
        const text = this.add.text(x, y, label, {
            fontFamily: 'Arial', fontSize: '15px', color: '#f2e3c6'
        }).setOrigin(0, 0.5);
        this.hudContainer.add(text);
        return text;
    }

    addDivider(g, x, barHeight) {
        g.lineStyle(1, 0x4a3020, 0.7);
        g.lineBetween(x, 8, x, barHeight - 8);
    }

    drawCoinIcon(g, x, y) {
        g.fillStyle(0xd4af37, 1);
        g.fillCircle(x, y, 7);
        g.lineStyle(1, 0x8a6d1f, 1);
        g.strokeCircle(x, y, 7);
        g.fillStyle(0xf5e08a, 0.7);
        g.fillCircle(x - 2, y - 2, 2);
    }

    drawFoodIcon(g, x, y) {
        g.fillStyle(0xb5451b, 1);
        g.fillCircle(x, y + 1, 6);
        g.fillStyle(0x4a3020, 1);
        g.fillRect(x - 1, y - 6, 2, 4);
        g.fillStyle(0x557a4a, 1);
        g.fillTriangle(x, y - 5, x + 4, y - 7, x + 2, y - 2);
    }

    drawHouseIcon(g, x, y) {
        g.fillStyle(0x8a5a2b, 1);
        g.fillRect(x - 5, y - 1, 10, 8);
        g.fillStyle(0x5a3d24, 1);
        g.fillTriangle(x - 7, y - 1, x + 7, y - 1, x, y - 9);
    }

    drawHeartIcon(g, x, y) {
        g.fillStyle(0xc1445a, 1);
        g.fillCircle(x - 3, y - 2, 4);
        g.fillCircle(x + 3, y - 2, 4);
        g.fillTriangle(x - 6, y, x + 6, y, x, y + 7);
    }

    drawSunIcon(g, x, y) {
        g.fillStyle(0xf2c14e, 1);
        g.fillCircle(x, y, 5);
        g.lineStyle(1.5, 0xf2c14e, 1);
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI / 4) * i;
            const x1 = x + Math.cos(angle) * 7;
            const y1 = y + Math.sin(angle) * 7;
            const x2 = x + Math.cos(angle) * 10;
            const y2 = y + Math.sin(angle) * 10;
            g.lineBetween(x1, y1, x2, y2);
        }
    }

    drawClockIcon(g, x, y) {
        g.lineStyle(1.5, 0xe8d5b5, 1);
        g.strokeCircle(x, y, 6);
        g.lineBetween(x, y, x, y - 4);
        g.lineBetween(x, y, x + 3, y);
    }

    addHudButton(x, y, w, h, label, onClick) {
        const btn = this.add.rectangle(x, y, w, h, 0x6b4426)
            .setStrokeStyle(2, 0x2b160a)
            .setInteractive({ useHandCursor: true });
        const text = this.add.text(x, y, label, {
            fontFamily: 'Arial', fontSize: '13px', color: '#f2e3c6'
        }).setOrigin(0.5);

        btn.on('pointerover', () => btn.setFillStyle(0x84582f));
        btn.on('pointerout', () => btn.setFillStyle(0x6b4426));
        btn.on('pointerdown', () => {
            this.suppressTileClick = true;
            onClick();
        });

        this.hudContainer.add(btn);
        this.hudContainer.add(text);
    }
}

// === GAME OVER SCENE ===
class GameOverScene extends Phaser.Scene {
    constructor() { super('GameOverScene'); }

    create(data) {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;
        const centerX = w / 2;
        const isVictory = data.result === 'victory';

        this.drawBackground(w, h);

        const titleColor = isVictory ? '#6fae55' : '#c1445a';
        const titleText = isVictory ? 'ZAFER!' : 'YENİLGİ';

        const bannerG = this.add.graphics();
        bannerG.fillStyle(0x1f130b, 0.92);
        bannerG.fillRoundedRect(centerX - 260, 70, 520, 340, 10);
        bannerG.lineStyle(4, isVictory ? 0x6fae55 : 0xb5451b, 1);
        bannerG.strokeRoundedRect(centerX - 260, 70, 520, 340, 10);

        this.add.text(centerX, 120, titleText, {
            fontFamily: 'Georgia, serif', fontSize: '48px', fontStyle: 'bold',
            color: titleColor, stroke: '#2b160a', strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(centerX, 175, data.reason, {
            fontFamily: 'Arial', fontSize: '16px', color: '#e8d5b5',
            align: 'center', wordWrap: { width: 460 }
        }).setOrigin(0.5);

        const stats = data.stats;
        const statLines = [
            `Ulaşılan Gün: ${stats.day}`,
            `Nüfus: ${stats.population}`,
            `Altın: ${stats.gold}`,
            `Mutluluk: ${stats.happiness}%`
        ];

        this.add.text(centerX, 250, statLines.join('\n'), {
            fontFamily: 'Arial', fontSize: '18px', color: '#f2e3c6',
            align: 'center', lineSpacing: 10
        }).setOrigin(0.5, 0);

        this.createPlayAgainButton(centerX, 360);
    }

    drawBackground(w, h) {
        const g = this.add.graphics();
        const tileSize = 16;
        const dirtColors = [0x6b4a2f, 0x7a5738, 0x5a3d24, 0x836142];
        const grassColors = [0x4a6741, 0x557a4a, 0x3d5a35];

        for (let y = 0; y < h; y += tileSize) {
            for (let x = 0; x < w; x += tileSize) {
                const isGrass = Math.random() < 0.12;
                const palette = isGrass ? grassColors : dirtColors;
                const color = palette[Math.floor(Math.random() * palette.length)];
                g.fillStyle(color, 1);
                g.fillRect(x, y, tileSize, tileSize);
            }
        }
        g.fillStyle(0x000000, 0.4);
        g.fillRect(0, 0, w, h);
    }

    createPlayAgainButton(x, y) {
        const btn = this.add.rectangle(x, y, 220, 56, 0x6b4426)
            .setStrokeStyle(3, 0x2b160a)
            .setInteractive({ useHandCursor: true });
        this.add.text(x, y, 'Tekrar Oyna', {
            fontFamily: 'Georgia, serif', fontSize: '20px', color: '#f2e3c6'
        }).setOrigin(0.5);

        btn.on('pointerover', () => btn.setFillStyle(0x84582f));
        btn.on('pointerout', () => btn.setFillStyle(0x6b4426));
        btn.on('pointerdown', () => {
            resetGameState();
            this.scene.start('MainMenuScene');
        });
    }
}

// === GAME CONFIG ===
const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 960,
    height: 640,
    backgroundColor: '#1d2b34',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 960,
        height: 640
    },
    scene: [BootScene, MainMenuScene, MainGameScene, GameOverScene]
};

// === OYUNU BAŞLAT ===
const game = new Phaser.Game(config);
