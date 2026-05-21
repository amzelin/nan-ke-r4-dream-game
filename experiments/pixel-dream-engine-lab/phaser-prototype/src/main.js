const WORLD = {
  width: 1440,
  height: 540,
  groundY: 448,
};

const DEMOS = {
  piano: {
    title: "1 琴键变成可走的路",
    hint: "靠近钢琴按 E。白键本体离开键盘，逐段变成可踩台阶。C 显示碰撞。",
  },
  bus: {
    title: "2 夜车海窗",
    hint: "靠近车窗按 E。窗外海面抬升，车厢内部保持稳定。",
  },
  elevator: {
    title: "3 电梯门缝",
    hint: "靠近电梯按钮按 E，再靠近门缝按 E。门外人物和暖光只从门框里出现。",
  },
};

const COLORS = {
  wallA: 0x182132,
  wallB: 0x202b3d,
  floorA: 0x443128,
  floorB: 0x32231d,
  piano: 0x32251e,
  pianoLight: 0x594234,
  whiteKey: 0xf0ead8,
  whiteKeySide: 0xbdb39f,
  blackKey: 0x17181c,
  debug: 0x38bdf8,
  glowBlue: 0x7dd3fc,
  glowGold: 0xfacc15,
  glowPink: 0xf0abfc,
};

class LabScene extends Phaser.Scene {
  constructor() {
    super("LabScene");
  }

  init(data) {
    this.demo = data.demo || "piano";
    this.debugVisible = false;
    this.zones = [];
  }

  create() {
    this.cameras.main.setBackgroundColor("#0b1020");
    this.physics.world.setBounds(0, 0, WORLD.width, WORLD.height);

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
      arrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      debug: Phaser.Input.Keyboard.KeyCodes.C,
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
    });

    this.platforms = this.physics.add.staticGroup();
    this.demoPlatforms = this.physics.add.staticGroup();
    this.debugGraphics = this.add.graphics().setDepth(200);
    this.playerStart = { x: 180, y: WORLD.groundY - 52 };
    this.dropThroughUntil = 0;

    if (this.demo === "bus") {
      this.createBusDemo();
    } else if (this.demo === "elevator") {
      this.createElevatorDemo();
    } else {
      this.demo = "piano";
      this.createPianoDemo();
    }

    this.createPlayer();
    this.createDreamAtmosphere();
    this.createUi();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.demoPlatforms, undefined, this.processDemoPlatform, this);

    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(120, 70);
  }

  update() {
    this.updateDemoSwitch();
    this.updatePlayer();
    this.updateInteract();

    if (Phaser.Input.Keyboard.JustDown(this.keys.debug)) {
      this.debugVisible = !this.debugVisible;
      this.drawDebug();
    }
  }

  updateDemoSwitch() {
    if (Phaser.Input.Keyboard.JustDown(this.keys.one)) {
      this.scene.restart({ demo: "piano" });
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.two)) {
      this.scene.restart({ demo: "bus" });
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.three)) {
      this.scene.restart({ demo: "elevator" });
    }
  }

  createPlayer() {
    this.player = this.add.rectangle(this.playerStart.x, this.playerStart.y, 28, 50, 0xdbeafe).setOrigin(0.5);
    this.player.setDepth(112);
    this.player.setStrokeStyle(3, 0x334155);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setSize(24, 48);
    this.player.body.setOffset(2, 1);
  }

  createUi() {
    const demo = DEMOS[this.demo];
    this.titleText = this.add.text(24, 20, demo.title, {
      color: "#f8fafc",
      fontFamily: "monospace",
      fontSize: "18px",
    }).setScrollFactor(0).setDepth(220);

    this.dialogueText = this.add.text(24, 52, demo.hint, {
      color: "#cbd5e1",
      fontFamily: "monospace",
      fontSize: "15px",
      lineSpacing: 6,
      wordWrap: { width: 840 },
    }).setScrollFactor(0).setDepth(220);

    this.navText = this.add.text(24, 500, "1 钢琴  2 夜车  3 电梯    A/D 移动  W/空格 跳跃  S/↓ 下落  E 交互  C 调试", {
      color: "#94a3b8",
      fontFamily: "monospace",
      fontSize: "13px",
    }).setScrollFactor(0).setDepth(220);

    this.addDemoButton(724, 18, "钢琴", "piano");
    this.addDemoButton(800, 18, "夜车", "bus");
    this.addDemoButton(876, 18, "电梯", "elevator");
  }

  addDemoButton(x, y, label, demo) {
    const active = this.demo === demo;
    const bg = this.add.rectangle(x, y, 64, 28, active ? 0x2563eb : 0x172033, active ? 0.92 : 0.82)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(220)
      .setInteractive({ useHandCursor: true });
    bg.setStrokeStyle(1, active ? 0x93c5fd : 0x475569);
    const text = this.add.text(x + 14, y + 6, label, {
      color: active ? "#f8fafc" : "#cbd5e1",
      fontFamily: "monospace",
      fontSize: "14px",
    }).setScrollFactor(0).setDepth(221).setInteractive({ useHandCursor: true });
    bg.on("pointerdown", () => this.scene.restart({ demo }));
    text.on("pointerdown", () => this.scene.restart({ demo }));
  }

  createDreamAtmosphere() {
    const wash = this.demo === "bus" ? 0x0f3047 : this.demo === "elevator" ? 0x2e2638 : 0x263b5c;

    this.add.rectangle(0, 0, 960, 540, wash, 0.08)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(145);
    this.add.rectangle(0, 0, 960, 92, 0x020617, 0.22)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(146);
    this.add.rectangle(0, 430, 960, 110, 0x020617, 0.2)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(146);
    this.add.rectangle(0, 0, 110, 540, 0x020617, 0.16)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(146);
    this.add.rectangle(850, 0, 110, 540, 0x020617, 0.16)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(146);

    if (this.demo === "bus") {
      this.createBusAtmosphere();
    } else if (this.demo === "elevator") {
      this.createElevatorAtmosphere();
    } else {
      this.createPianoAtmosphere();
    }
  }

  createPianoAtmosphere() {
    const halo = this.add.rectangle(this.piano.x + 180, this.piano.y + 82, 430, 134, COLORS.glowPink, 0.08)
      .setDepth(42);
    halo.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: halo,
      alpha: 0.16,
      scaleX: 1.08,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    for (let i = 0; i < 5; i += 1) {
      const line = this.add.rectangle(515, 155 + i * 13, 420, 2, 0xe9d5ff, 0.18)
        .setOrigin(0)
        .setDepth(43);
      line.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: line,
        x: 548,
        alpha: 0.04,
        duration: 2600 + i * 180,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    for (let i = 0; i < 18; i += 1) {
      const shard = this.add.rectangle(
        this.keyOrigin.x + Phaser.Math.Between(0, this.keyOrigin.w),
        this.keyOrigin.y + Phaser.Math.Between(-4, 24),
        Phaser.Math.Between(5, 13),
        2,
        i % 2 === 0 ? 0xfef3c7 : 0xf0abfc,
        0.28,
      ).setDepth(120);
      shard.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: shard,
        x: shard.x + Phaser.Math.Between(20, 60),
        y: shard.y - Phaser.Math.Between(35, 88),
        angle: Phaser.Math.Between(-18, 18),
        alpha: 0.04,
        duration: Phaser.Math.Between(2400, 4200),
        delay: Phaser.Math.Between(0, 1600),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }
  }

  createBusAtmosphere() {
    for (let i = 0; i < 18; i += 1) {
      const x = this.windowFrame.x + Phaser.Math.Between(12, this.windowFrame.w - 22);
      const rain = this.add.rectangle(x, this.windowFrame.y - 18 + Phaser.Math.Between(0, 60), 2, 42, 0x93c5fd, 0.18)
        .setOrigin(0)
        .setDepth(44);
      rain.angle = -14;
      rain.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: rain,
        x: x - 54,
        y: this.windowFrame.y + this.windowFrame.h + 28,
        alpha: 0.04,
        duration: Phaser.Math.Between(1300, 2300),
        delay: Phaser.Math.Between(0, 1200),
        repeat: -1,
        ease: "Linear",
      });
    }

    for (let i = 0; i < 6; i += 1) {
      const wave = this.add.rectangle(
        this.windowFrame.x + i * 96,
        this.windowFrame.y + 146 + (i % 3) * 8,
        86,
        3,
        0x67e8f9,
        0.16,
      ).setOrigin(0).setDepth(45);
      wave.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: wave,
        x: wave.x + 64,
        alpha: 0.04,
        duration: 1900 + i * 160,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    const cabinReflection = this.add.rectangle(410, 320, 500, 4, 0x7dd3fc, 0.12)
      .setOrigin(0)
      .setDepth(118);
    cabinReflection.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: cabinReflection,
      x: 490,
      alpha: 0.03,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  createElevatorAtmosphere() {
    for (let i = 0; i < 5; i += 1) {
      const beam = this.add.rectangle(504 + i * 10, 110, 3, 292, 0xfef3c7, 0.08 + i * 0.012)
        .setOrigin(0)
        .setDepth(17);
      beam.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: beam,
        x: beam.x + 18,
        alpha: 0.02,
        duration: 1800 + i * 280,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    for (let i = 0; i < 24; i += 1) {
      const dust = this.add.rectangle(
        Phaser.Math.Between(346, 714),
        Phaser.Math.Between(142, 374),
        2,
        2,
        0xfde68a,
        Phaser.Math.FloatBetween(0.1, 0.32),
      ).setDepth(19);
      dust.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: dust,
        x: dust.x + Phaser.Math.Between(-8, 10),
        y: dust.y - Phaser.Math.Between(16, 52),
        alpha: 0.02,
        duration: Phaser.Math.Between(1800, 3600),
        delay: Phaser.Math.Between(0, 1200),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    const panelPulse = this.add.circle(829, 224, 22, COLORS.glowGold, 0.12)
      .setDepth(13);
    panelPulse.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: panelPulse,
      scale: 1.55,
      alpha: 0.02,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  setDialogue(text) {
    if (this.dialogueText) {
      this.dialogueText.setText(text);
    }
  }

  updatePlayer() {
    const left = this.keys.left.isDown || this.keys.arrowLeft.isDown;
    const right = this.keys.right.isDown || this.keys.arrowRight.isDown;
    const jump = this.keys.up.isDown || this.keys.arrowUp.isDown || this.keys.space.isDown;
    const drop = Phaser.Input.Keyboard.JustDown(this.keys.down) || Phaser.Input.Keyboard.JustDown(this.keys.arrowDown);

    if (left) {
      this.player.body.setVelocityX(-220);
    } else if (right) {
      this.player.body.setVelocityX(220);
    } else {
      this.player.body.setVelocityX(0);
    }

    if (jump && this.player.body.blocked.down) {
      this.player.body.setVelocityY(-430);
    }

    if (drop && this.demo === "piano" && this.isStandingOnOneWayStep()) {
      this.dropThroughUntil = this.time.now + 360;
      this.player.y += 8;
      this.player.body.setVelocityY(130);
      this.setDialogue("按下后，小人会从琴键平台落下去；从下面跳上来时不会撞到琴键底部。");
    }
  }

  processDemoPlatform(player, platform) {
    if (!platform.oneWayStep) {
      return true;
    }

    if (this.time.now < this.dropThroughUntil) {
      return false;
    }

    const rect = platform.debugRect;
    const playerBottom = player.y + player.height / 2;
    const playerVelocityY = player.body.velocity.y;
    return playerVelocityY >= 0 && playerBottom <= rect.y + 14;
  }

  isStandingOnOneWayStep() {
    const playerLeft = this.player.x - this.player.width / 2;
    const playerRight = this.player.x + this.player.width / 2;
    const playerBottom = this.player.y + this.player.height / 2;
    let standing = false;

    this.demoPlatforms.children.iterate((platform) => {
      if (!platform || !platform.oneWayStep || !platform.debugEnabled || standing) {
        return;
      }

      const rect = platform.debugRect;
      const overlapsX = playerRight > rect.x + 2 && playerLeft < rect.x + rect.width - 2;
      const nearTop = Math.abs(playerBottom - rect.y) < 8;
      if (overlapsX && nearTop && this.player.body.blocked.down) {
        standing = true;
      }
    });

    return standing;
  }

  updateInteract() {
    if (!Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      return;
    }

    const playerBounds = this.player.getBounds();
    if (this.demo === "piano") {
      this.interactPiano(playerBounds);
    } else if (this.demo === "bus") {
      this.interactBus(playerBounds);
    } else if (this.demo === "elevator") {
      this.interactElevator(playerBounds);
    }
  }

  addGround(fillColor) {
    const ground = this.add.rectangle(WORLD.width / 2, WORLD.groundY + 44, WORLD.width, 88, fillColor).setOrigin(0.5);
    this.physics.add.existing(ground, true);
    this.platforms.add(ground);
    return ground;
  }

  addStaticZone(x, y, w, h, group, enabled) {
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h);
    this.physics.add.existing(zone, true);
    zone.body.enable = enabled !== false;
    zone.debugRect = new Phaser.Geom.Rectangle(x, y, w, h);
    zone.debugEnabled = enabled !== false;
    group.add(zone);
    return zone;
  }

  addInteractionZone(name, x, y, w, h) {
    const rect = new Phaser.Geom.Rectangle(x, y, w, h);
    this[name] = rect;
    this.zones.push(rect);
    return rect;
  }

  createPianoDemo() {
    this.drawClassroom();
    this.addGround(COLORS.floorA);
    this.playerStart = { x: 180, y: WORLD.groundY - 52 };
    this.keyStairRaised = false;
    this.windowOpened = false;

    this.piano = { x: 290, y: 270, w: 360, h: 170 };
    this.add.rectangle(this.piano.x, this.piano.y, this.piano.w, this.piano.h, COLORS.piano).setOrigin(0);
    this.add.rectangle(this.piano.x + 14, this.piano.y + 16, this.piano.w - 28, 38, COLORS.pianoLight).setOrigin(0);
    this.add.rectangle(this.piano.x + 20, this.piano.y + 128, this.piano.w - 40, 10, 0x1b1513).setOrigin(0);

    this.keyOrigin = { x: this.piano.x + 58, y: this.piano.y + 92, w: 250, h: 24 };
    this.baseKeys = [];
    const count = 12;
    const keyW = this.keyOrigin.w / count;

    for (let i = 0; i < count; i += 1) {
      const key = this.add.rectangle(
        this.keyOrigin.x + i * keyW,
        this.keyOrigin.y,
        keyW - 2,
        this.keyOrigin.h,
        COLORS.whiteKey,
      ).setOrigin(0);
      key.originalWidth = keyW - 2;
      key.side = this.add.rectangle(key.x, key.y + key.height, keyW - 2, 7, COLORS.whiteKeySide).setOrigin(0);
      this.baseKeys.push(key);
    }

    const blackPositions = [0, 1, 3, 4, 5, 7, 8, 10, 11];
    blackPositions.forEach((blackIndex) => {
      this.add.rectangle(
        this.keyOrigin.x + blackIndex * keyW + keyW * 0.62,
        this.keyOrigin.y,
        keyW * 0.42,
        15,
        COLORS.blackKey,
      ).setOrigin(0);
    });

    this.addInteractionZone("pianoZone", this.keyOrigin.x - 28, this.keyOrigin.y - 46, this.keyOrigin.w + 72, 116);
    this.addInteractionZone("windowZone", 910, 226, 170, 110);
  }

  drawClassroom() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.wallA, 1);
    g.fillRect(0, 0, WORLD.width, WORLD.groundY);
    for (let i = 0; i < 18; i += 1) {
      g.fillStyle(i % 2 === 0 ? COLORS.wallB : COLORS.wallA, 1);
      g.fillRect(i * 80, 0, 78, WORLD.groundY);
    }

    g.fillStyle(COLORS.floorA, 1);
    g.fillRect(0, WORLD.groundY, WORLD.width, WORLD.height - WORLD.groundY);
    for (let i = 0; i < 20; i += 1) {
      g.fillStyle(i % 2 === 0 ? COLORS.floorB : COLORS.floorA, 1);
      g.fillRect(i * 72, WORLD.groundY, 70, WORLD.height - WORLD.groundY);
    }

    this.add.rectangle(780, 115, 340, 130, 0x1d3a2b).setOrigin(0).setStrokeStyle(4, 0x756044);
    for (let i = 0; i < 3; i += 1) {
      const x = 1040 + i * 95;
      const y = 72;
      const w = 70;
      const h = 165;
      this.add.rectangle(x, y, w, h, 0x101522).setOrigin(0).setStrokeStyle(4, 0x5c6475);
      this["yard" + i] = this.add.rectangle(x + 8, y + h * 0.72, w - 16, h * 0.26, 0x293241).setOrigin(0);
      this["rail" + i] = this.add.rectangle(x + 8, y + h * 0.72 - 3, w - 16, 3, 0x9aa3b5).setOrigin(0);
      this.add.rectangle(x + w / 2 - 1, y, 2, h, 0x5c6475).setOrigin(0);
    }
  }

  interactPiano(playerBounds) {
    if (!this.keyStairRaised && Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, this.pianoZone)) {
      this.raiseKeyStair();
      return;
    }

    if (this.keyStairRaised && !this.windowOpened && Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, this.windowZone)) {
      this.openWindowStage();
      return;
    }

    this.setDialogue("这里暂时没有回应。按 1/2/3 可以切换实验。");
  }

  raiseKeyStair() {
    this.keyStairRaised = true;
    this.setDialogue("这次不是新生成一段楼梯：原来的白键本体开始离开键盘，逐段变成可踩的路。");

    const stairData = [
      { x: 508, y: 405, w: 48 },
      { x: 553, y: 391, w: 52 },
      { x: 601, y: 376, w: 52 },
      { x: 649, y: 361, w: 52 },
      { x: 697, y: 346, w: 52 },
      { x: 745, y: 331, w: 52 },
      { x: 793, y: 316, w: 52 },
      { x: 841, y: 301, w: 52 },
      { x: 889, y: 286, w: 56 },
      { x: 939, y: 272, w: 72 },
    ];

    stairData.forEach((step, index) => {
      const key = this.baseKeys[index];
      if (!key) {
        return;
      }
      const body = this.addStaticZone(step.x, step.y, step.w, 11, this.demoPlatforms, false);
      body.oneWayStep = true;
      body.debugEnabled = false;

      this.tweens.add({
        targets: [key, key.side],
        x: step.x,
        duration: 760,
        ease: "Cubic.easeOut",
        delay: index * 95,
      });
      this.tweens.add({
        targets: key,
        y: step.y,
        displayWidth: step.w,
        duration: 760,
        ease: "Cubic.easeOut",
        delay: index * 95,
        onComplete: () => {
          key.setPosition(step.x, step.y);
          key.displayWidth = step.w;
          body.body.enable = true;
          body.debugEnabled = true;
          this.drawDebug();
        },
      });
      this.tweens.add({
        targets: key.side,
        y: step.y + 10,
        displayWidth: step.w,
        duration: 760,
        ease: "Cubic.easeOut",
        delay: index * 95,
        onComplete: () => {
          key.side.setPosition(step.x, step.y + 10);
          key.side.displayWidth = step.w;
        },
      });
    });
  }

  openWindowStage() {
    this.windowOpened = true;
    this.setDialogue("站到琴键高处后，窗外操场慢慢抬升，像另一个场景在等你走过去。");
    for (let i = 0; i < 3; i += 1) {
      this.tweens.add({
        targets: [this["yard" + i], this["rail" + i]],
        y: "-=" + (45 + i * 8),
        duration: 1400,
        ease: "Sine.easeInOut",
      });
    }
  }

  createBusDemo() {
    this.playerStart = { x: 360, y: WORLD.groundY - 52 };
    this.busSeaRaised = false;

    this.add.rectangle(0, 0, WORLD.width, WORLD.height, 0x08111f).setOrigin(0);
    this.add.rectangle(160, 92, 1120, 318, 0x273142).setOrigin(0).setStrokeStyle(6, 0x475569);
    this.add.rectangle(160, 410, 1120, 62, 0x1e293b).setOrigin(0);
    this.add.rectangle(160, 448, 1120, 28, 0x111827).setOrigin(0);
    this.addGround(0x111827);

    this.windowFrame = { x: 385, y: 132, w: 595, h: 176 };
    this.add.rectangle(this.windowFrame.x - 10, this.windowFrame.y - 10, this.windowFrame.w + 20, this.windowFrame.h + 20, 0x0f172a).setOrigin(0);
    this.add.rectangle(this.windowFrame.x, this.windowFrame.y, this.windowFrame.w, this.windowFrame.h, 0x101d34).setOrigin(0);
    this.add.rectangle(this.windowFrame.x, this.windowFrame.y + 118, this.windowFrame.w, 58, 0x22304a).setOrigin(0);
    this.sea = this.add.rectangle(this.windowFrame.x, this.windowFrame.y + 150, this.windowFrame.w, 30, 0x145c73).setOrigin(0);
    this.seaFoam = this.add.rectangle(this.windowFrame.x, this.windowFrame.y + 148, this.windowFrame.w, 3, 0x94e2f2).setOrigin(0);
    this.moon = this.add.circle(this.windowFrame.x + 486, this.windowFrame.y + 48, 18, 0xdbeafe, 0.9);
    this.add.rectangle(this.windowFrame.x + 198, this.windowFrame.y, 6, this.windowFrame.h, 0x64748b).setOrigin(0);
    this.add.rectangle(this.windowFrame.x + 398, this.windowFrame.y, 6, this.windowFrame.h, 0x64748b).setOrigin(0);
    this.add.rectangle(this.windowFrame.x - 10, this.windowFrame.y - 10, this.windowFrame.w + 20, this.windowFrame.h + 20).setOrigin(0).setStrokeStyle(8, 0x64748b);

    for (let i = 0; i < 8; i += 1) {
      const seatX = 220 + i * 120;
      this.add.rectangle(seatX, 354, 72, 54, 0x334155).setOrigin(0).setStrokeStyle(2, 0x64748b);
      this.add.rectangle(seatX + 10, 392, 52, 12, 0x172033).setOrigin(0);
    }

    this.add.rectangle(250, 146, 40, 205, 0x182235).setOrigin(0);
    this.add.rectangle(263, 160, 14, 178, 0x94a3b8).setOrigin(0);
    this.add.rectangle(1040, 212, 78, 140, 0x1d2738).setOrigin(0).setStrokeStyle(3, 0x64748b);
    this.addInteractionZone("busWindowZone", this.windowFrame.x + 118, WORLD.groundY - 150, 230, 130);

    this.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => this.spawnWindowLight(),
    });
  }

  spawnWindowLight() {
    if (this.demo !== "bus") {
      return;
    }
    const y = Phaser.Math.Between(this.windowFrame.y + 42, this.windowFrame.y + 130);
    const light = this.add.rectangle(this.windowFrame.x + this.windowFrame.w - 8, y, 34, 3, 0x93c5fd, 0.6).setOrigin(0);
    this.tweens.add({
      targets: light,
      x: this.windowFrame.x - 48,
      alpha: 0,
      duration: 2300,
      ease: "Linear",
      onComplete: () => light.destroy(),
    });
  }

  interactBus(playerBounds) {
    if (!this.busSeaRaised && Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, this.busWindowZone)) {
      this.busSeaRaised = true;
      this.setDialogue("你碰到车窗，海面从窗框底部抬上来；车厢没有消失，所以变化更容易读。");
      this.tweens.add({
        targets: this.sea,
        y: this.windowFrame.y + 72,
        displayHeight: 108,
        duration: 1800,
        ease: "Sine.easeInOut",
      });
      this.tweens.add({
        targets: this.seaFoam,
        y: this.windowFrame.y + 70,
        duration: 1800,
        ease: "Sine.easeInOut",
      });
      this.tweens.add({
        targets: this.moon,
        y: this.windowFrame.y + 88,
        alpha: 0.45,
        duration: 1800,
        ease: "Sine.easeInOut",
      });
      return;
    }
    this.setDialogue("车厢继续往前走。按 1/2/3 可以切换实验。");
  }

  createElevatorDemo() {
    this.playerStart = { x: 365, y: WORLD.groundY - 52 };
    this.elevatorStarted = false;
    this.elevatorWarm = false;

    this.add.rectangle(0, 0, WORLD.width, WORLD.height, 0x05070c).setOrigin(0);
    this.add.rectangle(210, 64, 760, 384, 0x1e293b).setOrigin(0).setStrokeStyle(7, 0x64748b);
    this.add.rectangle(210, 392, 760, 76, 0x111827).setOrigin(0);
    this.addGround(0x111827);

    this.add.rectangle(318, 110, 418, 292, 0x020617).setOrigin(0);
    this.warmLight = this.add.rectangle(318, 110, 418, 292, 0xfacc15, 0).setOrigin(0).setDepth(6);
    this.courier = this.add.rectangle(760, 264, 34, 96, 0x38bdf8, 0).setOrigin(0.5).setDepth(8);
    this.courierBag = this.add.rectangle(778, 282, 28, 28, 0xf97316, 0).setOrigin(0.5).setDepth(8);
    this.oldWoman = this.add.rectangle(764, 276, 38, 82, 0xd8b4fe, 0).setOrigin(0.5).setDepth(8);
    this.oldWomanHead = this.add.circle(764, 226, 17, 0xf5e0cf, 0).setDepth(8);

    this.leftDoor = this.add.rectangle(318, 110, 209, 292, 0x334155).setOrigin(0).setDepth(18);
    this.rightDoor = this.add.rectangle(527, 110, 209, 292, 0x334155).setOrigin(0).setDepth(18);
    this.add.rectangle(311, 102, 432, 308).setOrigin(0).setStrokeStyle(8, 0x94a3b8).setDepth(24);
    this.add.rectangle(519, 110, 8, 292, 0x0f172a).setOrigin(0).setDepth(26);
    this.add.rectangle(790, 185, 78, 128, 0x0f172a).setOrigin(0).setStrokeStyle(3, 0x64748b);
    this.add.circle(829, 224, 10, 0x22c55e).setDepth(12);
    this.add.circle(829, 264, 10, 0x475569).setDepth(12);

    this.addInteractionZone("elevatorPanelZone", 760, 270, 140, 150);
    this.addInteractionZone("elevatorDoorZone", 432, 250, 210, 150);
  }

  interactElevator(playerBounds) {
    if (!this.elevatorStarted && Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, this.elevatorPanelZone)) {
      this.elevatorStarted = true;
      this.setDialogue("电梯门只开出一道缝。外卖小哥不是贴图跳出来，而是从门后的黑暗里经过。");
      this.tweens.add({ targets: this.leftDoor, x: 284, duration: 900, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: this.rightDoor, x: 561, duration: 900, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: [this.courier, this.courierBag], alpha: 1, delay: 360, duration: 260 });
      this.tweens.add({
        targets: [this.courier, this.courierBag],
        x: "-=230",
        delay: 460,
        duration: 1600,
        ease: "Sine.easeInOut",
        onComplete: () => {
          this.tweens.add({ targets: [this.courier, this.courierBag], alpha: 0, duration: 300 });
        },
      });
      return;
    }

    if (this.elevatorStarted && !this.elevatorWarm && Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, this.elevatorDoorZone)) {
      this.elevatorWarm = true;
      this.setDialogue("你靠近门缝，老奶奶停在门外，暖光从她身后慢慢铺进电梯。");
      this.tweens.add({ targets: [this.oldWoman, this.oldWomanHead], alpha: 1, duration: 500 });
      this.tweens.add({ targets: [this.oldWoman, this.oldWomanHead], x: "-=126", duration: 1300, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: this.warmLight, alpha: 0.34, delay: 650, duration: 1700, ease: "Sine.easeInOut" });
      return;
    }

    this.setDialogue("电梯里只剩低低的运行声。按 1/2/3 可以切换实验。");
  }

  drawDebug() {
    this.debugGraphics.clear();
    if (!this.debugVisible) {
      return;
    }

    this.debugGraphics.lineStyle(2, COLORS.debug, 0.95);
    this.zones.forEach((zone) => this.debugGraphics.strokeRectShape(zone));

    this.demoPlatforms.children.iterate((body) => {
      if (body && body.debugRect && body.debugEnabled !== false) {
        this.debugGraphics.strokeRectShape(body.debugRect);
      }
    });
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: 960,
  height: 540,
  pixelArt: true,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 980 },
      debug: false,
    },
  },
  scene: LabScene,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

window.addEventListener("load", () => {
  new Phaser.Game(config);
});
