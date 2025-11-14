const summarizeButton = document.createElement("button");
summarizeButton.innerText = "Summarize";
summarizeButton.id = "summarizeWidgetBtn";

// 🟩 Style it
Object.assign(summarizeButton.style, {
  position: "fixed",
  top: "20px",
  right: "20px",
  padding: "12px 20px",
  backgroundColor: "#007bff",
  color: "#fff",
  fontSize: "16px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
  zIndex: "99999",
  transition: "all 0.3s ease"
});

document.body.appendChild(summarizeButton);

// 🟦 Hover effects
summarizeButton.addEventListener("mouseenter", () => {
  summarizeButton.style.backgroundColor = "#0056b3";
  summarizeButton.style.transform = "scale(1.05)";
});
summarizeButton.addEventListener("mouseleave", () => {
  summarizeButton.style.backgroundColor = "#007bff";
  summarizeButton.style.transform = "scale(1)";
});

// 🧠 UPDATED CLICK EVENT — Always fetch abc.html from Django API
summarizeButton.addEventListener("click", async () => {
  try {
    // ⭐ Always load abc.html using your Django endpoint
    const resp = await fetch("/api/get-abc-content/");
    const data = await resp.json();

    const abcHtml = data.content;               // full HTML of abc.html
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = abcHtml;

    const textOnly = tempDiv.innerText.trim();  // extract readable text

    // ⭐ Send abc.html content to your summarizer
    const response = await fetch("http://127.0.0.1:8000/api/summarize/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": getCSRFToken()
      },
      body: JSON.stringify({ 
        html: abcHtml, 
        text: textOnly 
      })
    });

    const result = await response.json();
    showSummaryPopup(result.summary, result.audio);

  } catch (error) {
    console.error("❌ Error fetching abc.html or summarizing:", error);
    alert("❌ Failed to summarize.");
  }
});

// 🧩 Helper: Get Django CSRF token
function getCSRFToken() {
  const name = "csrftoken";
  const cookies = document.cookie.split(";");

  for (let cookie of cookies) {
    const trimmed = cookie.trim();
    if (trimmed.startsWith(name + "=")) {
      return decodeURIComponent(trimmed.substring(name.length + 1));
    }
  }
  return "";
}

function showSummaryPopup(summaryText, audioUrl) {
  const existing = document.getElementById("summaryPopup");
  if (existing) existing.remove();

  const popup = document.createElement("div");
  popup.id = "summaryPopup";

  Object.assign(popup.style, {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%) scale(0.9)",
    width: "70%",
    background: "linear-gradient(135deg, #1e3cba, #0a2a88)",
    color: "white",
    padding: "30px",
    borderRadius: "20px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    zIndex: "100000",
    opacity: "0",
    transition: "all 0.3s ease"
  });

  popup.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <h2 style="margin:0; font-size:24px;">✨ Quick Summary</h2>
      <button id="closeSummaryPopup" style="background:none; border:none; font-size:24px; color:white; cursor:pointer;">&times;</button>
    </div>

    <div style="margin-top:20px; font-size:17px; line-height:1.7;">
      ${summaryText}
    </div>

    <button id="playAudioBtn" style="
      margin-top:20px;
      padding: 10px 20px;
      font-size: 16px;
      background:#ffb300;
      color:black;
      border:none;
      border-radius:6px;
      cursor:pointer;
    ">🔊 Listen</button>

    <audio id="summaryAudio" src="${audioUrl}" preload="auto"></audio>
  `;

  document.body.appendChild(popup);

  setTimeout(() => {
    popup.style.opacity = "1";
    popup.style.transform = "translate(-50%, -50%) scale(1)";
  }, 10);

  document.getElementById("closeSummaryPopup").onclick = () => popup.remove();

  document.getElementById("playAudioBtn").onclick = () => {
    const audio = document.getElementById("summaryAudio");
    audio.pause();
    audio.currentTime = 0;

    audio.play().catch(err => {
      console.error("Audio playback failed:", err);
      alert("Unable to play audio.");
    });
  };
}
