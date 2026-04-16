const historyStack = [
    "docs.google.com",
    "github.com",
    "openai.com"
];

const urlInput = document.getElementById("urlInput");
const visitButton = document.getElementById("visitButton");
const backButton = document.getElementById("backButton");
const currentPage = document.getElementById("currentPage");
const historyCount = document.getElementById("historyCount");
const historyList = document.getElementById("historyList");

function renderHistory() {
    currentPage.textContent = historyStack[historyStack.length - 1] || "No page open";
    historyCount.textContent = `${historyStack.length} pages`;

    historyList.innerHTML = [...historyStack]
        .reverse()
        .map((url, index) => `<li>${index === 0 ? "<strong>Current:</strong> " : ""}${url}</li>`)
        .join("");
}

visitButton.addEventListener("click", () => {
    const value = urlInput.value.trim();
    if (!value) {
        return;
    }

    historyStack.push(value);
    urlInput.value = "";
    renderHistory();
});

backButton.addEventListener("click", () => {
    if (historyStack.length > 1) {
        historyStack.pop();
        renderHistory();
    }
});

renderHistory();
