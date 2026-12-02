export function Book3D({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`book-3d-scene relative flex items-center justify-center ${className}`}>
      <div className="book-3d-wrap w-full aspect-[2/3]">
        {/* Realistic cream page edges on right */}
        <div className="book-3d-pages" />
        {/* Front hardcover */}
        <div className="book-3d-cover w-full h-full bg-navy">
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="w-full h-full object-cover"
          />
          {/* Subtle spine groove + glossy highlight */}
          <div
            className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 via-white/15 to-transparent pointer-events-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 opacity-70 pointer-events-none"
          />
        </div>
        {/* Floor contact shadow */}
        <div className="book-3d-shadow" />
      </div>
    </div>
  );
}
