export function getSum(cards) {
    const allSum = getNumOfcardsAndA(cards)
    for (let i=0; i<allSum[1].length; i++){
        if (allSum[0] < 21) return allSum[0]
        allSum[0] -= 10
    }
    return allSum[0]
}

function getNumOfcardsAndA(cards) {
    let numA = 0
    let sumCards = 0
    for(let card of cards){
        if (card.rank === "A")
            numA++
        else if (!isNaN(card.rank))
            sumCards += Number(card.rank)
        else sumCards +=10
    }
    sumCards += numA * 11
    return [sumCards, numA]
}