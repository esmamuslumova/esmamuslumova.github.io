// Draw the animated player using canvas shapes only.
(() => {
  const ink = "#1b1f3b";
  const hair = "#503126";
  const skin = "#f2c6a7";
  const coral = "#ff6b57";
  const blue = "#3d5afe";

  function drawCharacter(ctx, x, floorY, cameraX, motion) {
    const { facing, mode, frame, jumpY, time, reducedMotion } = motion;
    const stride = mode === "run" && !reducedMotion ? [-1, 0, 1, 2][frame % 4] : 0;
    const sway = mode === "run" && !reducedMotion ? Math.sin(time * 10) * 2.5 : 0;
    const idleBob = mode === "idle" && !reducedMotion ? Math.sin(time * 2.2) * 1.5 : 0;

    ctx.save();
    ctx.translate(x - cameraX, floorY + jumpY - idleBob);
    // Mirroring the whole pose keeps the face and flowing hair pointed the same way.
    ctx.scale(facing, 1);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.fillStyle = "rgba(27,31,59,.12)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 25 + Math.min(0, jumpY) * -0.035, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (mode === "jump") {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-7, -25);
      ctx.lineTo(-17, -8);
      ctx.moveTo(7, -25);
      ctx.lineTo(17, -10);
      ctx.stroke();
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.ellipse(-18, -7, 7, 4, -0.25, 0, Math.PI * 2);
      ctx.ellipse(18, -9, 7, 4, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-7, -27);
      ctx.lineTo(-8 + stride * 5, -12);
      ctx.lineTo(-12 + stride * 8, -2);
      ctx.moveTo(7, -27);
      ctx.lineTo(8 - stride * 5, -12);
      ctx.lineTo(12 - stride * 8, -2);
      ctx.stroke();
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.ellipse(-13 + stride * 8, -2, 9, 4, -0.15, 0, Math.PI * 2);
      ctx.ellipse(13 - stride * 8, -2, 9, 4, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = hair;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, -82);
    ctx.bezierCurveTo(-26, -78, -24 + sway, -60, -23, -43);
    ctx.bezierCurveTo(-24 + sway, -28, -33, -17, -25, -12);
    ctx.bezierCurveTo(-17, -8, -17 + sway, -25, -12, -32);
    ctx.lineTo(7, -34);
    ctx.bezierCurveTo(13, -48, 20, -69, 11, -81);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = coral;
    ctx.beginPath();
    ctx.moveTo(-15, -52);
    ctx.quadraticCurveTo(-19, -56, -23 + stride * 3, -48);
    ctx.lineTo(-17 + stride * 5, -32);
    ctx.lineTo(-9, -38);
    ctx.lineTo(-5, -28);
    ctx.lineTo(10, -28);
    ctx.lineTo(16, -43);
    ctx.lineTo(9, -51);
    ctx.lineTo(5, -42);
    ctx.lineTo(2, -58);
    ctx.lineTo(-10, -59);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff8b79";
    ctx.beginPath();
    ctx.moveTo(-5, -43);
    ctx.lineTo(5, -43);
    ctx.lineTo(6, -38);
    ctx.lineTo(-6, -38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-1, -56);
    ctx.lineTo(-2, -49);
    ctx.moveTo(3, -56);
    ctx.lineTo(4, -49);
    ctx.stroke();

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, -70, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-13, -73);
    ctx.bezierCurveTo(-13, -91, 5, -94, 13, -82);
    ctx.lineTo(10, -73);
    ctx.lineTo(5, -79);
    ctx.lineTo(-2, -74);
    ctx.lineTo(-8, -79);
    ctx.lineTo(-11, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(5, -70, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b85d52";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(7, -64);
    ctx.quadraticCurveTo(3, -61, 0, -64);
    ctx.stroke();
    ctx.restore();
  }

  window.AsmaPlay = window.AsmaPlay || {};
  window.AsmaPlay.drawCharacter = drawCharacter;
})();
