export function Avatar({ name, image, size = 40 }: { name: string; image?: string | null; size?: number }) {
  return (
    <span aria-hidden className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-raised text-sm font-semibold text-text" style={{ width: size, height: size }}>
      {[...name][0]?.toUpperCase()}
      {image && <img src={image} alt="" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" />}
    </span>
  );
}
