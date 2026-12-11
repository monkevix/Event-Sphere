import { useMemo } from "react";
import qrcode from "../lib/qrcode.js";

/* Renders a QR SVG from the ported Arase qrcode lib (src/lib/qrcode.js). */
export default function QrCode({ text, cellSize = 6, className }) {
  const svg = useMemo(() => makeQr(text).createSvgTag({ cellSize, margin: 0, scalable: true }), [text, cellSize]);
  return <span className={className} style={{ display: "inline-block" }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/* Imperative helper for canvas PNG export (ticket / certificate). */
export function makeQr(text) {
  const q = qrcode(0, "M");
  q.addData(text);
  q.make();
  return q;
}
