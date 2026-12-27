export function Logo({ className = "size-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="commitchomp"
      className={className}
    >
      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="14"
        className="fill-white stroke-zinc-300 dark:fill-[#0d1117] dark:stroke-zinc-700"
      />
      <path
        className="fill-zinc-200 dark:fill-[#1c2430]"
        d="M7 7h11v11H7zM20 7h11v11H20zM33 7h11v11H33zM46 7h11v11H46zM7 20h11v11H7zM7 33h11v11H7zM33 33h11v11H33zM46 33h11v11H46zM33 46h11v11H33zM46 46h11v11H46z"
      />
      <g className="fill-[#30a14e] dark:fill-[#39d353]">
        <rect x="7" y="46" width="11" height="11" rx="3" opacity="0.45" />
        <rect x="20" y="46" width="11" height="11" rx="3" opacity="0.6" />
        <rect x="20" y="33" width="11" height="11" rx="3" opacity="0.75" />
        <rect x="20" y="20" width="11" height="11" rx="3" opacity="0.9" />
        <path d="M36 20h8l-6 5.5 6 5.5h-8a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3z" />
        <rect x="46" y="20" width="11" height="11" rx="3" />
      </g>
      <circle
        cx="37"
        cy="23"
        r="1.5"
        className="fill-white dark:fill-[#0d1117]"
      />
    </svg>
  )
}
