import { ObjectId } from 'mongodb'
import db from '../db/mongodb.js'

const colName = 'rounds'
async function createRound(round) {
    round.status = 'in_progress'
    round.createdAt = new Date().toLocaleString()
   const res = await db.collection(colName).insertOne(round)
   round.dealerCards = round.dealerCards[0]
   return {roundId: res.insertedId,playerCards: round.playerCards, dealerUpCard: round.dealerCards}
}

async function getroundById(id){
    return db.collection(colName).findOne({_id: new ObjectId(id)})
}


async function updatPlayerCard(id, card) {
    return db.collection(colName).updateOne({_id: new ObjectId(id)}, {$push: {playerCards: card}})
}

async function updatDealerCard(id, card) {
    return db.collection(colName).updateOne({_id: new ObjectId(id)}, {$push: {dealerCards: card}})
}

async function updatstatus(id, status) {
    return db.collection(colName).updateOne({_id: new ObjectId(id)}, {$set: {status: status}})
}



async function getPlayerCard(id) {
    const users = await db.collection(colName)
    const cards = await users.findOne({_id: new ObjectId(id)},{projection: {_id:0, playerCards:1}})
    return cards.playerCards
    
}

async function getDealerCard(id) {
    const users = await db.collection(colName)
    const cards =  await users.findOne({_id: new ObjectId(id)},{projection: {_id:0, dealerCards:1}})
    console.log(cards);
    
    return cards.dealerCards
}

async function getstatus(id) {
    
    const users = db.collection(colName)
    const statu = await users.findOne({_id: new ObjectId(id)},{projection: {_id:0, status:1}})
    return statu.status
}

async function isInProgress(id){
    return db.collection(colName).findOne({playerId: new ObjectId(id), status: "in_progress"})
}
export default {createRound, getroundById, updatPlayerCard, updatDealerCard, updatstatus, isInProgress, getPlayerCard, getDealerCard, getstatus}