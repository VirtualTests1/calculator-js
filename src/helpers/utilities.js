export const MATH_SYMBOLS = {
    ADDITION: "+",
    SUBSTRACTION: "-",
    MULTIPLICATION: "x",
    DIVISION: "÷",
}
export const MATH_SYMBOLS_ARRAY = [ MATH_SYMBOLS.ADDITION, MATH_SYMBOLS.SUBSTRACTION, MATH_SYMBOLS.MULTIPLICATION, MATH_SYMBOLS.DIVISION ];

const patternSymbols = MATH_SYMBOLS_ARRAY.join("\\");
const regexSymbols = new RegExp(`[${ patternSymbols }]`, "g");
const regexSymbolsRepeated = new RegExp(`([${ patternSymbols }])([${ patternSymbols }])`, "g");
const regexSymbolsAllowed = new RegExp(`[^\\d\\.\\${ patternSymbols }\\(\\)]`, "g");

const cleanOperation = (operation) => {
    operation = operation.replace( /\s/g, "" );

    let result = [];
    for (let i = 0; i < operation.length; i++) {
        const char = operation[i];
        if (char === ".") {
            let lastNumberHasDot = false;
            for (let j = result.length - 1; j >= 0; j--) {
                if (MATH_SYMBOLS_ARRAY.includes(result[j]) || result[j] === "(" || result[j] === ")") {
                    break;
                }
                if (result[j] === ".") {
                    lastNumberHasDot = true;
                    break;
                }
            }
            if (lastNumberHasDot) continue;
        }
        result.push(char);
    }
    operation = result.join("");

    if ( operation.startsWith( MATH_SYMBOLS.SUBSTRACTION ) ) {
        operation = "0" + operation;
    }
    else if ( MATH_SYMBOLS_ARRAY.includes( operation[ 0 ] ) && operation[0] !== "(" ) {
        throw new Error( "The operation can't init with multiplication or division symbols." );
    }
    if ( regexSymbolsRepeated.test( operation ) ) {
        throw new Error( "Symbols repeated." );
    }
    if ( MATH_SYMBOLS_ARRAY.includes( operation.at( -1 ) ) ) {
        operation = operation.slice( 0, -1 );
    }
    if ( regexSymbolsAllowed.test( operation ) ) {
        throw new Error( `Symbol not allowed.` );
    }
    return operation;
}

const tokenize = (operation) => {
    const tokens = [];
    let currentNumber = "";
    let numberStartIndex = -1;
    
    for (let i = 0; i < operation.length; i++) {
        const char = operation[i];
        
        if (/[\d\.]/.test(char)) {
            if (currentNumber === "") {
                numberStartIndex = i;
            }
            currentNumber += char;
        } else if (MATH_SYMBOLS_ARRAY.includes(char) || char === "(" || char === ")") {
            if (currentNumber) {
                tokens.push({ 
                    type: "number", 
                    value: currentNumber,
                    startIndex: numberStartIndex,
                    endIndex: i - 1
                });
                currentNumber = "";
                numberStartIndex = -1;
            }
            tokens.push({ 
                type: "operator", 
                value: char,
                startIndex: i,
                endIndex: i
            });
        }
    }
    
    if (currentNumber) {
        tokens.push({ 
            type: "number", 
            value: currentNumber,
            startIndex: numberStartIndex,
            endIndex: operation.length - 1
        });
    }
    
    return tokens;
};

const getPrecedence = (operator) => {
    if (operator === "+" || operator === "-") return 1;
    if (operator === "x" || operator === "÷") return 2;
    return 0;
};

const toPostfix = (tokens) => {
    const output = [];
    const operatorStack = [];
    
    for (const token of tokens) {
        if (token.type === "number") {
            output.push(token);
        } else if (token.value === "(") {
            operatorStack.push(token);
        } else if (token.value === ")") {
            while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].value !== "(") {
                output.push(operatorStack.pop());
            }
            operatorStack.pop();
        } else if (token.type === "operator") {
            while (
                operatorStack.length > 0 &&
                operatorStack[operatorStack.length - 1].value !== "(" &&
                getPrecedence(operatorStack[operatorStack.length - 1].value) >= getPrecedence(token.value)
            ) {
                output.push(operatorStack.pop());
            }
            operatorStack.push(token);
        }
    }
    
    while (operatorStack.length > 0) {
        output.push(operatorStack.pop());
    }
    
    return output;
};

const evaluatePostfix = (postfix) => {
    const stack = [];
    
    for (const token of postfix) {
        if (token.type === "number") {
            stack.push(parseFloat(token.value));
        } else if (token.type === "operator") {
            const b = stack.pop();
            const a = stack.pop();
            let result;
            
            switch (token.value) {
                case "+":
                    result = a + b;
                    break;
                case "-":
                    result = a - b;
                    break;
                case "x":
                    result = a * b;
                    break;
                case "÷":
                    result = a / b;
                    break;
                default:
                    result = 0;
            }
            
            stack.push(result);
        }
    }
    
    return stack[0] || 0;
};

export const calculateOperation = (operation) => {
    try {
        operation = cleanOperation( operation );
        if (!operation || operation === "") return "0";
        
        const tokens = tokenize(operation);
        const postfix = toPostfix(tokens);
        const result = evaluatePostfix(postfix);
        
        return String(result);
    } catch (e) {
        return "Error";
    }
}

export const parseOperationForDisplay = (operation) => {
    try {
        const tokens = tokenize(cleanOperation(operation));
        return buildCalculationTree(tokens);
    } catch (e) {
        return null;
    }
};

const buildCalculationTree = (tokens) => {
    const output = [];
    const operatorStack = [];
    const nodes = [];
    let nodeId = 0;
    
    for (const token of tokens) {
        if (token.type === "number") {
            const node = {
                id: nodeId++,
                type: "number",
                value: token.value,
                precedence: 0,
                result: parseFloat(token.value),
                startIndex: token.startIndex,
                endIndex: token.endIndex,
                children: []
            };
            nodes.push(node);
            output.push(node);
        } else if (token.value === "(") {
            operatorStack.push({ ...token, isParen: true });
        } else if (token.value === ")") {
            while (operatorStack.length > 0 && !operatorStack[operatorStack.length - 1].isParen) {
                const op = operatorStack.pop();
                const right = output.pop();
                const left = output.pop();
                const node = {
                    id: nodeId++,
                    type: "operation",
                    operator: op.value,
                    operatorStartIndex: op.startIndex,
                    operatorEndIndex: op.endIndex,
                    precedence: getPrecedence(op.value),
                    left,
                    right,
                    children: [left, right],
                    startIndex: left ? left.startIndex : 0,
                    endIndex: right ? right.endIndex : 0,
                    result: calculateNodeResult(op.value, left, right)
                };
                nodes.push(node);
                output.push(node);
            }
            operatorStack.pop();
        } else if (token.type === "operator") {
            while (
                operatorStack.length > 0 &&
                !operatorStack[operatorStack.length - 1].isParen &&
                getPrecedence(operatorStack[operatorStack.length - 1].value) >= getPrecedence(token.value)
            ) {
                const op = operatorStack.pop();
                const right = output.pop();
                const left = output.pop();
                const node = {
                    id: nodeId++,
                    type: "operation",
                    operator: op.value,
                    operatorStartIndex: op.startIndex,
                    operatorEndIndex: op.endIndex,
                    precedence: getPrecedence(op.value),
                    left,
                    right,
                    children: [left, right],
                    startIndex: left ? left.startIndex : 0,
                    endIndex: right ? right.endIndex : 0,
                    result: calculateNodeResult(op.value, left, right)
                };
                nodes.push(node);
                output.push(node);
            }
            operatorStack.push(token);
        }
    }
    
    while (operatorStack.length > 0) {
        const op = operatorStack.pop();
        if (op.isParen) continue;
        const right = output.pop();
        const left = output.pop();
        const node = {
            id: nodeId++,
            type: "operation",
            operator: op.value,
            operatorStartIndex: op.startIndex,
            operatorEndIndex: op.endIndex,
            precedence: getPrecedence(op.value),
            left,
            right,
            children: [left, right],
            startIndex: left ? left.startIndex : 0,
            endIndex: right ? right.endIndex : 0,
            result: calculateNodeResult(op.value, left, right)
        };
        nodes.push(node);
        output.push(node);
    }
    
    return output[0] || null;
};

const calculateNodeResult = (operator, left, right) => {
    const a = left ? left.result : 0;
    const b = right ? right.result : 0;
    
    switch (operator) {
        case "+": return a + b;
        case "-": return a - b;
        case "x": return a * b;
        case "÷": return a / b;
        default: return 0;
    }
};
