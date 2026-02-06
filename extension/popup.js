async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs && tabs.length ? tabs[0] : null;
}

function isBlockedUrl(url) {
  if (!url) return true;
  if (url.startsWith("chrome://")) return true;
  if (url.startsWith("chrome-extension://")) return true;
  if (url.startsWith("edge://")) return true;
  if (url.startsWith("brave://")) return true;
  if (url.startsWith("about:")) return true;
  if (url.startsWith("https://chromewebstore.google.com")) return true;
  return false;
}

async function readPageText(tabId) {
  const results = await chrome.scripting.executeScript({
    target: { tabId, allFrames: false },
    func: () => {
      const t = document.body && document.body.innerText ? document.body.innerText : "";
      return t;
    }
  });

  const text = results && results[0] ? results[0].result : "";
  return (text || "").slice(0, 12000);
}

document.getElementById("analyze").addEventListener("click", async () => {
  const resultEl = document.getElementById("result");
  resultEl.innerText = "Analyserar...";

  const tab = await getActiveTab();

  if (!tab || !tab.id || !tab.url) {
    resultEl.innerText = "Ingen aktiv sida.";
    return;
  }

  if (isBlockedUrl(tab.url)) {
    resultEl.innerText = "Denna sida kan inte analyseras av webbläsaren.";
    return;
  }

  let pageText = "";
  try {
    pageText = await readPageText(tab.id);
  } catch (e) {
    resultEl.innerText = "Kunde inte läsa sidan. Ladda om sidan och testa igen.";
    return;
  }

  if (!pageText) {
    resultEl.innerText = "Ingen text hittades på sidan.";
    return;
  }

  try {
    const r = await fetch("http://localhost:3000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: pageText })
    });

    const data = await r.json();
    if (data.analysis) {
  resultEl.innerText = data.analysis;
} else if (data.error) {
  resultEl.innerText = "Server error: " + data.error;
} else {
  resultEl.innerText = "Okänt svar: " + JSON.stringify(data);
}

  } catch (e) {
    if (data.analysis) {
  resultEl.innerText = data.analysis;
} else if (data.error) {
  resultEl.innerText = "Server error: " + data.error;
} else {
  resultEl.innerText = "Server svarade men utan analysis. Raw: " + JSON.stringify(data).slice(0, 300);
}

  }
});
