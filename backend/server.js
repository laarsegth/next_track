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


server.get('/api/genres', onGetGenres);
server.get('/api/nexttrack/:genre_id', onGetNextTrack);
server.get('/api/udforsk', onGetNextTrackUdforsk);
server.get('/api/users', onGetUsers);
server.get('/api/votes/:user_id', onGetVotes)
server.post('/api/votes', onPostVote)
server.delete('/api/votes', onDeleteVotes);
server.get('/api/genre-votes', onGetGenreVotes);

async function onGetUsers(request, response) {
    try {
        const result = await db.query(`
            SELECT *
            FROM users
            where active = true
            ORDER BY user_id
        `);

        console.log("Users fundet:", result.rows);

        response.json(result.rows);

    } catch (error) {
        console.error(error);

        response.status(500).json({
            error: error.message
        });
    }
}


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
        
        response.json(result.rows[0]);
    }
 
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
        
        response.json(result.rows[0]);
    }

async function onGetVotes(request, response) {
    const user_id = request.params.user_id;

    const result = await db.query(`
        select COUNT(*)
        from votes
        where user_id = $1
    `, [user_id]);

    response.json(result.rows[0]);
}


async function onPostVote(request, response) {
    try {
    const user_id = request.body.user_id;
    const genre_id = request.body.genre_id;

    const voteCount = await db.query(`
        select count(*)
        from votes
        where user_id = $1
    `, [user_id]);

    const numberOfVotes = Number(voteCount.rows[0].count);

    if (numberOfVotes >= 3) {
        return response.status(400).json({
            error: 'Du har allerede afgivet 3 stemmer'
        });
    }

    await db.query(`
        INSERT INTO votes (user_id, genre_id)
        VALUES ($1, $2)
    `, [user_id, genre_id]);

    response.json({
        message: 'Stemmen er gemt'
    });

    } catch (error) {
        console.error(error);

        response.status(500).json({
            error: 'Du skal vælge en profil'
        });
    }
}

async function onDeleteVotes(request, response) {
    try {
        await db.query(`
            DELETE FROM votes
        `);

        response.json({
            message: "Alle stemmer er blevet nulstillet"
        });

    } catch (error) {
        console.error(error);

        response.status(500).json({
            error: "Kunne ikke nulstille stemmerne"
        });
    }
}

async function onGetGenreVotes(request, response) {
    const result = await db.query(`
        SELECT genre_id, COUNT(*) AS vote_count
        FROM votes
        GROUP BY genre_id
    `);

    response.json(result.rows);
}

async function onGetGenres(request, response) {
    const result = await db.query(`SELECT genre_id, name FROM genres ORDER BY genre_id`);
    response.json(result.rows);
}

function onEachRequest(request, response, next) {
    console.log(new Date(), request.method, request.url);
    next();
}
function onServerReady() {
    console.log('Webserver running on port', port);
}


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