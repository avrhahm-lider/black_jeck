import { response } from "express"
import playerDAL from "../DAL/player.DAL.js"
import { createError } from "../errors/errors.js"
import services from "../services/services.js"
import roundDAL from "../DAL/round.DAL.js"
async function game(req, res) {
    try {
        const respons = await playerDAL.createPlayer(1000)
        res.status(201).json({playerId: respons.id, chips: respons.chips})
    } catch (err) {
        console.log(err);
        res.status(err.status || 500).send(err)
    }
}

async function creatround(req, res) {
    try {
        const id = await req.header('x-player-id')
        console.log("in");
        
        const respons = await services.round(id, req.body)
        console.log('avi');
        
        res.status(201).json(respons)
    } catch (err) {
        console.log(err);
        res.status(err.status || 500).json(err)
    }
}

async function hit(req, res) {
    try {
        const id = await req.header('x-player-id')
        const response = await services.hit(id)
        console.log(response);
        
        res.status(200).json(response)
        
    } catch (err) {
        console.log(err);
        
        res.status(err.status || 500).send(err)
    }
}

async function stand(req, res) {
    try {
        const id = await req.header('x-player-id')
        const response = await services.stand(id)
        console.log(response);
        
        res.status(200).json(response)
    } catch (err) {
        console.log(err);
        
        res.status(err.status || 500).send(err)
    }
}

async function myRound(req, res) {
    try {
        const id = await req.header('x-player-id')
        const response = await roundDAL.isInProgress(id)
        
        if (response){
            response.dealerUpCard = response.dealerCards[0]
            return res.status(200).json(response)}
        res.status(200).json({round: null})   
    } catch (err) {
        console.log(err);
        
        res.status(err.status || 500).json(err)
    }
}



export default {game, creatround, hit, stand, myRound}