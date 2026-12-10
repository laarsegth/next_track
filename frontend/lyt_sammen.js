// ==========================================
// 1. HTML elementer med DOM
// ==========================================

// Knapper
const udforskButton = document.querySelector(".udforsk");
const voteButton = document.querySelector(".vote-button");
const skipButton = document.querySelector(".player-skip");
const changeVibeButton = document.querySelector(".vibe-button");

// Billeder og tekst
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");

// Variabel til at vælge bruger
const userSelect = document.getElementById("user-select");


// ==========================================
// 2. De genrer vi har valgt at bruge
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
};


// ==========================================
// 3. Hent genrer og opret en knap til hver.
// ==========================================

// Funktionen henter genrerne fra serveren og opretter en knap til hver genre.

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
            // Den finder først genrens ID og bruger det til at finde den rigtige styling og det tilhørende coverbillede.
            const option = genreOptions[genre.genre_id];

            if (!option) {
                continue;
                // Hvis genren ikke findes i vores liste, springer vi den over(logical not).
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

            const check = document.createElement("span");
            check.className = "check-circle";

            const voteCount = document.createElement("span");
            voteCount.className = "antal-stemmer";
            voteCount.textContent = "0 stemmer";
            // Derefter opretter den knappen med genrens navn, et flueben og et stemmetal.

            button.append(title, check, voteCount);

            // Kør showGenre ved klik, og sæt knappen ind på siden.
            button.addEventListener("click", showGenre);
            container.appendChild(button);
            // Til sidst tilføjer den en event listener, så showGenre-funktionen bliver kørt, når brugeren klikker på knappen.
        }

    } catch {
        container.textContent = "Kunne ikke hente genrer.";
        // Hvis der opstår en fejl under hentningen, vises en fejlbesked.
    }
}

udforskButton.addEventListener("click", showGenre);
loadGenreButtons();


// ==========================================
// 4. Antal stemmer på knapper
// ==========================================

// Funktionen henter antallet af stemmer for hver genre fra serveren.

async function loadGenreVoteCounts() {
    const response = await fetch("/api/genre-votes");
    const genres = await response.json();

    for (const genre of genres) {
        const button = document.querySelector(
            `.genre-button[data-genre-id="${genre.genre_id}"]`
            // Den gennemgår alle genrerne og finder den tilhørende genreknap på hjemmesiden.
        );

        if (button) {
            const voteCount = button.querySelector(".antal-stemmer");
            voteCount.textContent = genre.vote_count + " stemmer";
            // Derefter opdaterer den stemmetallet på knappen, så brugeren kan se,
            // hvor mange stemmer den enkelte genre har fået.
        }
    }
}


// ==========================================
// 5. Vælg genrer som du kan stemme på
// ==========================================

// Funktionen bliver kørt, når brugeren klikker på en genreknap.

function showGenre(event) {
    const button = event.currentTarget;

    const isSelected = button.getAttribute("aria-pressed") === "true";
    // Først finder den ud af, hvilken knap der er blevet klikket på,
    // og undersøger derefter, om genren allerede er valgt.
    
    const selectedGenres = getSelectedGenres();
    // Den henter også en liste over de genrer, brugeren allerede har valgt.

    if (!isSelected && selectedGenres.length >= 3) {
        alert("Du kan maksimalt vælge 3 genrer");
        return;
        // Hvis brugeren forsøger at vælge mere end 3 genrer, vises en besked,
        // og funktionen stopper.
    }

    button.setAttribute("aria-pressed", isSelected ? "false" : "true");
    // Ellers ændres knappens aria-pressed-attribut, så genren bliver valgt eller fravalgt.

    getNextTrack(button.dataset.genreId);

    const cover = button.dataset.cover;
    const hasCover = Boolean(cover);

 
    // Til sidst hentes et musiknummer ud fra genrens ID, og det tilhørende coverbillede vises.
    if (hasCover) {
        genreCover.src = "/images/" + cover;
    }
}


// ==========================================
// 6. Finder den valgte genre med aria pressed
// ==========================================

// Funktionen finder alle genreknapper, hvor aria-pressed er sat til true.
// Det betyder, at den finder de genrer, som brugeren har markeret som valgte.
// Den returnerer resultatet, så andre funktioner kan bruge listen
// til eksempelvis at tælle valgte genrer eller sende stemmer på dem.

function getSelectedGenres() {
    return document.querySelectorAll(
        '.genre-button[aria-pressed="true"]'
    );
}


// ==========================================
// 7. Valg af track ud fra genreId eller udforsk
// ==========================================

// Funktionen henter et nyt musiknummer fra serveren.

async function getNextTrack(genreId) {
    const url = genreId ? `/api/nexttrack/${genreId}` : "/api/udforsk";
    const response = await fetch(url);
    // Hvis der er sendt et genreId med, henter den et musiknummer, der passer til den valgte genre.
    // Hvis der ikke er sendt et genreId med, henter den i stedet et nummer fra udforsk-funktionen.

    const track = await response.json();

    trackTitle.textContent = track.track;
    trackArtist.textContent = track.artist;
    // Når serveren har sendt musiknummeret tilbage, opdaterer funktionen hjemmesiden
    // med nummerets titel og kunstner.
}


// ==========================================
// 8. Skip knap
// ==========================================

// Funktionen bliver kørt, når brugeren trykker på skip-knappen.

skipButton.addEventListener("click", async () => {
    const selectedGenre = document.querySelector('.genre-button[aria-pressed="true"]');
    // Først undersøger den, om der er valgt en genre.

    skipButton.disabled = true;
    // Derefter deaktiveres knappen, så brugeren ikke kan trykke flere gange,
    // mens der bliver hentet et nyt musiknummer fra serveren.

    await getNextTrack(selectedGenre ? selectedGenre.dataset.genreId : null);
    // Hvis en genre er valgt, hentes et nyt nummer inden for den genre.
    // Hvis ingen genre er valgt, hentes et tilfældigt nummer.

    skipButton.disabled = false;
    // Når nummeret er hentet, bliver skip-knappen aktiveret igen.
});


// ==========================================
// 9. Hent brugere fra databasen
// ==========================================

// Funktionen henter en liste over brugere fra serveren.

async function getUsers() {
    const response = await fetch("/api/users");
    const users = await response.json();
   

    for (const user of users) {
        const option = document.createElement("option");
         // Den gennemgår listen og opretter en mulighed i dropdown-menuen for hver bruger.

        option.value = user.user_id;
        option.textContent = user.screen_name;

        userSelect.appendChild(option);
        // Brugerens ID gemmes som value, mens brugerens screen_name vises som tekst.
        // På den måde kan brugeren vælge sin profil, og systemet kan bruge det tilhørende bruger-ID,
        // når der senere skal sendes stemmer til serveren.
    }
}

// Kald af funktionen
getUsers();


// ==========================================
// 10. Send dine stemmer til serveren
// ==========================================

// Funktionen sender en stemme til serveren.

async function sendVote(genreId) {
    const response = await fetch("/api/votes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: userSelect.value,
            genre_id: genreId
            //userSelect.value finder ID'et på den bruger, der er valgt i bruger-dropdown menuen.
            //genreId er ID'et på den genre, brugeren stemmer på. Så serveren får at vide, både HVEM der stemmer, og HVAD der stemmes på.
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error);
    }

    console.log("Serverens svar:", response.status, result);
    // Hvis serveren melder en fejl, oprettes en fejlbesked, som kan håndteres af den funktion,
    // der har kaldt sendVote.
    
    console.log(result);
    // Hvis stemmen bliver gemt korrekt, vises serverens svar i konsollen.
}


// ==========================================
// 11. Stem på den genre du har valgt
// ==========================================

// Funktionen bliver kørt, når brugeren trykker på stem-knappen.


voteButton.addEventListener("click", async () => {
    const selectedGenres = getSelectedGenres();

    if (selectedGenres.length === 0) {
        alert("Du skal vælge mindst 1 genre");
        return;
        // Først undersøger den, om brugeren har valgt mindst én genre.
        // Hvis ikke genrer er valgt, vises en besked, og funktionen stoppes.
    }

    try {
        for (const genre of selectedGenres) {
            await sendVote(genre.dataset.genreId);
            // Ellers gennemgår den alle de valgte genrer og sender en stemme for hver af dem
            // ved hjælp af sendVote-funktionen.
        }

        alert("Dine stemmer er blevet gemt!");
        // Når alle stemmer er sendt korrekt, vises en bekræftelse til brugeren.

        await loadGenreVoteCounts();
        // Derefter hentes de opdaterede stemmetal fra serveren,
        // så de nye stemmetal bliver vist på genreknapperne.

        selectedGenres.forEach(genre => {
            genre.setAttribute("aria-pressed", "false");
            // Til sidst fjernes markeringen fra de genrer, brugeren har stemt på.
        });

    } catch (error) {
        alert("Fejl: " + error.message);
        console.error(error);
        // Hvis der opstår en fejl undervejs, vises en fejlbesked, og fejlen skrives i konsollen.
    }
});


// ==========================================
// 12. Change the vibe/Nulstil
// ==========================================

// Funktionen bliver kørt, når brugeren trykker på change vibe-knappen.

changeVibeButton.addEventListener("click", async () => {
    const response = await fetch("/api/votes", {
        method: "DELETE"
        // Den sender en DELETE-request til serveren for at nulstille afstemningen.
    });

    const result = await response.json();
    // Først undersøger den, om serveren har gennemført nulstillingen korrekt.

    if (!response.ok) {
        alert(result.error);
        return;
        // Hvis der opstår en fejl, vises en fejlbesked, og funktionen stoppes.
    }

    // Fjern alle genre-markeringer
    const selectedGenres = getSelectedGenres();

    selectedGenres.forEach(genre => {
        genre.setAttribute("aria-pressed", "false");
        // Hvis nulstillingen lykkes, fjernes markeringen fra alle valgte genrer.
    });

    document.querySelectorAll(".antal-stemmer").forEach(stemmer => {
        stemmer.textContent = "0 stemmer";
        // Derefter sættes alle viste stemmetal tilbage til 0.
    });

    alert("Afstemningen er nulstillet!");
    // Til sidst vises en besked til brugeren om, at afstemningen er blevet nulstillet.
});