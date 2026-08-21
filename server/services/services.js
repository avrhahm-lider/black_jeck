import { createError } from "../errors/errors.js";
import roundDAL from "../DAL/round.DAL.js";
import playerDAL from "../DAL/player.DAL.js";
import { cards } from "../db/cards.js";
import { check } from "zod";
import { pl } from "zod/v4/locales";
import { ObjectId } from "mongodb";

async function round(id, body) {
  const { bet } = body;
  const isInProgress = await roundDAL.isInProgress(id);  
  if (isInProgress) throw createError(409, "In Progress");  
  const chips = betVlidaition(id, bet)
  const randomCard = cards[Math.floor(Math.random() * cards.length)];
  const playerCards = gettwocards();
  const dealerCards = gettwocards();
  return roundDAL.createRound({ playerId: new ObjectId(id), bet: -bet, playerCards, dealerCards });
}

async function betVlidaition(id, bet) {
   const chips = await playerDAL.getPleyerChips(id)
   if (chips - bet < 0) throw createError(400, 'There are not enough chips.')
      playerDAL.updatPlayerChips(id, -bet);
    return chips-bet
}
function gettwocards() {
  const list = [];
  for (let i = 0; i < 2; i++) {
    const randomCard = cards[Math.floor(Math.random() * cards.length)];
    list.push({ rank: randomCard.rank, suit: randomCard.suit });
  }
  return list;
}

async function hit(playerId) {
    
  const isInProgress = await roundDAL.isInProgress(playerId);

  if (!isInProgress) throw createError(404, "not found round for tis player ");
    const id = isInProgress._id
  const randomCard = cards[Math.floor(Math.random() * cards.length)];
  await roundDAL.updatPlayerCard(id, { rank: randomCard.rank, suit: randomCard.suit });
  const playercards = await roundDAL.getPlayerCard(id)
  const PlayerTotal = await playerTurn(id, playercards)
  return hitObj(id, playercards, PlayerTotal )
}

function CardValue(card, currentSum) {

    
  if (!isNaN(card.rank)) {return +card.rank;}
  else if (card.rank === "A") {
    if ((currentSum + 11) < 21) return 11;
    else return 1;
  } else return 10;
}

function suryCardsValue(cards) {
  const sum = cards.reduce((acc, val) => {

    return acc + CardValue(val, acc);
  }, 0);  
  return sum
}
async function playerTurn(id, cards) {
const sum = suryCardsValue(cards)
  if (sum <= 21) return sum;
    await roundDAL.updatstatus(id,"player_bust")
  return sum
}

async function hitObj(id,playerCards, PlayerTotal) {
    const status = await roundDAL.getstatus(id)
    const chips = await playerDAL.getPleyerChips(id)
    return {playerCards,PlayerTotal,status,chips}
    
}

async function stand(playerId) {
  const isInProgress = await roundDAL.isInProgress(playerId);
  if (!isInProgress) throw createError(404, "not found round for tis player ");
  const id = isInProgress._id
  const dealerTurn = await playDealerTurn(id)  
  const playerCards = await roundDAL.getPlayerCard(id)
  
  const playerSum = suryCardsValue(playerCards)
  await checkDealer(id, dealerTurn.sum,playerSum)
  return standObj(id, playerCards, dealerTurn.cards,playerSum,dealerTurn.sum)
}

async function playDealerTurn(id) {
    let sum = 0
    let dealercards
    while (sum < 17){
        dealercards = await roundDAL.getDealerCard(id)        
        sum = suryCardsValue(dealercards)
        if (sum < 17){
             const randomCard = cards[Math.floor(Math.random() * cards.length)];
             const a = await roundDAL.updatDealerCard(id, { rank: randomCard.rank, suit: randomCard.suit })
             
        }
    }
        return {sum, dealercards}    
}

async function checkDealer(id, dealerSum, playerSum) {
    if (dealerSum > 21) 
      return await roundDAL.updatstatus(id,'dealer_bust')
    if (dealerSum === playerSum)
        return await roundDAL.updatstatus(id,'push')
    if (dealerSum < playerSum)
        return await roundDAL.updatstatus(id,'player_win')
    return await roundDAL.updatstatus(id,'dealer_win')
    
} 

async function standObj(id,playerCards, dealerCards, playerTotal, dealerTotal) {
    const status = await await roundDAL.getstatus(id)
    const chips = await playerDAL.getPleyerChips(id)
    return{playerCards, dealerCards, playerTotal, dealerTotal, status, chips}
}
export default { round , hit, stand};
