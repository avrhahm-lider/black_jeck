const API = 'http://127.0.0.1:3000/'

async function parseResponse(res) {
    let body = null
    try {
        body = await res.json()
    } catch (_error) {
        body = null
    }
    if (!res.ok) {
        const error = new Error(body?.message || `Request failed (${res.status})`)
        error.status = res.status
        error.body = body
        throw error
    }
    return body
}

async function startGame() {
    const res = await fetch(API + 'start-game', { method: 'POST' })
    return parseResponse(res)
}

async function startRound(playerId, bet) {
    const res = await fetch(API + 'start-round', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-player-id': playerId
        },
        body: JSON.stringify({ bet })
    })
    return parseResponse(res)
}

async function hit(playerId) {
    const res = await fetch(API + 'hit', {
        method: 'POST',
        headers: { 'x-player-id': playerId }
    })
    return parseResponse(res)
}

async function stand(playerId) {
    const res = await fetch(API + 'stand', {
        method: 'POST',
        headers: { 'x-player-id': playerId }
    })
    return parseResponse(res)
}

async function myRound(playerId) {
    const res = await fetch(API + 'my-round', {
        method: 'GET',
        headers: { 'x-player-id': playerId }
    })
    return parseResponse(res)
}

export default { startGame, startRound, hit, stand, myRound }
