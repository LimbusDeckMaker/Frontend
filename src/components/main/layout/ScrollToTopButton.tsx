"use client";

const ScrollToTopButton = () => (
  <button
    type="button"
    aria-label="맨 위로"
    className="text-primary-100 transition-opacity hover:opacity-70"
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
  >
    <svg
      viewBox="0 0 31.06 35.5"
      className="h-5 md:h-6"
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 15.53L15.53 0L31.06 15.53L28.42 18.26L17.43 7.28V35.5H13.58V7.28L2.69 18.26L0 15.53Z" />
    </svg>
  </button>
);

export default ScrollToTopButton;
