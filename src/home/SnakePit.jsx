import AsciiSkin from "../components/AsciiSkin.jsx";

// A strip of page with nothing on it, so the text snakes have room to crawl on
// a phone too. Behind the words of a page they ran out of space there.
export default function SnakePit() {
  return (
    <div className="vh-pit" aria-hidden="true">
      <AsciiSkin
        opacity={0}
        snakeOpacity={1}
        snakes={4}
        gameCell={18}
        palette={["#f0452f", "#ffcb2e", "#9fd3f2", "#cdb6f2"]}
        accent="#fff1d8"
      />
    </div>
  );
}
