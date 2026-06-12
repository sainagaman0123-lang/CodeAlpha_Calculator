document.addEventListener("DOMContentLoaded", () => {
    const screenCurrent = document.getElementById("screenCurrent");
    const screenHistory = document.getElementById("screenHistory");
    const themeToggle = document.getElementById("themeToggle");
    const historyToggle = document.getElementById("historyToggle");
    const historyPanel = document.getElementById("historyPanel");
    const closeHistoryBtn = document.getElementById("closeHistoryBtn");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    const historyList = document.getElementById("historyList");

    let currentInput = "0";
    let expressionStr = "";
    let shouldResetScreen = false;
    let calculationsLog = [];

    // --- Light/Dark Toggle Mechanics ---
    themeToggle.addEventListener("click", () => {
        const activeTheme = document.documentElement.getAttribute("data-theme");
        document.documentElement.setAttribute("data-theme", activeTheme === "light" ? "dark" : "light");
    });

    // --- Overlay History Drawer Engine ---
    historyToggle.addEventListener("click", () => historyPanel.classList.add("open"));
    closeHistoryBtn.addEventListener("click", () => historyPanel.classList.remove("open"));
    clearHistoryBtn.addEventListener("click", () => {
        calculationsLog = [];
        renderHistory();
    });

    function saveHistory(expr, result) {
        calculationsLog.unshift({ expr, result });
        renderHistory();
    }

    function renderHistory() {
        if (calculationsLog.length === 0) {
            historyList.innerHTML = `<div class="empty-history">No calculations yet</div>`;
            return;
        }
        historyList.innerHTML = calculationsLog.map(item => `
            <div class="history-item">
                <div class="hist-expr">${item.expr}</div>
                <div class="hist-res">${item.result}</div>
            </div>
        `).join('');
    }

    // --- Numerical Core Handlers ---
    function handleNumber(num) {
        if (currentInput === "0" || shouldResetScreen) {
            currentInput = num === "." ? "0." : num;
            shouldResetScreen = false;
        } else {
            if (num === "." && currentInput.includes(".")) return;
            currentInput += num;
        }
        updateDisplay();
    }

    // --- Basic Operational Standard Functions ---
    function handleOperator(opCode) {
        let symbol = opCode;
        if (opCode === "add") symbol = "+";
        else if (opCode === "subtract") symbol = "-";
        else if (opCode === "multiply") symbol = "*";
        else if (opCode === "divide") symbol = "/";

        if (shouldResetScreen) {
            expressionStr = currentInput + " " + symbol + " ";
            shouldResetScreen = false;
        } else {
            expressionStr += currentInput + " " + symbol + " ";
        }
        currentInput = "0";
        updateDisplay();
    }

    // --- Advanced Scientific Mathematical Functions ---
    function handleScientific(func) {
        const val = parseFloat(currentInput);
        if (isNaN(val)) return;

        let result = 0;
        let displayLabel = `${func}(${currentInput})`;

        switch (func) {
            case "sin": result = Math.sin(val * Math.PI / 180); break; // Degree format base
            case "cos": result = Math.cos(val * Math.PI / 180); break;
            case "tan": result = Math.tan(val * Math.PI / 180); break;
            case "sqrt": result = Math.sqrt(val); break;
            case "pow": result = Math.pow(val, 2); displayLabel = `sqr(${currentInput})`; break;
        }

        if (isNaN(result) || !isFinite(result)) {
            currentInput = "Error";
        } else {
            currentInput = (Math.round(result * 100000000) / 100000000).toString();
            saveHistory(displayLabel, currentInput);
        }
        shouldResetScreen = true;
        updateDisplay();
    }

    // --- Standard Actions Processor ---
    function handleAction(action) {
        switch (action) {
            case "clear":
                currentInput = "0";
                expressionStr = "";
                shouldResetScreen = false;
                break;
            case "delete":
                if (shouldResetScreen) {
                    expressionStr = "";
                } else {
                    currentInput = currentInput.slice(0, -1);
                    if (currentInput === "" || currentInput === "-") currentInput = "0";
                }
                break;
            case "percent":
                currentInput = (parseFloat(currentInput) / 100).toString();
                break;
            case "calculate":
                executeCalculation();
                break;
        }
        updateDisplay();
    }

    function executeCalculation() {
        if (expressionStr === "") return;
        let dynamicExpression = expressionStr + currentInput;
        let presentationExpr = dynamicExpression.replace(/\*/g, "×").replace(/\//g, "÷");

        try {
            let finalOutput = Function(`"use strict"; return (${dynamicExpression})`)();
            if (finalOutput === undefined || isNaN(finalOutput) || !isFinite(finalOutput)) {
                throw new Error();
            }
            currentInput = (Math.round(finalOutput * 100000000) / 100000000).toString();
            saveHistory(presentationExpr, currentInput);
            expressionStr = "";
            shouldResetScreen = true;
        } catch {
            currentInput = "Error";
            expressionStr = "";
            shouldResetScreen = true;
        }
    }

    function updateDisplay() {
        screenCurrent.textContent = currentInput;
        screenHistory.textContent = expressionStr.replace(/\*/g, "×").replace(/\//g, "÷");
    }

    // --- Event Mapping & Initializations ---
    document.querySelectorAll(".calc-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            if (btn.dataset.num) handleNumber(btn.dataset.num);
            else if (btn.dataset.action) {
                const action = btn.dataset.action;
                if (["add", "subtract", "multiply", "divide"].includes(action)) handleOperator(action);
                else handleAction(action);
            } else if (btn.dataset.sci) {
                handleScientific(btn.dataset.sci);
            }
        });
    });

    // --- Hardware Keyboard Listeners ---
    document.addEventListener("keydown", (e) => {
        let key = e.key;
        if (/[0-9.]/.test(key)) handleNumber(key);
        else if (key === "+") handleOperator("add");
        else if (key === "-") handleOperator("subtract");
        else if (key === "*") handleOperator("multiply");
        else if (key === "/") { e.preventDefault(); handleOperator("divide"); }
        else if (key === "%") handleAction("percent");
        else if (key === "Enter" || key === "=") { e.preventDefault(); handleAction("calculate"); }
        else if (key === "Backspace") handleAction("delete");
        else if (key === "Escape") handleAction("clear");
    });
});