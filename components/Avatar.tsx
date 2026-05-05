const COLORS = [
  "bg-red-500",
  "bg-orange-500",
  "bg-amber-500",
  "bg-green-500",
  "bg-teal-500",
  "bg-blue-500",
  "bg-indigo-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-accent",
];

export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

interface AvatarProps {
  displayName: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  xs: "w-7 h-7 text-xs",
  sm: "w-9 h-9 text-sm",
  md: "w-11 h-11 text-base",
  lg: "w-14 h-14 text-xl",
};

export default function Avatar({
  displayName,
  size = "md",
  className = "",
}: AvatarProps) {
  const color = getAvatarColor(displayName);
  const letter = displayName.charAt(0).toUpperCase();

  return (
    <div
      className={`
        ${color} ${sizes[size]} ${className}
        rounded-2xl flex items-center justify-center
        font-bold text-white shrink-0 select-none shadow-sm
      `}
    >
      {letter}
    </div>
  );
}
