// components/Avatar.tsx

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

function getColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

interface AvatarProps {
  displayName: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "w-8 h-8 text-sm",
  md: "w-10 h-10 text-base",
  lg: "w-12 h-12 text-lg",
};

export default function Avatar({ displayName, size = "md" }: AvatarProps) {
  const color = getColor(displayName);
  const letter = displayName.charAt(0).toUpperCase();

  return (
    <div
      className={`
        ${color} ${sizes[size]}
        rounded-full flex items-center justify-center
        font-bold text-white shrink-0 select-none
      `}
    >
      {letter}
    </div>
  );
}
