// Draw the resume world and define its nine information stops.
(() => {
  const ink = "#1b1f3b";
  const paper = "#faf6ee";
  const mint = "#4adea4";
  const coral = "#ff6b57";
  const blue = "#3d5afe";
  const yellow = "#ffd23f";
  const lilac = "#b79cff";
  const width = 4860;
  const ground = 448;

  const stops = [
    { title: "Start", short: "Start", kind: "sign", x: 180, accent: "yellow", details: ["Welcome! Use the arrow keys or A/D to walk, W, Space, or Up to jump, and E or Enter near a stop to read it. The Map lets you jump anywhere."] },
    { title: "About me", short: "About me", kind: "city", x: 730, accent: "coral", details: ["I’m Asma Muslumova, from Baku, and a first-year Electrical & Electronics Engineering student at ADA University. I graduated from Baku European Lyceum in 2026.", "Languages: Azerbaijani (native), Turkish (C2), English (C1–C2), and Russian (B1)."] },
    { title: "Education", short: "Education", kind: "school", x: 1290, accent: "blue", details: ["Baku European Lyceum (2018–2026); ADA University (since September 2026).", "DENEYAP and “Gələcəyin Texnologiya Ulduzları” programme (November 2022–July 2025), with distinction and a full scholarship; School Electronics certificate (2022–2023); ABB Summer Math Camp (2024)."] },
    { title: "Skills and startup", short: "Skills + startup", kind: "lab", x: 1840, accent: "mint", details: ["Skills: Python, C, C++, JavaScript, HTML/CSS, Arduino, Multisim, circuit prototyping, teamwork, and presenting.", "Health Passport is my mobile health app idea: a QR/RFID digital medical identity with an SOS button."], actions: [{ label: "See Health Passport", href: "projects.html#health-passport" }] },
    { title: "Project 1 · Logic Gates", short: "Logic Gates", kind: "circuit", x: 2390, accent: "coral", details: ["Team 55 built and tested basic logic gates from scratch at the ADA Makerspace. I built and demonstrated the OR gate, recorded its voice-over, and helped film and edit our video."], actions: [{ label: "See Logic Gates", href: "projects.html#logic-gates" }] },
    { title: "Project 2 · Hour of Code", short: "Hour of Code", kind: "class", x: 2940, accent: "yellow", details: ["We ran an Hour of Code session for 15 students using Microsoft MakeCode. When the school computers and internet did not work, we gave the students internet access from our phones."], actions: [{ label: "See Hour of Code", href: "projects.html#hour-of-code" }] },
    { title: "Project 3 · Robotics", short: "Robotics", kind: "robot", x: 3490, accent: "blue", details: ["Team 55 built and programmed a LEGO Mindstorms EV3 robot to follow a predefined black line. I led construction and checked the sensor setup; we completed both tracks, including the complex one, in two lab sessions."], actions: [{ label: "See Robotics", href: "projects.html#robotics" }] },
    { title: "Awards", short: "Awards", kind: "award", x: 4040, accent: "lilac", details: ["AIMO Gold (2023), SASMO Silver (2022), Copernicus Olympiad Silver, and AMO Bronze (2022).", "I won 1st place at the Teens in AI IWD2025 Global Techathon with team Synaps. My scores: SAT 1470 and IELTS 7.5."] },
    { title: "Model UN, volunteering and contact", short: "Community", kind: "community", x: 4590, accent: "mint", details: ["I was Director of ECOSOC at BELMUN 2025, received Best Admin at GlodemiaMUN 2025 and Best Security at KarabakhIMUN 2025, volunteered at COP29 and the F1 Azerbaijan Grand Prix, and tutor children in English at Ishiq."], actions: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/asma-m-24b918382/", external: true }, { label: "GitHub", href: "https://github.com/esmamuslumova/esmamuslumova.github.io", external: true }] },
  ];

  function roundedRect(ctx, x, y, w, h, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
  }

  function cloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = paper;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 11, 13, Math.PI, 0);
    ctx.arc(17, 3, 18, Math.PI, 0);
    ctx.arc(38, 11, 13, Math.PI, 0);
    ctx.lineTo(51, 17);
    ctx.lineTo(-13, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawHills(ctx, cameraX, speed, baseY, color, waveHeight) {
    ctx.save();
    ctx.translate(-cameraX * speed, 0);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-300, baseY);
    for (let x = -300; x <= width + 600; x += 420) {
      ctx.quadraticCurveTo(x + 170, baseY - waveHeight, x + 420, baseY);
    }
    ctx.lineTo(width + 600, 540);
    ctx.lineTo(-300, 540);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function windowBox(ctx, x, y, color = yellow) {
    ctx.fillStyle = color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, 14, 17);
    ctx.strokeRect(x, y, 14, 17);
    ctx.beginPath();
    ctx.moveTo(x + 7, y);
    ctx.lineTo(x + 7, y + 17);
    ctx.stroke();
  }

  function baseBuilding(ctx, fill, roof = coral) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.fillRect(-53, -83, 106, 83);
    ctx.strokeRect(-53, -83, 106, 83);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(-64, -82);
    ctx.lineTo(0, -125);
    ctx.lineTo(64, -82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawStopStructure(ctx, stop, index, x, visited) {
    const y = ground;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;

    if (stop.kind === "sign") {
      ctx.fillStyle = coral;
      ctx.fillRect(-6, -100, 12, 100);
      ctx.strokeRect(-6, -100, 12, 100);
      ctx.fillStyle = yellow;
      roundedRect(ctx, -89, -153, 178, 61, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = "700 20px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("WELCOME", 0, -115);
      ctx.font = "700 11px 'DM Sans', sans-serif";
      ctx.fillText("ASMA'S STORY", 0, -99);
    } else if (stop.kind === "city") {
      ctx.fillStyle = lilac;
      ctx.strokeRect(-62, -96, 42, 96);
      ctx.fillRect(-62, -96, 42, 96);
      ctx.fillStyle = blue;
      ctx.fillRect(-17, -123, 44, 123);
      ctx.strokeRect(-17, -123, 44, 123);
      ctx.fillStyle = coral;
      ctx.fillRect(30, -78, 35, 78);
      ctx.strokeRect(30, -78, 35, 78);
      for (const [wx, wy] of [[-53, -82], [-53, -57], [-53, -32], [-8, -108], [9, -108], [-8, -82], [9, -82], [39, -63]]) {
        windowBox(ctx, wx, wy, yellow);
      }
    } else if (stop.kind === "school") {
      baseBuilding(ctx, yellow, blue);
      for (const wx of [-39, -17, 5, 27]) windowBox(ctx, wx, -68, paper);
      ctx.fillStyle = coral;
      ctx.fillRect(-11, -35, 22, 35);
      ctx.strokeRect(-11, -35, 22, 35);
      ctx.fillStyle = blue;
      ctx.fillRect(-4, -149, 8, 24);
      ctx.strokeRect(-4, -149, 8, 24);
      ctx.fillStyle = coral;
      ctx.beginPath();
      ctx.moveTo(4, -147);
      ctx.lineTo(32, -139);
      ctx.lineTo(4, -131);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (stop.kind === "lab") {
      baseBuilding(ctx, mint, lilac);
      for (const wx of [-39, 25]) windowBox(ctx, wx, -67, blue);
      ctx.fillStyle = paper;
      ctx.fillRect(-13, -58, 26, 58);
      ctx.strokeRect(-13, -58, 26, 58);
      ctx.fillStyle = coral;
      ctx.beginPath();
      ctx.arc(0, -87, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = paper;
      ctx.fillRect(-4, -97, 8, 20);
      ctx.fillRect(-10, -90, 20, 7);
    } else if (stop.kind === "circuit") {
      ctx.fillStyle = blue;
      ctx.fillRect(-67, -82, 134, 82);
      ctx.strokeRect(-67, -82, 134, 82);
      ctx.fillStyle = mint;
      ctx.fillRect(-51, -67, 102, 55);
      ctx.strokeRect(-51, -67, 102, 55);
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 6; col += 1) {
          ctx.fillStyle = [coral, yellow, lilac][(row + col) % 3];
          ctx.beginPath();
          ctx.arc(-39 + col * 16, -56 + row * 17, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.fillStyle = yellow;
      ctx.fillRect(-17, -112, 34, 30);
      ctx.strokeRect(-17, -112, 34, 30);
      ctx.fillStyle = coral;
      ctx.beginPath();
      ctx.arc(0, -98, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (stop.kind === "class") {
      ctx.fillStyle = coral;
      ctx.fillRect(-71, -68, 142, 68);
      ctx.strokeRect(-71, -68, 142, 68);
      ctx.fillStyle = yellow;
      ctx.beginPath();
      ctx.moveTo(-88, -68);
      ctx.lineTo(0, -126);
      ctx.lineTo(88, -68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = blue;
      ctx.fillRect(-43, -53, 86, 38);
      ctx.strokeRect(-43, -53, 86, 38);
      ctx.fillStyle = mint;
      ctx.font = "700 15px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CODE!", 0, -29);
      ctx.fillStyle = paper;
      ctx.fillRect(-10, -82, 20, 14);
      ctx.strokeRect(-10, -82, 20, 14);
    } else if (stop.kind === "robot") {
      ctx.fillStyle = blue;
      ctx.fillRect(-66, -75, 132, 75);
      ctx.strokeRect(-66, -75, 132, 75);
      ctx.fillStyle = yellow;
      ctx.beginPath();
      ctx.moveTo(-76, -75);
      ctx.lineTo(-54, -109);
      ctx.lineTo(54, -109);
      ctx.lineTo(76, -75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = paper;
      ctx.fillRect(-42, -60, 84, 48);
      ctx.strokeRect(-42, -60, 84, 48);
      ctx.fillStyle = coral;
      roundedRect(ctx, -18, -79, 36, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(-8, -68, 2, 0, Math.PI * 2);
      ctx.arc(8, -68, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -79);
      ctx.lineTo(0, -91);
      ctx.stroke();
      ctx.fillStyle = mint;
      ctx.beginPath();
      ctx.arc(0, -94, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (stop.kind === "award") {
      ctx.fillStyle = lilac;
      ctx.fillRect(-71, -35, 142, 35);
      ctx.strokeRect(-71, -35, 142, 35);
      ctx.fillStyle = blue;
      ctx.fillRect(-53, -59, 39, 59);
      ctx.strokeRect(-53, -59, 39, 59);
      ctx.fillStyle = coral;
      ctx.fillRect(-12, -78, 39, 78);
      ctx.strokeRect(-12, -78, 39, 78);
      ctx.fillStyle = yellow;
      ctx.fillRect(29, -48, 38, 48);
      ctx.strokeRect(29, -48, 38, 48);
      ctx.fillStyle = yellow;
      ctx.beginPath();
      ctx.moveTo(-10, -145);
      ctx.lineTo(10, -145);
      ctx.lineTo(14, -116);
      ctx.lineTo(4, -103);
      ctx.lineTo(4, -90);
      ctx.lineTo(17, -90);
      ctx.lineTo(17, -82);
      ctx.lineTo(-17, -82);
      ctx.lineTo(-17, -90);
      ctx.lineTo(-4, -90);
      ctx.lineTo(-4, -103);
      ctx.lineTo(-14, -116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-11, -132, 12, Math.PI / 2, Math.PI * 1.5);
      ctx.arc(11, -132, 12, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    } else if (stop.kind === "community") {
      ctx.fillStyle = mint;
      ctx.fillRect(-70, -83, 140, 83);
      ctx.strokeRect(-70, -83, 140, 83);
      ctx.fillStyle = coral;
      ctx.beginPath();
      ctx.moveTo(-85, -82);
      ctx.lineTo(0, -128);
      ctx.lineTo(85, -82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = paper;
      for (const px of [-48, -17, 17, 48]) {
        ctx.fillRect(px - 6, -70, 12, 70);
        ctx.strokeRect(px - 6, -70, 12, 70);
      }
      ctx.fillStyle = yellow;
      roundedRect(ctx, -21, -115, 42, 29, 9);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -88);
      ctx.lineTo(-15, -80);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(-8, -101, 2, 0, Math.PI * 2);
      ctx.arc(0, -101, 2, 0, Math.PI * 2);
      ctx.arc(8, -101, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.save();
    ctx.font = "700 12px 'DM Sans', sans-serif";
    ctx.textAlign = "center";
    const labelWidth = Math.max(92, ctx.measureText(stop.short).width + 22);
    roundedRect(ctx, x - labelWidth / 2, y - 177, labelWidth, 25, 7);
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.fillText(`${String(index + 1).padStart(2, "0")}  ${stop.short}`, x, y - 160);
    if (visited.has(index)) {
      ctx.fillStyle = mint;
      ctx.beginPath();
      ctx.arc(x + labelWidth / 2 - 1, y - 178, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = "700 10px sans-serif";
      ctx.fillText("✓", x + labelWidth / 2 - 1, y - 174);
    }
    ctx.restore();
  }

  function drawWorld(ctx, cameraX, visited, reducedMotion) {
    ctx.clearRect(0, 0, 960, 540);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 960, 540);

    ctx.fillStyle = yellow;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(800, 102, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = coral;
    ctx.beginPath();
    ctx.arc(800, 102, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(reducedMotion ? 0 : -cameraX * 0.14, 0);
    for (let x = 70; x < width + 400; x += 580) {
      cloud(ctx, x, 96 + (Math.floor(x / 580) % 2) * 44, 0.85);
    }
    ctx.restore();

    ctx.save();
    ctx.translate(reducedMotion ? 0 : -cameraX * 0.23, 0);
    ctx.strokeStyle = "rgba(61,90,254,.35)";
    ctx.lineWidth = 2;
    for (let x = 100; x < width + 300; x += 310) {
      const top = 255 + (Math.floor(x / 310) % 2) * 26;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + 54, top);
      ctx.lineTo(x + 54, top + 23);
      ctx.lineTo(x + 86, top + 23);
      ctx.stroke();
      ctx.fillStyle = coral;
      ctx.beginPath();
      ctx.arc(x + 86, top + 23, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawHills(ctx, reducedMotion ? 0 : cameraX, 0.28, 382, lilac, 83);
    drawHills(ctx, reducedMotion ? 0 : cameraX, 0.55, 418, mint, 47);

    ctx.save();
    ctx.translate(-cameraX, 0);
    ctx.fillStyle = "#f1dfb8";
    ctx.fillRect(0, ground, width, 92);
    ctx.fillStyle = mint;
    ctx.fillRect(0, ground, width, 18);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, ground);
    ctx.lineTo(width, ground);
    ctx.stroke();
    ctx.setLineDash([22, 18]);
    ctx.strokeStyle = coral;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, ground + 43);
    ctx.lineTo(width, ground + 43);
    ctx.stroke();
    ctx.setLineDash([]);

    stops.forEach((stop, index) => {
      drawStopStructure(ctx, stop, index, stop.x, visited);
    });

    ctx.fillStyle = ink;
    ctx.font = "700 12px 'DM Sans', sans-serif";
    ctx.fillText("BAKU →", 38, 517);
    ctx.fillText("KEEP GOING", width - 122, 517);
    ctx.restore();
  }

  window.AsmaPlay = window.AsmaPlay || {};
  window.AsmaPlay.world = { width, ground, stops, drawWorld };
})();
