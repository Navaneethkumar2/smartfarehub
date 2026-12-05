import { FALLBACK_SVG } from "../utils.js";

export default function Img({ src, alt = "", ...rest }) {
  return (
    <img
      src={src}
      alt={alt}
      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_SVG; }}
      {...rest}
    />
  );
}
