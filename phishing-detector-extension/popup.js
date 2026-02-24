// popup.js
document.getElementById("checkBtn").addEventListener("click", () => {
  const url = document.getElementById("urlInput").value;
  const result = document.getElementById("result");

  chrome.runtime.sendMessage({
      type: "CHECK_URL",
      data: { links: [url], sender: null }
  }, response => {
      if (!response || !response.links.length) {
          result.textContent = "❌ Error scanning link";
          result.style.color = "red";
          return;
      }
      const info = response.links[0];
      result.innerHTML = `
<b>Risk:</b> ${info.risk_score}%<br/>
<b>IP:</b> ${info.ip}<br/>
<b>Country:</b> ${info.country}<br/>
<b>Hosting:</b> ${info.hosting}<br/>
<b>Domain Age:</b> ${info.domain_age} days
      `;
  });
});