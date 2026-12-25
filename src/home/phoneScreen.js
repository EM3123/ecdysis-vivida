// What the phone shows, drawn on a canvas that becomes the 3D phone's screen.
// Three states: waiting, reading, and the card. Everything on it is a sample.

const W = 402;
const H = 874;
const INK = "#2a0a12";
const PAPER = "#fff4e4";
const CORAL = "#f4553f";
const LEMON = "#ffd23f";

const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

export function createPhoneScreen() {
  const canvas = document.createElement("canvas");
  // Powers of two, so the picture shrinks cleanly on the 3D phone.
  canvas.width = 1024;
  canvas.height = 2048;
  const g = canvas.getContext("2d");

  const heavy = (size) => `400 ${size}px "Dela Gothic One", sans-serif`;
  const plain = (size, weight = 600) =>
    `${weight} ${size}px "Familjen Grotesk Variable", sans-serif`;

  // The largest size at which a line still fits the screen.
  const fit = (text, max, width, font) => {
    let size = max;
    g.font = font(size);
    const wide = g.measureText(text).width;
    if (wide > width) size = (max * width) / wide;
    g.font = font(size);
    return size;
  };

  const draw = ({ mode, t, name }) => {
    g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    g.clearRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.roundRect(0, 0, W, H, 54);
    g.clip();
    g.textAlign = "left";
    g.textBaseline = "alphabetic";

    if (mode === "wait") {
      g.fillStyle = INK;
      g.fillRect(0, 0, W, H);
      g.textAlign = "center";
      g.fillStyle = PAPER;
      g.font = heavy(92);
      g.fillText("4:12", W / 2, 214);
      g.font = plain(24, 500);
      g.fillText("Saturday", W / 2, 256);
    }

    if (mode === "read") {
      g.fillStyle = CORAL;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = PAPER;
      for (let i = 0; i < 5; i += 1) {
        const k = (t * 0.9 + i / 5) % 1;
        g.globalAlpha = 1 - k;
        g.lineWidth = 14 * (1 - k) + 2;
        g.beginPath();
        g.arc(W / 2, 130, 40 + k * 620, 0, Math.PI * 2);
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    if (mode === "card") {
      const up = (1 - ease(t / 0.45)) * 220;
      g.fillStyle = CORAL;
      g.fillRect(0, 0, W, H);
      g.save();
      g.translate(0, up);
      g.fillStyle = PAPER;
      g.fillRect(0, 0, W, H);
      g.fillStyle = INK;
      g.font = plain(30, 600);
      g.fillText("This is", 30, 142);
      const size = fit(name, 120, W - 56, heavy);
      g.fillText(name, 26, 160 + size * 0.86);

      const top = 200 + size;
      g.font = plain(31, 600);
      ["Six years old.", "Hears you, won’t", "answer. Likes trains."].forEach(
        (line, i) => g.fillText(line, 30, top + 24 + i * 40),
      );

      const press = t > 2.1 && t < 2.35 ? 0.96 : 1;
      const calling = t >= 2.35;
      g.translate(W / 2, 706);
      g.scale(press, press);
      g.fillStyle = calling ? INK : LEMON;
      g.beginPath();
      g.roundRect(-W / 2 + 22, -62, W - 44, 124, 62);
      g.fill();
      g.fillStyle = calling ? LEMON : INK;
      g.textAlign = "center";
      g.font = heavy(36);
      g.fillText(calling ? "Calling Mom" : "Call Mom", 0, 0);
      g.font = plain(23, 600);
      const dots = calling ? ".".repeat(1 + (Math.floor(t * 2.5) % 3)) : "";
      g.fillText(calling ? `ringing${dots}` : "(412) 555-0142", 0, 34);
      g.restore();
    }

    // The camera cutout every phone of this shape has.
    g.fillStyle = "#000";
    g.beginPath();
    g.roundRect(W / 2 - 60, 18, 120, 34, 17);
    g.fill();
    g.restore();
  };

  return { canvas, draw };
}
