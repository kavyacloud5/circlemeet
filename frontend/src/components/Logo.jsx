/**
 * CircleMeet brand mark — the colourful "CIRCLE" Earth logo, cropped
 * circular so just the artwork shows (the "CIRCLE" wordmark below
 * is hidden — we display "CircleMeet" as a wordmark beside it).
 */
const LOGO_URL =
  "https://customer-assets.emergentagent.com/job_meet-brand-hub/artifacts/u1wbg1mt_circle-logo%20copy.png";

export default function Logo({ size = 36, className = "", showWordmark = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className="relative rounded-full overflow-hidden bg-black flex-shrink-0 ring-1 ring-black/10"
        style={{ width: size, height: size }}
      >
        <img
          src={LOGO_URL}
          alt="CircleMeet"
          /* shift image up so the wordmark portion is cropped out
             scale to 130% to crop the small dark border too */
          style={{
            width: "130%",
            height: "130%",
            objectFit: "cover",
            objectPosition: "center 22%",
            position: "absolute",
            left: "-15%",
            top: "-15%",
          }}
        />
      </span>
      {showWordmark && (
        <span className="font-serif text-xl tracking-wide text-[#0F1115]">CircleMeet</span>
      )}
    </span>
  );
}

export { LOGO_URL };
