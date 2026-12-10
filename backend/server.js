import express from 'express';
import { pool } from '../db/connect.js';

const db = pool();

const port = 3009;
const server = express();

server.use(express.json());
server.use(express.static('frontend'));
server.use('/images', express.static('images'));
server.use(onEachRequest);
server.listen(port, onServerReady);


// ==========================================
// 1. Serverens API-ruter
// ==========================================

// Her oprettes serverens forskellige API-ruter.
// Hver rute er knyttet til en funktion, som bestemmer,
// hvad serveren skal gøre, når den modtager en bestemt forespørgsel.

// GET bruges til at hente data.
// POST bruges til at sende og gemme data.
// DELETE bruges til at slette data.

server.get('/api/genres', onGetGenres);
server.get('/api/nexttrack/:genre_id', onGetNextTrack);
server.get('/api/udforsk', onGetNextTrackUdforsk);
server.get('/api/users', onGetUsers);
server.get('/api/votes/:user_id', onGetVotes)
server.post('/api/votes', onPostVote)
server.delete('/api/votes', onDeleteVotes);
server.get('/api/genre-votes', onGetGenreVotes);


// ==========================================
// 2. Hent brugere fra databasen
// ==========================================

// Funktionen henter alle aktive brugere fra databasen.

async function onGetUsers(request, response) {
    try {
        const result = await db.query(`
            SELECT *
            FROM users
            where active = true
            ORDER BY user_id
        `);
        // Den bruger en SQL-forespørgsel til at finde brugerne i users-tabellen, hvor active er true.
        // Brugerne sorteres efter deres user_id.
        console.log("Users fundet:", result.rows);

        response.json(result.rows);
        // Resultatet vises i konsollen og sendes tilbage til frontend som JSON.

    } catch (error) {
        console.error(error);

        response.status(500).json({
            error: error.message
        });
        // Hvis der opstår en fejl under hentningen, vises fejlen i konsollen, og serveren sender en fejlbesked med statuskode 500 tilbage.

    }
}


// ==========================================
// 3. Hent et musiknummer ud fra en genre
// ==========================================

// Funktionen modtager et genre_id fra URL'en.
// Den bruger genre_id til at finde et musiknummer i databasen, som tilhører den valgte genre.
// SQL-forespørgslen forbinder tracks, albums og artists, så den også kan hente albummets titel og kunstnerens navn.

    async function onGetNextTrack(request, response) {
        const genre_id = request.params.genre_id;
        const result = await db.query(`
            select 
                t.track_id,
                t.title as track,
                ar.stage_name as artist,
                a.title as album
            from tracks t
            join albums a
                on t.album_id = a.album_id
            join artists ar
                on a.artist_id = ar.artist_id
            where t.genre_id = $1
            order by random()
            limit 1`,
        [genre_id])
        // ORDER BY random() sørger for, at der vælges et tilfældigt musiknummer.
        // LIMIT 1 sørger for, at der kun bliver hentet ét musiknummer.

        response.json(result.rows[0]);
        // Til sidst sendes musiknummerets oplysninger tilbage til frontend som JSON.
    }


// ==========================================
// 4. Hent et tilfældigt musiknummer med udforsk
// ==========================================

// Funktionen henter et tilfældigt musiknummer fra databasen uden at kræve, at brugeren har valgt en bestemt genre.
// SQL-forespørgslen forbinder tracks, albums, artists og genres, så den kan hente oplysninger om nummeret, kunstneren, albummet og genren.


        async function onGetNextTrackUdforsk(request, response) {
        const result = await db.query(`
            select 
                t.track_id,
                t.title as track,
                ar.stage_name as artist,
                a.title as album,
                g.name as genre
            from tracks t
            join albums a
                on t.album_id = a.album_id
            join artists ar
                on a.artist_id = ar.artist_id
            join genres g
                on t.genre_id = g.genre_id
            order by random()
            limit 1`)
            // ORDER BY random() sørger for, at musiknummeret vælges tilfældigt.
            // LIMIT 1 betyder, at der kun hentes ét musiknummer.

        response.json(result.rows[0]);
        // Til sidst sendes oplysningerne om musiknummeret tilbage til frontend som JSON.
    }


// ==========================================
// 5. Hent antal stemmer fra en bruger
// ==========================================

// Funktionen modtager et user_id fra URL'en.

async function onGetVotes(request, response) {
    const user_id = request.params.user_id;

    const result = await db.query(`
        select COUNT(*)
        from votes
        where user_id = $1
    `, [user_id]);
    // Den bruger brugerens ID til at tælle, hvor mange stemmer brugeren har afgivet i votes-tabellen.
    // COUNT(*) tæller alle de stemmer, der tilhører den pågældende bruger.

    response.json(result.rows[0]);
    // Resultatet sendes tilbage til frontend som JSON.
}


// ==========================================
// 6. Gem en stemme i databasen
// ==========================================

// Funktionen modtager en stemme fra frontend.

async function onPostVote(request, response) {
    try {
    const user_id = request.body.user_id;
    const genre_id = request.body.genre_id;
    // Først henter den user_id og genre_id fra request.body.

    const voteCount = await db.query(`
        select count(*)
        from votes
        where user_id = $1
    `, [user_id]);
    // Derefter undersøger den, hvor mange stemmer brugeren allerede har afgivet.
    // COUNT(*) tæller brugerens eksisterende stemmer i databasen.

    const numberOfVotes = Number(voteCount.rows[0].count);
    // Resultatet omdannes til et tal med Number().

    if (numberOfVotes >= 3) {
        return response.status(400).json({
            error: 'Du har allerede afgivet 3 stemmer'
            // Hvis brugeren allerede har afgivet 3 eller flere stemmer, sendes en fejlbesked tilbage med statuskode 400, og funktionen stoppes.

        });
    }

    await db.query(`
        INSERT INTO votes (user_id, genre_id)
        VALUES ($1, $2)
    `, [user_id, genre_id]);
        // Hvis brugeren stadig må stemme, indsættes den nye stemme i votes-tabellen.

    response.json({
        message: 'Stemmen er gemt'
        // Til sidst sendes en besked tilbage til frontend om, at stemmen er gemt.
    });

    } catch (error) {
        console.error(error);

        response.status(500).json({
            error: 'Du skal vælge en profil'
            // Hvis der opstår en fejl undervejs, vises fejlen i konsollen, og serveren sender en fejlbesked med statuskode 500 tilbage.

        });
    }
}


// ==========================================
// 7. Nulstil alle stemmer i databasen
// ==========================================

// Funktionen sletter alle stemmer fra votes-tabellen.

async function onDeleteVotes(request, response) {
    try {
        await db.query(`
            DELETE FROM votes
            
        `);
        // Den bruger en DELETE-forespørgsel hvilket betyder, at alle stemmer bliver slettet og ikke kun én bestemt brugers stemmer.

        response.json({
            message: "Alle stemmer er blevet nulstillet"
            // Hvis sletningen lykkes, sendes en bekræftelse tilbage til frontend.
        });

    } catch (error) {
        console.error(error);

        response.status(500).json({
            error: "Kunne ikke nulstille stemmerne"
            // Hvis der opstår en fejl, vises den i konsollen, og serveren sender en fejlbesked med statuskode 500 tilbage.
        });
    }
}


// ==========================================
// 8. Hent antal stemmer for hver genre
// ==========================================

// Funktionen henter det samlede antal stemmer for hver genre fra databasen.
// COUNT(*) tæller, hvor mange stemmer hver genre har fået.
// GROUP BY genre_id sørger for, at stemmerne bliver samlet efter genre.
// Resultatet indeholder genre_id og det tilhørende antal stemmer.
// Til sidst sendes resultatet tilbage til frontend som JSON,
// så stemmetallene kan vises på de forskellige genreknapper.

async function onGetGenreVotes(request, response) {
    const result = await db.query(`
        SELECT genre_id, COUNT(*) AS vote_count
        FROM votes
        GROUP BY genre_id
    `);

    response.json(result.rows);
}


// ==========================================
// 9. Hent alle genrer fra databasen
// ==========================================

// Funktionen henter genre-ID og genrenavn fra genres-tabellen.
// SQL-forespørgslen sorterer genrerne efter deres genre_id.
// Resultatet sendes tilbage til frontend som JSON, hvor det bruges til at oprette genreknapperne på hjemmesiden.

async function onGetGenres(request, response) {
    const result = await db.query(`SELECT genre_id, name FROM genres ORDER BY genre_id`);
    response.json(result.rows);
}


// ==========================================
// 10. Registrer forespørgsler til serveren
// ==========================================

// Funktionen bliver kørt, hver gang serveren modtager en forespørgsel.
// Den skriver dato og tidspunkt, HTTP-metoden og URL'en i konsollen.
// Det gør det muligt at følge med i, hvilke forespørgsler serveren modtager.
// next() sørger for, at forespørgslen sendes videre til den næste funktion,
// så serveren kan fortsætte med at behandle den.

function onEachRequest(request, response, next) {
    console.log(new Date(), request.method, request.url);
    next();
}


function onServerReady() {
    console.log('Webserver running on port', port);
}


// ==========================================
// 12. Simuleret udforsk mod betaling
// ==========================================

/*
async function OnGetUdforsk(request, response) {
    const result  = await db.query(`
        select 
                t.track_id,
                t.title as track,
                ar.stage_name as artist,
                a.title as album,
                g.name as genre,
                t.payment as payment
            from tracks_payment t
            join albums a
                on t.album_id = a.album_id
            join artists ar
                on a.artist_id = ar.artist_id
            order by payment desc()
            limit 1`)
}
*/