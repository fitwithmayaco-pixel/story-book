export function Logo({
  variant = 'light',
  className = 'h-14 w-auto',
}: {
  variant?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <img
      src="/brand/storynest-logo-full.jpg"
      alt="StoryNest Books — Every Age. Every Imagination. Every Story."
      className={`${className} rounded-2xl object-contain ${
        variant === 'dark' ? 'bg-white/95 p-1 shadow-md' : ''
      }`}
    />
  );
}
