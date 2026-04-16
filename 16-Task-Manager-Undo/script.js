const actions = [
    "Added task: Buy groceries",
    "Edited task: Submit assignment"
];
const redoStack = [];

const actionInput = document.getElementById("actionInput");
const addButton = document.getElementById("addButton");
const undoButton = document.getElementById("undoButton");
const redoButton = document.getElementById("redoButton");
const actionList = document.getElementById("actionList");
const redoList = document.getElementById("redoList");
const actionCount = document.getElementById("actionCount");
const redoCount = document.getElementById("redoCount");
const statusText = document.getElementById("statusText");

function renderStacks() {
    actionList.innerHTML = [...actions]
        .reverse()
        .map((action) => `<li>${action}</li>`)
        .join("");

    redoList.innerHTML = [...redoStack]
        .reverse()
        .map((action) => `<li>${action}</li>`)
        .join("");

    actionCount.textContent = `${actions.length} items`;
    redoCount.textContent = `${redoStack.length} items`;
}

addButton.addEventListener("click", () => {
    const value = actionInput.value.trim();
    if (!value) {
        return;
    }

    actions.push(value);
    redoStack.length = 0;
    statusText.textContent = `Added: ${value}`;
    actionInput.value = "";
    renderStacks();
});

undoButton.addEventListener("click", () => {
    if (!actions.length) {
        statusText.textContent = "Nothing to undo";
        return;
    }

    const latest = actions.pop();
    redoStack.push(latest);
    statusText.textContent = `Undid: ${latest}`;
    renderStacks();
});

redoButton.addEventListener("click", () => {
    if (!redoStack.length) {
        statusText.textContent = "Nothing to redo";
        return;
    }

    const restored = redoStack.pop();
    actions.push(restored);
    statusText.textContent = `Redid: ${restored}`;
    renderStacks();
});

renderStacks();
