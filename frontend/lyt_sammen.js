const udforskButton = document.querySelector(".udforsk");
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");

//Variabler til tekst under covebilledet, det som afspilles lige nu.
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");

//Variabel til at vælge bruger
const userSelect = document.getElementById("user-select");

//Variabel til at finde stem knappen
const voteButton = document.querySelector(".vote-button");

// Tallene er genrernes ID i databasen. Hver genre har en CSS-klasse og et coverbillede.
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
            title.textContent = option.label ?? genre.name;

            // Tilføj cirklen, hvor fluebenet vises, når knappen vælges.
            const check = document.createElement("span");
            check.className = "check-circle";

            const voteCount = document.createElement("span");
            voteCount.className = "antal-stemmer";
            voteCount.textContent = "0 stemmer";

            button.append(title, check, voteCount);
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
// HENT ANTAL STEMMER
// ==========================================

// Henter antal stemmer fra API'et og viser dem
// på de tilhørende genreknapper.

async function loadGenreVoteCounts() {
    const response = await fetch("/api/genre-votes");
    const genres = await response.json();

    for (const genre of genres) {
        const button = document.querySelector(
            `.genre-button[data-genre-id="${genre.genre_id}"]`
        );

        if (button) {
            const voteCount = button.querySelector(".antal-stemmer");
            voteCount.textContent = genre.vote_count + " stemmer";
        }
    }
}



function showGenre(event) {
    const button = event.currentTarget;
    const genre = button.querySelector(".genre-title").textContent;

    const isSelected = button.getAttribute("aria-pressed") === "true";
    const selectedGenres = getSelectedGenres();

    if (!isSelected && selectedGenres.length >= 3) {
        alert("Du kan maksimalt vælge 3 genrer");
        return;
    }

    button.setAttribute("aria-pressed", isSelected ? "false" : "true");

    getNextTrack(button.dataset.genreId);

    const cover = button.dataset.cover;
    const hasCover = Boolean(cover);

    genreCover.hidden = !hasCover;
    genreCoverLabel.hidden = hasCover;
    genreCoverLabel.textContent = genre;

    if (hasCover) {
        genreCover.src = "/images/" + cover;
        genreCover.alt = "Cover til " + genre;
    }
}

function getSelectedGenres() {
    return document.querySelectorAll(
        '.genre-button[aria-pressed="true"]'
    );
}

async function getNextTrack(genreId) {
    const url = genreId ? `/api/nexttrack/${genreId}` : "/api/udforsk";
    const response = await fetch(url);

    const track = await response.json();

    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
}

const skipButton = document.querySelector(".player-skip");

if (skipButton) {
    skipButton.addEventListener("click", () => {
        const selectedGenre = document.querySelector('.genre-button[aria-pressed="true"]');
        let genreId;

        if (selectedGenre) {
            genreId = selectedGenre.dataset.genreId;
        }

        skipButton.disabled = true;

        getNextTrack(genreId)
            .catch(() => {
                trackTitle.textContent = "Kunne ikke hente næste track.";
                trackArtist.textContent = "";
            })
            .then(() => {
                skipButton.disabled = false;
            });
    });
}


async function getUsers() {
    const response = await fetch("/api/users");
    const users = await response.json();

    for (const user of users) {
        const option = document.createElement("option");

        option.value = user.user_id;
        option.textContent = user.screen_name;

        userSelect.appendChild(option);
    }
}

//Kald af funktionen 
getUsers();

async function sendVote(genreId) {
    const response = await fetch("/api/votes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: userSelect.value,
            genre_id: genreId
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error);
    }

    console.log("Serverens svar:", response.status, result);
    console.log(result);
}


voteButton.addEventListener("click", async () => {
    const selectedGenres = getSelectedGenres();

    if (selectedGenres.length === 0) {
        alert("Du skal vælge mindst 1 genre");
        return;
    }
    try {
        for (const genre of selectedGenres) {
            await sendVote(genre.dataset.genreId);
        }

        alert("Dine stemmer er blevet gemt!");

        await loadGenreVoteCounts();

        selectedGenres.forEach(genre => {
            genre.setAttribute("aria-pressed", "false");
        });

    } catch (error) {
    alert("Fejl: " + error.message);
    console.error(error);
}
});

const changeVibeButton = document.querySelector(".vibe-button");

changeVibeButton.addEventListener("click", async () => {
    const response = await fetch("/api/votes", {
        method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
        alert(result.error);
        return;
    }

    // Fjern alle genre-markeringer
    const selectedGenres = getSelectedGenres();

    selectedGenres.forEach(genre => {
        genre.setAttribute("aria-pressed", "false");
    });

    document.querySelectorAll(".antal-stemmer").forEach(stemmer => {
    stemmer.textContent = "0 stemmer";
    });

    alert("Afstemningen er nulstillet!");


});


