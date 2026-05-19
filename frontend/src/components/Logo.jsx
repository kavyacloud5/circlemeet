/**
 * CircleMeet brand mark — clean circular logo asset.
 * Served from /public/circlemeet-logo.png (pre-cropped from the
 * source artwork, transparent corners, 256×256).
 */
const LOGO_URL = "/circlemeet-logo.png";

export default function Logo({ size = 40, className = "", showWordmark = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={LOGO_URL}
        alt="CircleMeet"
        style={{ width: size, height: size, display: "block" }}
        className="flex-shrink-0"
      />
      {showWordmark && (
        <span className="font-serif text-xl tracking-wide text-[#0F1115]">CircleMeet</span>
      )}
    </span>
  );
}

export { LOGO_URL };
