
// ==========================================
// 1. FIND HTML-ELEMENTERNE
// ==========================================

const udforskButton = document.querySelector(".udforsk");
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");

const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");


// ==========================================
// 2. GENRERNES INFORMATION
// ==========================================

// Tallene er genrernes ID i databasen.
// Hver genre har en CSS-klasse og et coverbillede.

const genreOptions = {
    15: { label: "Elektronisk", style: "electronic", cover: "elektronisk.png" },
    2: { style: "jazz", cover: "jazz.png" },
    17: { label: "Hip-hop", style: "hiphop", cover: "hiphop.png" },
    23: { label: "Alternative", style: "indie", cover: "Alternative.png" },
    9: { style: "pop", cover: "pop.png" },
    14: { label: "Soul", style: "soul", cover: "soul.png" },
    1: { style: "rock", cover: "rock.png" },
    24: { label: "Klassisk", style: "klassisk", cover: "klassisk.png" },
};


// ==========================================
// 3. HENT GENRER FRA SERVEREN
// ==========================================

// Henter genrerne fra serveren og opretter en knap
// for hver genre, som brugeren kan vælge.

async function loadGenreButtons() {
    const container = document.getElementById("genre-buttons");

    try {
        const response = await fetch("/api/genres");
        if (!response.ok) {
            throw new Error("Kunne ikke hente genrer.");
        }

        const genres = await response.json();

        for (const genre of genres) {
            const option = genreOptions[genre.genre_id];
            if (!option) {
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
            container.appendChild(button);
        }
    } catch {
        container.textContent = "Kunne ikke hente genrer.";
    }
}


// ==========================================
// 4. VÆLG EN GENRE
// ==========================================

// Vælger en genre, fjerner markeringen fra den tidligere valgte genre
// og viser genrens coverbillede og en sang fra genren.

function showGenre(event) {
    const button = event.currentTarget;
    const genre = button.querySelector(".genre-title").textContent;
    getNextTrack(button.dataset.genreId);

    const cover = button.dataset.cover;
    const hasCover = Boolean(cover);

    const previousButton = document.querySelector('.genre-button[aria-pressed="true"]');
    if (previousButton) {
        previousButton.setAttribute("aria-pressed", "false");
    }

    button.setAttribute("aria-pressed", "true");

    genreCover.hidden = !hasCover;
    genreCoverLabel.hidden = hasCover;
    genreCoverLabel.textContent = genre;

    if (hasCover) {
        genreCover.src = "/images/" + cover;
        genreCover.alt = "Cover til " + genre;
    }
}


// ==========================================
// 5. HENT NÆSTE SANG
// ==========================================

// Henter en sang fra den valgte genre.
// Hvis ingen genre er valgt, hentes en tilfældig sang.

async function getNextTrack(genreId) {
    const url = genreId ? `/api/nexttrack/${genreId}` : "/api/udforsk";
    const response = await fetch(url);

    const track = await response.json();

    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
}


// ==========================================
// 6. SKIP TIL NÆSTE SANG
// ==========================================

// Gør det muligt at springe den nuværende sang over
// og hente en ny sang fra den valgte genre.

const skipButton = document.querySelector(".player-skip");

skipButton?.addEventListener("click", async () => {
    const selectedGenre = document.querySelector('.genre-button[aria-pressed="true"]');
    skipButton.disabled = true;

    try {
        await getNextTrack(selectedGenre?.dataset.genreId);
    } catch {
        trackTitle.textContent = "Kunne ikke hente næste track.";
        trackArtist.textContent = "";
    } finally {
        skipButton.disabled = false;
    }
});


// ==========================================
// 7. HENT BRUGERE FRA SERVEREN
// ==========================================

// Henter brugerne fra databasen og indsætter dem
// som valgmuligheder i dropdown-menuen.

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


// ==========================================
// 8. START PROGRAMMET
// ==========================================

// Henter genreknapper og brugere, når siden indlæses.

loadGenreButtons();
getUsers();
