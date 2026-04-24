import './style.css'
import Calculator from './classes/calculator';
import { loadDarkMode, toggleDarkMode } from './helpers/dark-mode';

const historyPanelContainer = document.querySelector(".history-panel-container");
const historyListContainer = document.querySelector(".history-list-container");
const btnHistoryClose = document.querySelector("#btn-history-close");
const operation = document.querySelector("#operation");
const result = document.querySelector("#result");
const btnHistory = document.querySelector("#btn-history");
const btnPorcentage = document.querySelector("#btn-porcentage");
const btnInvert = document.querySelector("#btn-invert");
const btnReset = document.querySelector("#btn-reset");
const btnResult = document.querySelector("#btn-result");
const buttons = document.querySelectorAll(".btn.btn-input");

const calculator = new Calculator( historyListContainer, operation, result );

loadDarkMode();
document.querySelector("#darkmode-selector").addEventListener("click", () => {
    toggleDarkMode();
});

function toggleHistoryPanel() {
    historyPanelContainer.classList.toggle("visible");
    updateHistoryListDisplay();
}

btnHistory.addEventListener("click", toggleHistoryPanel);
btnHistoryClose.addEventListener("click", toggleHistoryPanel);

function updateHistoryListDisplay() {
    const history = calculator.history;
    
    if (history.length === 0) {
        historyListContainer.innerHTML = '<div class="history-empty">暂无历史记录</div>';
        return;
    }
    
    let html = "";
    for (let i = history.length - 1; i >= 0; i--) {
        const item = history[i];
        const match = item.match(/^(.+)\s*=\s*(.+)$/);
        let expression = item;
        let resultVal = "";
        
        if (match) {
            expression = match[1].trim();
            resultVal = match[2].trim();
        }
        
        html += `
            <div class="history-item" data-expression="${expression.replace(/"/g, '&quot;')}" data-index="${i}">
                <div class="history-item-expression">${expression}</div>
                <div class="history-item-result">= ${resultVal}</div>
            </div>
        `;
    }
    
    historyListContainer.innerHTML = html;
    
    historyListContainer.querySelectorAll(".history-item").forEach(item => {
        item.addEventListener("click", () => {
            const expression = item.dataset.expression;
            if (expression) {
                operation.textContent = expression;
                calculator.operation = expression;
                updateBreakdown();
            }
        });
    });
}

const originalCalculate = calculator.calculate.bind(calculator);
calculator.calculate = function() {
    originalCalculate();
    updateHistoryListDisplay();
};

buttons.forEach( element => {
    element.addEventListener("click", e => {
        const buttonContent = e.target.textContent;
        appendToOperation(buttonContent);
    });
});

function appendToOperation(char) {
    const currentText = operation.textContent;
    
    if (currentText === "0" && !isNaN(char)) {
        operation.textContent = char;
    }
    else if ( ["÷", "x", "-", "+", "("].includes(currentText.at(-1)) && ["÷", "x", "-", "+", ")"].includes(char) ) {
        return;
    }
    else if ( ["÷", "x", "-", "+"].includes(currentText.at(-1)) && !isNaN(char) ) {
        operation.textContent += char;
    }
    else if (currentText.at(-1) === ")" && !["÷", "x", "-", "+", ")"].includes(char)) {
        operation.textContent += "x" + char;
    }
    else if (!isNaN(currentText.at(-1)) && char === "(") {
        operation.textContent += "x" + char;
    }
    else {
        operation.textContent += char;
    }

    calculator.operation = operation.textContent;
}

function removeLastChar() {
    if (operation.textContent.length > 1) {
        operation.textContent = operation.textContent.slice(0, -1);
    } else {
        operation.textContent = "0";
    }
    calculator.operation = operation.textContent;
}

let backspaceInterval = null;
const btnBackspace = document.createElement("button");
btnBackspace.type = "button";
btnBackspace.className = "btn";
btnBackspace.id = "btn-backspace";
btnBackspace.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path>
        <line x1="18" y1="9" x2="12" y2="15"></line>
        <line x1="12" y1="9" x2="18" y2="15"></line>
    </svg>
`;

btnBackspace.addEventListener("mousedown", () => {
    removeLastChar();
    backspaceInterval = setInterval(removeLastChar, 100);
});

btnBackspace.addEventListener("mouseup", () => {
    if (backspaceInterval) {
        clearInterval(backspaceInterval);
        backspaceInterval = null;
    }
});

btnBackspace.addEventListener("mouseleave", () => {
    if (backspaceInterval) {
        clearInterval(backspaceInterval);
        backspaceInterval = null;
    }
});

btnBackspace.addEventListener("touchstart", (e) => {
    e.preventDefault();
    removeLastChar();
    backspaceInterval = setInterval(removeLastChar, 100);
});

btnBackspace.addEventListener("touchend", () => {
    if (backspaceInterval) {
        clearInterval(backspaceInterval);
        backspaceInterval = null;
    }
});

const btnGroupVertical = document.querySelector(".btn-group.btn-group-vertical");
btnGroupVertical.appendChild(btnBackspace);

btnReset.addEventListener("click", () => calculator.reset() );

btnResult.addEventListener("click", () => {
    calculator.calculate();
    updateBreakdown();
});

btnPorcentage.addEventListener("click", () => {
    const currentText = operation.textContent;
    const lastMatch = currentText.match(/[\d.]+$/);
    if (lastMatch) {
        const num = parseFloat(lastMatch[0]) / 100;
        operation.textContent = currentText.slice(0, lastMatch.index) + num;
        calculator.operation = operation.textContent;
    }
});

let isOpenParen = true;
btnInvert.addEventListener("click", () => {
    if (isOpenParen) {
        appendToOperation("(");
    } else {
        appendToOperation(")");
    }
    isOpenParen = !isOpenParen;
});

document.addEventListener("keydown", (e) => {
    const key = e.key;
    
    if (/[0-9]/.test(key)) {
        e.preventDefault();
        appendToOperation(key);
    }
    else if (key === ".") {
        e.preventDefault();
        appendToOperation(key);
    }
    else if (key === "+") {
        e.preventDefault();
        appendToOperation("+");
    }
    else if (key === "-") {
        e.preventDefault();
        appendToOperation("-");
    }
    else if (key === "*") {
        e.preventDefault();
        appendToOperation("x");
    }
    else if (key === "/") {
        e.preventDefault();
        appendToOperation("÷");
    }
    else if (key === "(" || key === ")") {
        e.preventDefault();
        appendToOperation(key);
    }
    else if (key === "Enter" || key === "=") {
        e.preventDefault();
        calculator.calculate();
        updateBreakdown();
    }
    else if (key === "Backspace") {
        e.preventDefault();
        removeLastChar();
    }
    else if (key === "Escape") {
        e.preventDefault();
        calculator.reset();
        updateBreakdown();
    }
    else if (key === "%") {
        e.preventDefault();
        btnPorcentage.click();
    }
});

const breakdownContainer = document.querySelector(".breakdown-container");
const expandedNodes = new Set();
let currentOriginalOperation = "";

function getPriorityColor(precedence, isRoot = false) {
    if (isRoot) return "var(--breakdown-root)";
    if (precedence === 2) return "var(--breakdown-high)";
    if (precedence === 1) return "var(--breakdown-medium)";
    return "var(--breakdown-low)";
}

function getPriorityBorder(precedence, isRoot = false) {
    if (isRoot) return "var(--breakdown-root-border)";
    if (precedence === 2) return "var(--breakdown-high-border)";
    if (precedence === 1) return "var(--breakdown-medium-border)";
    return "var(--breakdown-low-border)";
}

function getNodeExpression(node) {
    if (node.type === "number") {
        return node.value;
    }
    
    const leftExpr = node.left ? getNodeExpression(node.left) : "";
    const rightExpr = node.right ? getNodeExpression(node.right) : "";
    
    return `(${leftExpr}${node.operator}${rightExpr})`;
}

function renderNode(node, depth = 0, isLast = true) {
    if (!node) return "";
    
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.type === "operation" && (node.left || node.right);
    
    if (node.type === "number") {
        return `
            <div class="breakdown-node number-node" style="margin-left: ${depth * 20}px; background-color: var(--breakdown-low); border-left: 3px solid var(--breakdown-low-border);">
                <div class="breakdown-content">
                    <input type="text" class="breakdown-number-input" value="${node.value}" 
                        data-start-index="${node.startIndex}" 
                        data-end-index="${node.endIndex}"
                        data-original-value="${node.value}"/>
                </div>
            </div>
        `;
    }
    
    const isRoot = depth === 0;
    const bgColor = getPriorityColor(node.precedence, isRoot);
    const borderColor = getPriorityBorder(node.precedence, isRoot);
    
    let childrenHtml = "";
    if (isExpanded && hasChildren) {
        if (node.left) {
            childrenHtml += renderNode(node.left, depth + 1, !node.right);
        }
        if (node.right) {
            childrenHtml += renderNode(node.right, depth + 1, true);
        }
    }
    
    const leftVal = node.left ? (node.left.type === "number" ? node.left.value : `(${node.left.result})`) : "";
    const rightVal = node.right ? (node.right.type === "number" ? node.right.value : `(${node.right.result})`) : "";
    const expression = `${leftVal} ${node.operator} ${rightVal}`;
    
    const operatorInput = hasChildren && node.operatorStartIndex !== undefined ? 
        `<input type="text" class="breakdown-operator-input" value="${node.operator}" 
            data-start-index="${node.operatorStartIndex}" 
            data-end-index="${node.operatorEndIndex}"
            maxlength="1"/>` : 
        `<span class="breakdown-operator">${node.operator}</span>`;
    
    return `
        <div class="breakdown-node operation-node" style="margin-left: ${depth * 20}px; background-color: ${bgColor}; border-left: 3px solid ${borderColor};">
            <div class="breakdown-content">
                ${hasChildren ? `<button class="expand-btn" data-node-id="${node.id}">${isExpanded ? "▼" : "▶"}</button>` : '<span class="expand-placeholder"></span>'}
                <span class="breakdown-expression">${leftVal}</span>
                ${operatorInput}
                <span class="breakdown-expression">${rightVal}</span>
                <span class="breakdown-equals">=</span>
                <span class="breakdown-result">${node.result}</span>
            </div>
        </div>
        ${childrenHtml}
    `;
}

function replaceAtPosition(originalStr, startIndex, endIndex, newValue) {
    const before = originalStr.slice(0, startIndex);
    const after = originalStr.slice(endIndex + 1);
    return before + newValue + after;
}

function updateBreakdown() {
    if (!breakdownContainer) return;
    
    currentOriginalOperation = operation.textContent;
    const tree = calculator.getCalculationTree();
    
    if (!tree) {
        breakdownContainer.innerHTML = '<div class="breakdown-empty">输入算式查看计算流程</div>';
        return;
    }
    
    const finalResult = tree.result;
    
    let html = '<div class="breakdown-steps">';
    html += '<div class="breakdown-title">计算流程拆解</div>';
    
    html += `
        <div class="breakdown-node root-expression" style="background-color: var(--breakdown-root); border-left: 3px solid var(--breakdown-root-border);">
            <div class="breakdown-content">
                <span class="expand-placeholder"></span>
                <span class="breakdown-expression root-expression-text">${currentOriginalOperation}</span>
                <span class="breakdown-equals">=</span>
                <span class="breakdown-result">${finalResult}</span>
            </div>
        </div>
    `;
    
    html += renderNode(tree, 0);
    
    html += '</div>';
    breakdownContainer.innerHTML = html;
    
    breakdownContainer.querySelectorAll(".expand-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const nodeId = parseInt(e.target.dataset.nodeId);
            if (expandedNodes.has(nodeId)) {
                expandedNodes.delete(nodeId);
            } else {
                expandedNodes.add(nodeId);
            }
            updateBreakdown();
        });
    });
    
    breakdownContainer.querySelectorAll(".breakdown-number-input").forEach(input => {
        input.addEventListener("change", (e) => {
            const newValue = e.target.value;
            const startIndex = parseInt(e.target.dataset.startIndex);
            const endIndex = parseInt(e.target.dataset.endIndex);
            
            if (/^[\d.]*$/.test(newValue) && newValue !== "") {
                const currentOperation = operation.textContent;
                const newOperation = replaceAtPosition(currentOperation, startIndex, endIndex, newValue);
                
                if (newOperation !== currentOperation) {
                    operation.textContent = newOperation;
                    calculator.operation = newOperation;
                    updateBreakdown();
                }
            } else {
                e.target.value = e.target.dataset.originalValue;
            }
        });
        
        input.addEventListener("focus", (e) => {
            e.target.select();
        });
    });
    
    breakdownContainer.querySelectorAll(".breakdown-operator-input").forEach(input => {
        input.addEventListener("change", (e) => {
            let newValue = e.target.value;
            const startIndex = parseInt(e.target.dataset.startIndex);
            const endIndex = parseInt(e.target.dataset.endIndex);
            
            if (newValue === "*") newValue = "x";
            if (newValue === "/") newValue = "÷";
            
            const validOperators = ["+", "-", "x", "÷"];
            if (validOperators.includes(newValue)) {
                const currentOperation = operation.textContent;
                const newOperation = replaceAtPosition(currentOperation, startIndex, endIndex, newValue);
                
                if (newOperation !== currentOperation) {
                    operation.textContent = newOperation;
                    calculator.operation = newOperation;
                    updateBreakdown();
                }
            } else if (newValue === "") {
                return;
            } else {
                const originalOp = currentOriginalOperation.charAt(startIndex);
                e.target.value = originalOp || "+";
            }
        });
        
        input.addEventListener("focus", (e) => {
            e.target.select();
        });
    });
}

if (breakdownContainer) {
    updateBreakdown();
    
    const observer = new MutationObserver(() => {
        updateBreakdown();
    });
    
    observer.observe(operation, { childList: true, characterData: true, subtree: true });
}
