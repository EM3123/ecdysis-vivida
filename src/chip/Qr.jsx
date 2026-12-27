import { useMemo } from "react";
import qrcode from "qrcode-generator";

/** A QR code drawn as one SVG path, with the quiet border scanners need. */
export default function Qr({ link, label }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, "L"); // The least correction, because a full card is a lot of dots.
    qr.addData(link, "Byte");
    qr.make();
    const n = qr.getModuleCount();
    let d = "";
    for (let y = 0; y < n; y += 1)
      for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return { size: n + 8, path: d };
  }, [link]);
  return (
    <svg className="vw-qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <path fill="#fff" d={`M0 0h${size}v${size}H0z`} />
      <path fill="#000" d={path} />
    </svg>
  );
}
