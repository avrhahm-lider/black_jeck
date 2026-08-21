import {MongoClient} from 'mongodb'
import dotnv from 'dotenv/config'
import dns from 'dns'
dns.setServers(['1.1.1.1', '8.8.8.8'])


const client = new MongoClient(process.env.MONGO_URI)

try {
    await client.connect()
    console.log('mongo conected');
} catch (error) {
    process.exit()
}

const db = client.db('blac-jek')

export default db