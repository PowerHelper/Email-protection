// background.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "CHECK_URL") {
      fetch("http://localhost:5000/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(msg.data)
      })
      .then(res => res.json())
      .then(data => sendResponse(data))
      .catch(() => sendResponse(null));

      return true; // async
  }
});