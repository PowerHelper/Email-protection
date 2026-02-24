// backend/server.js
const express = require("express");
const fetch = require("node-fetch");
const whois = require("whois-json"); // npm install whois-json
const dns = require("dns").promises;
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Simple phishing scoring function
function scoreLink(url) {
    let score = 0;
    if (url.includes("@")) score += 30;
    if (url.match(/[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/)) score += 30;
    if (url.includes("secure-login")) score += 40;
    return Math.min(score, 100);
}

// API endpoint
app.post("/scan", async (req, res) => {
    const { links = [], sender } = req.body;
    const result = {
        risk_score: 0,
        links: [],
        sender_ip: null,
        sender_country: null
    };

    let totalScore = 0;

    for (const url of links) {
        try {
            // Get hostname
            const hostname = new URL(url).hostname;

            // Get IP
            let ip = null;
            try {
                const ips = await dns.lookup(hostname);
                ip = ips.address;
            } catch {}

            // Whois info
            let whoisInfo = {};
            try {
                whoisInfo = await whois(hostname);
            } catch {}

            const domainAgeDays = whoisInfo.creationDate ? Math.floor((Date.now() - new Date(whoisInfo.creationDate)) / (1000*60*60*24)) : null;

            // Phishing score
            const linkScore = scoreLink(url);
            totalScore += linkScore;

            result.links.push({
                url,
                risk_score: linkScore,
                ip,
                country: whoisInfo.country || "Unknown",
                hosting: whoisInfo.org || "Unknown",
                domain_age: domainAgeDays
            });
        } catch (e) {
            console.error("Error scanning link:", url, e);
        }
    }

    // Overall risk score
    result.risk_score = links.length ? Math.floor(totalScore / links.length) : 0;

    res.json(result);
});

app.listen(5000, () => console.log("Backend running on http://localhost:5000"));