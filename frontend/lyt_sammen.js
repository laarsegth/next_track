
// ==========================================
// 1. FIND HTML-ELEMENTERNE
// ==========================================

// Knapper og billeder
const udforskButton = document.querySelector(".udforsk");
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");

// Tekst til sangen, der afspilles
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");

// Bruger og afstemning
const userSelect = document.getElementById("user-select");
const voteButton = document.querySelector(".vote-button");
const changeVibeButton = document.querySelector(".vibe-button");
const skipButton = document.querySelector(".player-skip");


// ==========================================
// 2. GENRERNES INFORMATION
// ==========================================

// Hver genre har et ID fra databasen,
// en CSS-klasse og et tilhørende coverbillede.

const genreOptions = {
    15: { label: "Elektronisk", style: "electronic", cover: "elektronisk.png" },
    2: { style: "jazz", cover: "jazz.png" },
    17: { label: "Hip-hop", style: "hiphop", cover: "hiphop.png" },
    23: { label: "Alternative", style: "indie", cover: "Alternative.png" },
    9: { style: "pop", cover: "pop.png" },
    14: { label: "Soul", style: "soul", cover: "soul.png" },
    1: { style: "rock", cover: "rock.png" },
    24: { label: "Klassisk", style: "klassisk", cover: "klassisk.png" }
};


// ==========================================
// 3. HENT GENRER FRA SERVEREN
// ==========================================

// Henter genrer fra API'et og opretter en knap
// for hver genre, der findes i genreOptions.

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

            if (!option) continue;

            const button = document.createElement("button");
            button.type = "button";
            button.classList.add("genre-button", option.style);

            // Gem genre-ID og coverbillede på knappen
            button.dataset.genreId = genre.genre_id;
            button.dataset.cover = option.cover;
            button.setAttribute("aria-pressed", "false");

            // Opret genrens navn
            const title = document.createElement("span");
            title.className = "genre-title";
            title.textContent = option.label ?? genre.name;

            // Opret cirklen med flueben
            const check = document.createElement("span");
            check.className = "check-circle";

            button.append(title, check);

            // Når der klikkes, vælges eller fravælges genren
            button.addEventListener("click", showGenre);

            container.appendChild(button);
        }

    } catch (error) {
        container.textContent = "Kunne ikke hente genrer.";
    }
}


// ==========================================
// 4. VÆLG EN GENRE
// ==========================================

// Funktionen aktiveres, når brugeren klikker på en genre.
// Den holder styr på valgte genrer og viser coverbilledet.

function showGenre(event) {
    const button = event.currentTarget;

    const isSelected = button.getAttribute("aria-pressed") === "true";
    const selectedGenres = getSelectedGenres();

    // Brugeren må maksimalt vælge 3 genrer
    if (!isSelected && selectedGenres.length >= 3) {
        alert("Du kan maksimalt vælge 3 genrer");
        return;
    }

    // Skift mellem valgt og ikke valgt
    button.setAttribute("aria-pressed", isSelected ? "false" : "true");

    // Hent en sang fra den valgte genre
    getNextTrack(button.dataset.genreId);

    // Vis genrens coverbillede
    const genre = button.querySelector(".genre-title").textContent;
    const cover = button.dataset.cover;

    genreCover.hidden = !cover;
    genreCoverLabel.hidden = Boolean(cover);
    genreCoverLabel.textContent = genre;

    if (cover) {
        genreCover.src = "/images/" + cover;
        genreCover.alt = "Cover til " + genre;
    }
}


// ==========================================
// 5. FIND VALGTE GENRER
// ==========================================

// Finder alle genreknapper, som brugeren har valgt.
// Bruges blandt andet ved afstemning og genrevalg.

function getSelectedGenres() {
    return document.querySelectorAll(
        '.genre-button[aria-pressed="true"]'
    );
}


// ==========================================
// 6. HENT EN SANG FRA SERVEREN
// ==========================================

// Henter en tilfældig sang fra en bestemt genre.
// Hvis der ikke er valgt en genre, hentes en sang
// fra udforsk-funktionen i stedet.

async function getNextTrack(genreId) {
    const url = genreId
        ? `/api/nexttrack/${genreId}`
        : "/api/udforsk";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Kunne ikke hente næste track.");
    }

    const track = await response.json();

    // Opdater sangens titel og kunstner på hjemmesiden
    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
}


// ==========================================
// 7. UDFORSK MUSIK
// ==========================================

// Henter en sang uden at vælge en bestemt genre.

udforskButton.addEventListener("click", async () => {
    genreCover.hidden = true;
    genreCoverLabel.hidden = true;

    try {
        await getNextTrack();
    } catch (error) {
        trackTitle.textContent = "Kunne ikke hente næste track.";
        trackArtist.textContent = "";
    }
});


// ==========================================
// 8. SKIP TIL NÆSTE SANG
// ==========================================

// Henter en ny sang fra den valgte genre.
// Hvis ingen genre er valgt, hentes en tilfældig sang.

skipButton?.addEventListener("click", async () => {
    const selectedGenre = getSelectedGenres()[0];

    skipButton.disabled = true;

    try {
        await getNextTrack(selectedGenre?.dataset.genreId);
    } catch (error) {
        trackTitle.textContent = "Kunne ikke hente næste track.";
        trackArtist.textContent = "";
    } finally {
        skipButton.disabled = false;
    }
});


// ==========================================
// 9. HENT BRUGERE FRA SERVEREN
// ==========================================

// Henter alle brugere fra API'et og indsætter
// dem som valgmuligheder i brugerens dropdown-menu.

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


// ==========================================
// 10. SEND EN STEMME
// ==========================================

// Sender brugerens ID og den valgte genres ID
// til serveren via et POST-kald.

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
}


// ==========================================
// 11. AFSTEMNING
// ==========================================

// Når brugeren klikker på stem-knappen,
// sendes alle valgte genrer til serveren.
// Efter en vellykket afstemning fjernes markeringerne.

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

        selectedGenres.forEach(genre => {
            genre.setAttribute("aria-pressed", "false");
        });

    } catch (error) {
        alert("Fejl: " + error.message);
        console.error(error);
    }
});


// ==========================================
// 12. NULSTIL AFSTEMNINGEN
// ==========================================

// Sender et DELETE-kald til serveren for at nulstille
// afstemningen og fjerner alle stemmer.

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
    getSelectedGenres().forEach(genre => {
        genre.setAttribute("aria-pressed", "false");
    });

    alert("Afstemningen er nulstillet!");
});


// ==========================================
// 13. START PROGRAMMET
// ==========================================

// Hent genreknapper og brugere, når JavaScript-filen køres.

loadGenreButtons();
getUsers();
