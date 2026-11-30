// Hent genreknapperne, coverbilledet og teksten ved siden af.
const genreButtons = document.querySelectorAll(".genre-button");
const genreCover = document.getElementById("genre-cover");
const genreCoverLabel = document.getElementById("genre-cover-label");

//Variabler til tekst under covebilledet, det som afspilles lige nu.
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");

// Kør showGenre, når brugeren klikker på en genreknap.
for (const button of genreButtons) {
    button.addEventListener("click", showGenre);
}

function showGenre(event) {
    // currentTarget er den knap, der lytter efter klikket.
    const button = event.currentTarget;
    const genre = button.querySelector(".genre-title").textContent;
     const genreIds = {
    "Jazz": 2,
    "Elektronisk": 15,
    "Hip-hop": 17,
    "Indie": 23,        //23 er faktisk ikke Indie, vi har den slet ikke i vores CSV.
    "Pop": 9,
    "Soul": 14,
    "Rock": 1,
    "Klassisk": 24
};

    if (genre === "Udforsk") { 
        getNextTrackUdforsk();     // Hvis genren du vælger er "Udforsk" så vælg en random sang fra databasen.
    } else {
        const genreId = genreIds[genre];

        if (genreId) {              // Hvis der vælges en specifik genre, så vælges der en sang fra den genre.
            getNextTrack(genreId);
        }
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
