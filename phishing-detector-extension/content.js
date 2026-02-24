const scannedLinks = new WeakSet();

const observer = new MutationObserver(scan);

function startObserver() {
    const body = document.querySelector("body");
    if (body) observer.observe(body, { childList: true, subtree: true });
    else setTimeout(startObserver, 500);
}

startObserver();

function scan() {
    const emailContainer = document.querySelector("div[role='main']"); // Gmail email body
    if (!emailContainer) return;

    const links = emailContainer.querySelectorAll("a[href]");

    const newLinks = [];
    links.forEach(link => {
        if (!scannedLinks.has(link)) {
            scannedLinks.add(link);
            newLinks.push(link.href);
        }
    });

    if (!newLinks.length) return;

    const senderElem = document.querySelector("h3 span[email]"); // Gmail sender email
    const senderEmail = senderElem ? senderElem.getAttribute("email") : null;

    chrome.runtime.sendMessage({
        type: "CHECK_URL",
        data: {
            sender: senderEmail,
            links: newLinks
        }
    }, response => {
        if (!response) return;

        links.forEach(link => {
            const info = response.links.find(l => l.url === link.href);
            if (info && info.risk_score > 50) {
                link.style.border = "2px solid red";
                link.title = `
⚠️ Phishing Risk: ${info.risk_score}%
IP: ${info.ip}
Country: ${info.country}
Hosting: ${info.hosting}
Domain Age: ${info.domain_age} days
                `;
            }
        });
    });
}