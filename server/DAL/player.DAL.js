import { ObjectId } from 'mongodb'
import db from '../db/mongodb.js'

const colName = 'players'
async function createPlayer(chips) {
    const content = {chips: chips, createdAt: new Date().toLocaleString()}
   const res = await db.collection(colName).insertOne(content)
   return {id: res.insertedId, ...content}
}

async function getPleyerChips(id){
    const users = await db.collection(colName)    
    const chipss = await users.findOne({_id: new ObjectId(id)},{projection: {_id:0, chips:1}})
    return chipss.chips
    
}

async function updatPlayerChips(id, bet) {
    return db.collection(colName).updateOne({_id: new ObjectId(id)}, {$inc: {chips: bet}})
}

export default {createPlayer, getPleyerChips, updatPlayerChips}