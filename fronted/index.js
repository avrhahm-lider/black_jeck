import { cards } from "../server/db/cards.js"
import { getSum } from "../utils/utils.js"
import API from "./API.js"

const PLAYER_ID_KEY = 'x-player-id'
const HIDDEN_CARD = { rank: '0', suit: 'back' }

const topSection = document.getElementById('top-section')
const bottomSection = document.getElementById('bottom-section')
const input = document.getElementById('input')
const betBox = document.getElementById('bet-box')
const betButton = betBox.querySelector('button')
const playerTotalEl = document.getElementById('you')
const dealerTotalEl = document.getElementById('dealer')
const hitButton = document.getElementById('hit')
const standButton = document.getElementById('stand')

const statusEl = document.createElement('p')
statusEl.id = 'status-message'
document.body.appendChild(statusEl)

const resultOverlay = document.createElement('div')
resultOverlay.id = 'result-overlay'
resultOverlay.classList.add('hidden')

const resultCard = document.createElement('div')
resultCard.id = 'result-card'

const resultMessage = document.createElement('p')
resultMessage.id = 'result-message'

const newGameButton = document.createElement('button')
newGameButton.id = 'new-game-button'
newGameButton.type = 'button'
newGameButton.textContent = 'New Game'

resultCard.append(resultMessage, newGameButton)
resultOverlay.appendChild(resultCard)
document.body.appendChild(resultOverlay)

newGameButton.addEventListener('click', () => {
    resultOverlay.classList.add('hidden')
    showBetForm()
})


const state = { playerId: null, chips: 0 }

function setStatus(text) {
    statusEl.textContent = text || ''
}

function getCardImage(card) {
    return cards.find(c => c.rank === card.rank && c.suit === card.suit)
}

function renderCards(container, cardList) {
    container.innerHTML = ''
    for (const card of cardList) {
        const image = getCardImage(card)

        const img = document.createElement('img')
        img.src = image.src
        img.alt = `${card.rank} of ${card.suit}`
        img.classList.add('img-card')
        container.appendChild(img)
    }
}

function describeStatus(status) {
    return {
        player_win: 'You win!',
        dealer_win: 'Dealer wins.',
        dealer_bust: 'Dealer busts, you win!',
        player_bust: 'You bust, dealer wins.',
        push: "Push, it's a tie."
    }[status] || ''
}

function showBetForm() {
    betBox.classList.remove('hidden')
    hitButton.classList.add('hidden')
    standButton.classList.add('hidden')
    input.value = ''
    renderCards(topSection, [])
    renderCards(bottomSection, [])
    playerTotalEl.textContent = '0'
    dealerTotalEl.textContent = '0'
}

function showRoundInProgress({ playerCards, dealerUpCard, bet }) {
    betBox.classList.add('hidden')
    hitButton.classList.remove('hidden')
    standButton.classList.remove('hidden')
    if (bet !== undefined) input.value = bet
    renderCards(bottomSection, playerCards)
    renderCards(topSection, [dealerUpCard, HIDDEN_CARD])
    playerTotalEl.textContent = getSum(playerCards)
    dealerTotalEl.textContent = getSum([dealerUpCard])
    setStatus('')
}

function endRound({ status, chips }) {
    state.chips = chips
    hitButton.classList.add('hidden')
    standButton.classList.add('hidden')
    resultMessage.textContent = describeStatus(status)
    resultOverlay.classList.remove('hidden')
}

async function ensurePlayer() {
    let playerId = localStorage.getItem(PLAYER_ID_KEY)
    if (!playerId) {
        const created = await API.startGame()
        playerId = created.playerId
        localStorage.setItem(PLAYER_ID_KEY, playerId)
        state.chips = created.chips
    }
    state.playerId = playerId
}

async function restoreState() {
    const data = await API.myRound(state.playerId)
    if (!data || data.round === null) {
        showBetForm()
        return
    }
    showRoundInProgress(data)
}

async function placeBet() {
    const bet = Number(input.value)
    if (!Number.isFinite(bet) || bet <= 0) {
        setStatus('Enter a valid bet greater than 0.')
        return
    }
    try {
        const data = await API.startRound(state.playerId, bet)
        state.chips = data.chips
        showRoundInProgress({ ...data, bet })
    } catch (error) {
        setStatus(error.message || 'Could not start the round.')
    }
}

async function onHit() {
    try {
        const data = await API.hit(state.playerId)
        renderCards(bottomSection, data.playerCards)
        playerTotalEl.textContent = data.playerTotal
        if (data.status !== 'in_progress') {
            endRound(data)
        } else {
            state.chips = data.chips
        }
    } catch (error) {
        setStatus(error.message || 'Hit failed.')
    }
}

async function onStand() {
    try {
        const data = await API.stand(state.playerId)
        renderCards(bottomSection, data.playerCards)
        renderCards(topSection, data.dealerCards)
        playerTotalEl.textContent = data.playerTotal
        dealerTotalEl.textContent = data.dealerTotal
        endRound(data)
    } catch (error) {
        setStatus(error.message || 'Stand failed.')
    }
}

betButton.addEventListener('click', placeBet)
hitButton.addEventListener('click', onHit)
standButton.addEventListener('click', onStand)
if (!betButton.textContent.trim()) betButton.textContent = 'Place bet'

async function init() {
    try {
        await ensurePlayer()
        await restoreState()
    } catch (error) {
        setStatus(error.message || 'Could not load the game.')
    }
}

init()
