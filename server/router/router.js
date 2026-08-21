import { Router } from "express";
import controlers from '../controlers/controlers.js'

const router = Router()

router.post("/start-game",controlers.game)
router.post("/start-round", controlers.creatround)
router.post("/hit", controlers.hit)
router.post("/stand", controlers.stand)
router.get("/my-round", controlers.myRound)

export default router
