import { calculateOperation, parseOperationForDisplay } from "../helpers/utilities";

class Calculator {
    history = [];
    _operation = "0";
    _result = "0";
    
    constructor( historyContainer, operationSpan, resultSpan ) {
        this.DOMHistory = historyContainer;
        this.DOMoperation = operationSpan;
        this.DOMResult = resultSpan;
    }
    
    updateHistoryContainer() {
        this.DOMHistory.innerHTML = this.history.map(e => {
            const newElement = document.createElement("span");
            newElement.innerText = e;
            return newElement.outerHTML;
        }).join("\n");
    }
    
    reset() {
        this.operation = "0";
        this.result = "0";
    }
    
    calculate() {
        const currentOp = this.operation;
        const currentResult = this.result;
        
        if (currentOp !== "0" && currentOp !== "") {
            this.history.push(`${currentOp} = ${currentResult}`);
            this.updateHistoryContainer();
        }
        
        this.operation = currentResult;
    }

    getCalculationTree() {
        return parseOperationForDisplay(this.operation);
    }

    get operation() {
        return this._operation;
    }

    get result() {
        return this._result;
    }

    set operation( value ) {
        this._operation = value;
        this.DOMoperation.textContent = value;
        this.result = calculateOperation(value);
    }

    set result( value ) {
        this._result = value;
        this.DOMResult.textContent = value;
    }
}

export default Calculator;
