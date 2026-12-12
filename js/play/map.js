// Build the accessible fast-travel map and progress display.
(() => {
  function createMap(list, progress, count, stops, visited, onTravel) {
    const positions = stops.map((stop, index) => {
      const row = Math.floor(index / 3);
      const slot = index % 3;
      return { row: row + 1, column: row % 2 === 0 ? slot + 1 : 3 - slot };
    });

    function render(explored, current = -1) {
      list.replaceChildren();
      stops.forEach((stop, index) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        const number = document.createElement("span");
        const label = document.createElement("span");
        const isVisited = explored.has(index);

        item.style.gridRow = String(positions[index].row);
        item.style.gridColumn = String(positions[index].column);
        button.type = "button";
        button.className = "play-map-stop";
        button.classList.toggle("is-visited", isVisited);
        button.classList.toggle("is-current", current === index);
        button.setAttribute("aria-label", `Fast travel to stop ${index + 1}: ${stop.title}${isVisited ? ", explored" : ""}${current === index ? ", you are here" : ""}`);
        if (current === index) {
          button.setAttribute("aria-current", "location");
        }
        number.className = "play-map-number";
        number.textContent = String(index + 1);
        label.className = "play-map-label";
        label.textContent = stop.short;
        button.append(number, label);
        button.addEventListener("click", () => onTravel(index));
        item.append(button);
        list.append(item);
      });

      progress.value = explored.size;
      count.textContent = `${explored.size}/${stops.length} explored`;
    }

    render(visited);
    return render;
  }

  window.AsmaPlay = window.AsmaPlay || {};
  window.AsmaPlay.createMap = createMap;
})();
