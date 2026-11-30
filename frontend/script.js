const genreButtons = document.getElementById("genre-buttons");
const exploreButton = document.querySelector(".udforsk");
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");

//Variabler til tekst under covebilledet, det som afspilles lige nu.
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");

// De genrer, der vises i appen, i samme rækkefølge som før.
const genreOptions = [
    { id: 15, label: "Elektronisk", style: "electronic", cover: "elektronisk.png" },
    { id: 2, style: "jazz", cover: "jazz.png" },
    { id: 17, label: "Hip-hop", style: "hiphop", cover: "hiphop.png" },
    { id: 23, label: "Indie", style: "indie", cover: "indie.png" },
    { id: 9, style: "pop", cover: "pop.png" },
    { id: 14, label: "Soul", style: "soul", cover: "soul.png" },
    { id: 1, style: "rock", cover: "rock.png" },
    { id: 24, label: "Klassisk", style: "klassisk", cover: "klassisk.png" },
];

async function loadGenreButtons() {
    try {
        const response = await fetch("/api/genres");
        if (!response.ok) {
            throw new Error("Kunne ikke hente genrer.");
        }

        const genres = await response.json();
        const buttons = document.createDocumentFragment();

        for (const option of genreOptions) {
            const genre = genres.find((item) => item.genre_id === option.id);
            if (!genre) {
                continue;
            }

            const button = document.createElement("button");
            button.type = "button";
            button.classList.add("genre-button", option.style);
            button.dataset.genreId = genre.genre_id;
            button.dataset.cover = option.cover;
            button.setAttribute("aria-pressed", "false");

            const title = document.createElement("span");
            title.className = "genre-title";
            title.textContent = option.label ?? genre.name;

            const check = document.createElement("span");
            check.className = "check-circle";

            button.append(title, check);
            button.addEventListener("click", showGenre);
            buttons.append(button);
        }

        genreButtons.replaceChildren(buttons);
    } catch {
        genreButtons.textContent = "Kunne ikke hente genrer.";
    }
}

exploreButton.addEventListener("click", showGenre);
loadGenreButtons();

function showGenre(event) {
    const button = event.currentTarget;
    const genre = button.querySelector(".genre-title").textContent;
    const genreId = button.dataset.genreId;

    if (button === exploreButton) {
        getNextTrackUdforsk();
    } else {
        getNextTrack(genreId);
    }

    // Filnavnet står i knappens data-cover i HTML.
    const cover = button.dataset.cover;
    const hasCover = Boolean(cover);

    // CSS bruger aria-pressed til at markere den valgte knap.
    const previousButton = document.querySelector('.genre-button[aria-pressed="true"]');
    if (previousButton) {
        previousButton.setAttribute("aria-pressed", "false");
    }
    button.setAttribute("aria-pressed", "true");

    // Vis coveret, hvis der er et filnavn. Ellers vis genrens navn.
    genreCover.hidden = !hasCover;
    genreCoverLabel.hidden = hasCover;
    genreCoverLabel.textContent = genre;

    if (hasCover) {
        // src bestemmer, hvilken billedfil browseren viser.
        genreCover.src = "/images/" + cover;
        genreCover.alt = "Cover til " + genre;
    }
}

async function getNextTrack(genreId) {
    const response = await fetch(`/api/nexttrack/${genreId}`);

    const track = await response.json();

    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
}

async function getNextTrackUdforsk() {
    const response = await fetch("/api/udforsk");

    const track = await response.json();

    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
}
