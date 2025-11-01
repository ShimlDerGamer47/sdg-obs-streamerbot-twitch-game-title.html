document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;

  const fontFamilyVar = "--font-family-var";
  const robotoBold = getComputedStyle(html)
    .getPropertyValue(fontFamilyVar)
    .trim();

  const varBorder = "--border-var";
  const borderVar = getComputedStyle(html).getPropertyValue(varBorder).trim();

  const body = document.body;

  body.style.fontFamily = robotoBold;
  body.style.background = "rgba(0, 0, 0, 0)";

  const widthStyle = 350;
  const heightStyle = 600;

  let counter = 0;

  const get = (id) => document.getElementById(id);
  const mainDiv = get("mainContainerId");
  const subDiv = get("subContainerId");
  const twitchGameImgDiv = get("twitchGameImgContainerId");
  const twitchGameImg = get("twitchGameImgId");
  const twitchGameTitleDiv = get("twitchGameTitleContainerId");
  const twitchGameTitleHone = get("twitchGameTitleId");

  twitchGameImg.width;
  twitchGameImg.height;
  twitchGameImg.src = "";
  twitchGameImg.alt = "";
  twitchGameTitleHone.innerText = "";

  twitchGameImg.style.visibility = "hidden";
  twitchGameImg.style.opacity = 0;
  twitchGameTitleHone.style.visibility = "hidden";
  twitchGameTitleHone.style.opacity = 0;

  let currentGame = null;
  let currentGameId = null;
  let isVisible = false;
  let colorInterval = null;
  let urlDataActive = false;

  const params = new URLSearchParams(window.location.search);
  const urlGameId = params.get("gameId");
  const urlGame = params.get("game");

  let client = null;
  if (!urlGame || !urlGameId) {
    client = new StreamerbotClient({
      host: "127.0.0.1",
      port: 8080,
      endpoint: "/",
      immediate: true,
      subscribe: {
        Twitch: ["Game"],
      },
    });
  }

  function showGame() {
    if (isVisible) return;
    isVisible = true;

    setTimeout(() => {
      if (isVisible) {
        twitchGameImg.style.visibility = "visible";
        twitchGameImg.style.opacity = 1;
        twitchGameTitleHone.style.visibility = "visible";
        twitchGameTitleHone.style.opacity = 1;
      }
    }, 200);

    startColorAnimation();
  }

  function hideGame() {
    if (!isVisible) return;
    isVisible = false;

    twitchGameImg.style.opacity = 0;
    twitchGameTitleHone.style.opacity = 0;

    setTimeout(() => {
      if (!isVisible) {
        twitchGameImg.style.visibility = "hidden";
        twitchGameTitleHone.style.visibility = "hidden";
      }
    }, 420);

    stopColorAnimation();
  }

  function startColorAnimation() {
    if (colorInterval) return;

    const style = document.querySelector("style");

    const timeNumber = 2000;

    const randomStyleToken = () => {
      const randomColor = `#${Math.floor(Math.random() * 0xffffff)
        .toString(16)
        .padStart(6, "0")}`;

      if (randomColor && currentGame) {
        const styleCss = `
          :root {
            --background-color: ${randomColor};
          }

          .twitch-game-img[alt="${currentGame}"] {
            background: rgba(0, 0, 0, 0);
            background-image: url("https://static-cdn.jtvnw.net/ttv-boxart/${currentGameId}-${widthStyle}x${heightStyle}.jpg");
            background-position: top left;
            background-repeat: no-repeat;
            background-size: cover;
            background-origin: content-box;
            -webkit-background-clip: text;
            -webkit-text-fill-color: rgba(0, 0, 0, 0);
            background-clip: text;
            display: flex;
            align-items: center;
            align-content: center;
            justify-items: center;
            justify-content: center;
            border: var(--border);
            border-radius: 5px;
            padding: 0px 0px;
            margin: 1.5px 1.5px 1.5px 1.5px;
            text-align: center;
            font-size: 85px;
            color: rgba(0, 0, 0, 0);
            text-decoration: none;
            transition: opacity 420ms cubic-bezier(.2,.9,.2,1), 
            transform 420ms cubic-bezier(.2,.9,.2,1);
          }

          .twitch-game-img[alt="${currentGame}"],
          .underline {
            position: relative;
          }

          .underline::after {
            content: "";
            background: var(--background-color);
            position: absolute;
            left: 0;
            bottom: 0;
            width: 100%;
            height: 3px;
            transform: scale(1);
            transform-origin: center;
            transition: background ${timeNumber}ms ease-in-out;
          }
        `;

        style.innerHTML = styleCss;
      }
    };

    randomStyleToken();
    colorInterval = setInterval(randomStyleToken, timeNumber);
  }

  function stopColorAnimation() {
    if (colorInterval) {
      clearInterval(colorInterval);
      colorInterval = null;
    }
  }

  function updateGame(game, gameId) {
    if (!game || !gameId) {
      hideGame();
      currentGame = null;
      currentGameId = null;
      return;
    }

    currentGame = game;
    currentGameId = gameId;

    if (!twitchGameImg.classList.contains("underline")) {
      twitchGameImg.classList.add("underline");
    }

    if (!twitchGameTitleHone.classList.contains("underline")) {
      twitchGameTitleHone.classList.add("underline");
    }

    const twitchImgUrl = `https://static-cdn.jtvnw.net/ttv-boxart/${gameId}-${widthStyle}x${heightStyle}.jpg`;

    twitchGameImg.width = widthStyle;
    twitchGameImg.height = heightStyle;
    twitchGameImg.src = twitchImgUrl;
    twitchGameImg.alt = game;

    twitchGameTitleHone.textContent = "Kategorie:";
    twitchGameTitleHone.appendChild(document.createElement("br"));
    twitchGameTitleHone.appendChild(document.createTextNode(game));
    twitchGameTitleHone.style.backgroundImage = `url("${twitchImgUrl}")`;

    showGame();

    function counterToken() {
      mainDiv.setAttribute("data-counter", `Zähler: ${counter}`);
      subDiv.setAttribute("data-counter", `Zähler: ${counter}`);

      twitchGameImgDiv.setAttribute("data-counter", `Zähler: ${counter}`);
      twitchGameImg.setAttribute("data-counter", `Zähler: ${counter}`);

      twitchGameTitleDiv.setAttribute("data-counter", `Zähler: ${counter}`);
      twitchGameTitleHone.setAttribute("data-counter", `Zähler: ${counter}`);
    }
    counterToken();
    counter++;
  }

  if (urlGame && urlGameId) {
    urlDataActive = true;
    updateGame(urlGame, urlGameId);
    console.log("Game aus URL geladen:", urlGame, urlGameId);
  }

  if (client) {
    client.on("Twitch.Game", (data) => {
      if (urlDataActive) {
        console.log(
          "Streamer.bot Update ignoriert - URL-Daten haben Priorität"
        );
        return;
      }

      console.log("Game Update:", data);

      const game = data.game?.name || data.name || null;
      const gameId = data.game?.id || data.id || null;

      updateGame(game, gameId);
    });

    client.on("connected", () => {
      console.log("Streamer.bot verbunden!");
    });

    client.on("disconnected", () => {
      console.warn("Streamer.bot getrennt!");
    });

    client.on("error", (error) => {
      console.error("Streamer.bot Fehler:", error);
    });
  } else {
    console.log("Streamer.bot Client nicht initialisiert - URL-Modus aktiv");
  }

  function handleResize() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const scale = Math.min(vw / 1920, vh / 1080);

    subDiv.style.transform = `translate(-50%, -50%) scale(${Math.max(
      0.5,
      Math.min(1, scale)
    )})`;
  }
  window.addEventListener("resize", handleResize);
  handleResize();

  function htmlSecurityElementsToken() {
    const elementArray = [
      mainDiv,
      subDiv,
      twitchGameImgDiv,
      twitchGameImg,
      twitchGameTitleDiv,
      twitchGameTitleHone,
    ];

    const eventArray = ["copy", "dragstart", "keydown", "select"];

    const dataStyle = {
      fontFamily: robotoBold,
      border: borderVar,
      WebkitUserSelect: "none",
      userSelect: "none",
      cursor: "default",
      pointerEvents: "none",
    };

    eventArray.forEach((event) => {
      body.addEventListener(event, (e) => e.preventDefault());
    });

    Object.assign(body.style, {
      WebkitUserSelect: "none",
      userSelect: "none",
      cursor: "default",
      pointerEvents: "none",
    });

    elementArray.forEach((element) => {
      if (!element) return;

      eventArray.forEach((event) => {
        if (!event) return;

        element.addEventListener(event, (e) => e.preventDefault());
      });

      Object.assign(element.style, dataStyle);
    });
  }
  htmlSecurityElementsToken();
});
