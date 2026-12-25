// A picture in layers, back to front, so the parts can come in one at a time.
// Each layer is the size of the whole picture and most of it is empty. `moves`
// names how each one arrives; the stylesheet has the moves.

export default function Layers({ name, alt, moves }) {
  return (
    <div role="img" aria-label={alt} className="layers">
      {moves.map((move, i) => (
        <img
          key={move + i}
          src={`/images/covers/${name}-${i}.webp`}
          alt=""
          width={900}
          height={900}
          loading="lazy"
          decoding="async"
          data-move={move}
          className="block h-auto w-full"
        />
      ))}
    </div>
  );
}
