import { Dumbbell } from "lucide-react";

/** Imagen del ejercicio; con dos fotos las alterna para mostrar el movimiento. */
export function ExerciseMedia({
  images,
  name,
  className = "",
}: {
  images: string[];
  name: string;
  className?: string;
}) {
  if (images.length === 0) {
    return (
      <div
        className={`flex aspect-[3/2] items-center justify-center bg-border/40 text-muted ${className}`}
      >
        <Dumbbell aria-hidden className="size-10" strokeWidth={1.5} />
      </div>
    );
  }
  return (
    <div
      className={`relative aspect-[3/2] overflow-hidden bg-white ${className}`}
    >
      {/* biome-ignore lint/performance/noImgElement: imágenes estáticas livianas en /public */}
      <img
        src={images[0]}
        alt={name}
        loading="lazy"
        className="absolute inset-0 size-full object-contain"
      />
      {images[1] ? (
        // biome-ignore lint/performance/noImgElement: idem
        <img
          src={images[1]}
          alt=""
          aria-hidden
          loading="lazy"
          className="ex-frame-2 absolute inset-0 size-full object-contain"
        />
      ) : null}
    </div>
  );
}
