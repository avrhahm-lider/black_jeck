import { createError } from "../errors/errors.js";
import roundDAL from "../DAL/round.DAL.js";
import playerDAL from "../DAL/player.DAL.js";
import { cards } from "../db/cards.js";
import { check } from "zod";
import { ObjectId } from "mongodb";
import {getSum} from '../../utils/utils.js'

async function round(id, body) {
  const { bet } = body;
  const isInProgress = await roundDAL.isInProgress(id);  
  if (isInProgress) throw createError(409, "In Progress");  
  const chips = await betVlidaition(id, bet)
  const randomCard = cards[Math.floor(Math.random() * cards.length)+1];
  const playerCards = gettwocards();
  const dealerCards = gettwocards();
  return roundDAL.createRound({ playerId: new ObjectId(id), bet: -bet, playerCards, dealerCards });
}

async function betVlidaition(id, bet) {
   const chips = await playerDAL.getPleyerChips(id)
   console.log("g", chips);
   if (chips - bet < 0) throw createError(400, 'There are not enough chips.')
    
    
    console.log("c",chips - bet);
    
      playerDAL.updatPlayerChips(id, -bet);
    return chips-bet
}
function gettwocards() {
  const list = [];
  for (let i = 0; i < 2; i++) {
    const randomCard = cards[Math.floor(Math.random() * cards.length)+1];
    list.push({ rank: randomCard.rank, suit: randomCard.suit });
  }
  return list;
}

async function hit(playerId) {
    
  const isInProgress = await roundDAL.isInProgress(playerId);

  if (!isInProgress) throw createError(404, "not found round for tis player ");
    const id = isInProgress._id
  const randomCard = cards[Math.floor(Math.random() * cards.length)+1];
  await roundDAL.updatPlayerCard(id, { rank: randomCard.rank, suit: randomCard.suit });
  const playercards = await roundDAL.getPlayerCard(id)
  const PlayerTotal = await playerTurn(id, playercards)
  return hitObj(id, playercards, PlayerTotal,playerId )
}

function suryCardsValue(cards) {
  return getSum(cards)
}
async function playerTurn(id, cards) {
const sum = suryCardsValue(cards)
  if (sum <= 21) return sum;
    await roundDAL.updatstatus(id,"player_bust")
  return sum
}

async function hitObj(id,playerCards, playerTotal, playerId) {
    const status = await roundDAL.getstatus(id)
    const chips = await playerDAL.getPleyerChips(playerId)
    return {playerCards,playerTotal,status,chips}
    
}

async function stand(playerId) {
  const isInProgress = await roundDAL.isInProgress(playerId);
  if (!isInProgress) throw createError(404, "not found round for tis player ");
  const id = isInProgress._id
  const dealerTurn = await playDealerTurn(id)  
  const playerCards = await roundDAL.getPlayerCard(id)
  
  const playerSum = suryCardsValue(playerCards)
  await checkDealer(id, dealerTurn.sum,playerSum, playerId, isInProgress.bet)
  return standObj(id, playerCards, dealerTurn.cards,playerSum,dealerTurn.sum, playerId)
}

async function playDealerTurn(id) {
    let sum = 0
    let dealercards
    while (sum < 17){
        dealercards = await roundDAL.getDealerCard(id)        
        sum = suryCardsValue(dealercards)
        if (sum < 17){
             const randomCard = cards[Math.floor(Math.random() * cards.length)+1];
             const a = await roundDAL.updatDealerCard(id, { rank: randomCard.rank, suit: randomCard.suit })
             
        }
    }
        return {sum, cards:dealercards}    
}

async function checkDealer(id, dealerSum, playerSum, playerId, sum) {
    if (dealerSum > 21){
      await playerDAL.updatPlayerChips(playerId, sum*2)
      return await roundDAL.updatstatus(id,'dealer_bust')
    }
    if (dealerSum === playerSum){
      await playerDAL.updatPlayerChips(playerId, sum)
        return await roundDAL.updatstatus(id,'push')
        }
    if (dealerSum < playerSum){
      await playerDAL.updatPlayerChips(playerId, sum*2)
        return await roundDAL.updatstatus(id,'player_win')
      }
    return await roundDAL.updatstatus(id,'dealer_win')
    
} 

async function standObj(id,playerCards, dealerCards, playerTotal, dealerTotal,playerId) {
    const status = await await roundDAL.getstatus(id)
    const chips = await playerDAL.getPleyerChips(playerId)
    return{playerCards, dealerCards, playerTotal, dealerTotal, status, chips}
}
export default { round , hit, stand};
