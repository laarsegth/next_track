// ==========================================
// 1. HTML elementer
// ==========================================

const udforskButton = document.querySelector(".udforsk");
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");

// Variabler til tekst under coverbilledet, det som afspilles lige nu.
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");


// ==========================================
// 2. De genrer vi har valgt og deres billeder
// ==========================================

const genreOptions = {
    15: { name: "Elektronisk", style: "electronic", cover: "elektronisk.png" },
    2: { name: "Jazz", style: "jazz", cover: "jazz.png" },
    17: { name: "Hip-hop", style: "hiphop", cover: "hiphop.png" },
    23: { name: "Alternative", style: "indie", cover: "alternative.png" },
    9: { name: "Pop", style: "pop", cover: "pop.png" },
    14: { name: "Soul", style: "soul", cover: "soul.png" },
    1: { name: "Rock", style: "rock", cover: "rock.png" },
    24: { name: "Klassisk", style: "klassisk", cover: "klassisk.png" },
}

// ==========================================
// 3. Henter de genre vi har valgt og laver knapper til hver
// ==========================================

async function loadGenreButtons() {
    const container = document.getElementById("genre-buttons");

    try {
        // Bed serveren om listen over genrer.
        const response = await fetch("/api/genres");
        if (!response.ok) {
            throw new Error("Kunne ikke hente genrer.");
        }

        // Læs serverens svar som en liste, JavaScript kan bruge.
        const genres = await response.json();

        for (const genre of genres) {
            // Brug genrens ID til at finde farve og billede ovenfor.
            const option = genreOptions[genre.genre_id];
            if (!option) {
                continue;
            }

            const button = document.createElement("button");
            button.type = "button";
            button.classList.add("genre-button", option.style);

            // Gem genrens ID og billedets filnavn på knappen til senere.
            button.dataset.genreId = genre.genre_id;
            button.dataset.cover = option.cover;
            button.setAttribute("aria-pressed", "false");

            const title = document.createElement("span");
            title.className = "genre-title";
            title.textContent = option.name;

            // Tilføj cirklen, hvor fluebenet vises, når knappen vælges.
            const check = document.createElement("span");
            check.className = "check-circle";

            button.append(title, check);

            // Kør showGenre ved klik, og sæt knappen ind på siden.
            button.addEventListener("click", showGenre);
            container.appendChild(button);
        }
    } catch {
        container.textContent = "Kunne ikke hente genrer.";
    }
}

udforskButton.addEventListener("click", showGenre);
loadGenreButtons();


// ==========================================
// 4. Vælg en genre
// ==========================================

function showGenre(event) {
    // currentTarget er den knap, der blev klikket på.
    const button = event.currentTarget;
    const genre = button.querySelector(".genre-title").textContent;

    getNextTrack(button.dataset.genreId);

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


// ==========================================
// 5. Vælg næste track ud fra genreId eller udforsk
// ==========================================

async function getNextTrack(genreId) {
    const url = genreId ? `/api/nexttrack/${genreId}` : "/api/udforsk";
    const response = await fetch(url);

    const track = await response.json();

    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
}


// ==========================================
// 6. Skip sang
// ==========================================

const skipButton = document.querySelector(".player-skip");

skipButton.addEventListener("click", async () => {
    const selectedGenre = document.querySelector('.genre-button[aria-pressed="true"]');

    skipButton.disabled = true;

    await getNextTrack(selectedGenre ? selectedGenre.dataset.genreId : null);

    skipButton.disabled = false;
});


// ==========================================
// 7. Hent brugere fra databasen
// ==========================================


async function getUsers() {
    const response = await fetch("/api/users");
    const users = await response.json();

    const userSelect = document.getElementById("user-select");

    for (const user of users) {
        const option = document.createElement("option");

        option.value = user.user_id;
        option.textContent = user.screen_name;

        userSelect.appendChild(option);
    }
}

// Kald af funktionen
getUsers();