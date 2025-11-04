import cron from 'node-cron'
import express from 'express'
import dotenv from 'dotenv'
import twilio from 'twilio'
import { FPL } from './fpl.js'

dotenv.config()

const PORT = 3000
const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN

if (!accountSid || !authToken) {
  console.error("Missing Twilio credentials. Check your .env file.")
  process.exit(1)
}

const client = twilio(accountSid, authToken)
const app = express()

app.get('/send-fpl-summary', async (req, res) => {
  try {
    console.log("➡️ Fetching FPL summary...")
    const summary = await FPL()
    console.log("Summary result:", summary)

    if (!summary) return res.status(500).send("No summary generated!")

    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: process.env.MY_NUMBER,
      body: summary
    })

    console.log("Message sent to WhatsApp")
    res.send("FPL summary sent successfully ")
  } catch (err) {
    console.error(" Error sending summary:", err)
    res.status(500).send("Error sending summary")
  }
})


cron.schedule('0 9 * * 2', async () => {
  try {
    console.log("⏰ Running weekly FPL summary...")
    const summary = await FPL()
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: process.env.MY_NUMBER,
      body: summary
    })
    console.log('Summary sent automatically!')
  } catch (err) {
    console.error(" Failed to send summary:", err)
  }
})

app.listen(PORT, () => console.log(` Server running on port ${PORT}`))
