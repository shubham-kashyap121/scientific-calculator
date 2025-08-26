class ScientificCalculator {
    constructor() {
        this.display = document.getElementById('display');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        this.angleMode = document.getElementById('angleMode');
        
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.memory = 0;
        this.isRadianMode = false;
        this.waitingForNewInput = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.bindKeyboard();
        this.updateDisplay();
    }
    
    bindEvents() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                if (action) {
                    this.handleButtonClick(action);
                    this.addPressEffect(e.target);
                }
            });
        });
    }
    
    bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    }
    
    addPressEffect(button) {
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), 150);
    }
    
    handleKeyPress(e) {
        const key = e.key;
        
        if (key >= '0' && key <= '9') {
            this.handleButtonClick(key);
        } else if (key === '.') {
            this.handleButtonClick('decimal');
        } else if (key === '+') {
            this.handleButtonClick('add');
        } else if (key === '-') {
            this.handleButtonClick('subtract');
        } else if (key === '*') {
            this.handleButtonClick('multiply');
        } else if (key === '/') {
            e.preventDefault();
            this.handleButtonClick('divide');
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            this.handleButtonClick('equals');
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            this.handleButtonClick('clear');
        } else if (key === 'Backspace') {
            e.preventDefault();
            this.handleButtonClick('backspace');
        } else if (key === '(') {
            this.handleButtonClick('open-paren');
        } else if (key === ')') {
            this.handleButtonClick('close-paren');
        }
    }
    
    handleButtonClick(action) {
        try {
            switch (action) {
                case '0': case '1': case '2': case '3': case '4':
                case '5': case '6': case '7': case '8': case '9':
                    this.inputNumber(action);
                    break;
                case 'decimal':
                    this.inputDecimal();
                    break;
                case 'add': case 'subtract': case 'multiply': case 'divide': case 'power':
                    this.inputOperator(action);
                    break;
                case 'equals':
                    this.calculate();
                    break;
                case 'clear':
                    this.clear();
                    break;
                case 'backspace':
                    this.backspace();
                    break;
                case 'open-paren': case 'close-paren':
                    this.inputParentheses(action);
                    break;
                case 'sin': case 'cos': case 'tan':
                case 'asin': case 'acos': case 'atan':
                case 'ln': case 'log': case 'exp': case 'pow10':
                case 'sqrt': case 'cbrt': case 'square': case 'cube':
                case 'factorial': case 'abs':
                    this.applyFunction(action);
                    break;
                case 'pi': case 'e':
                    this.inputConstant(action);
                    break;
                case 'deg-rad':
                    this.toggleAngleMode();
                    break;
                case 'ms': case 'mr': case 'm-plus': case 'm-minus': case 'mc':
                    this.handleMemory(action);
                    break;
                default:
                    console.log('Unknown action:', action);
            }
        } catch (error) {
            this.showError('Error');
            console.error('Calculator error:', error);
        }
    }
    
    inputNumber(digit) {
        if (this.waitingForNewInput || this.currentInput === '0') {
            this.currentInput = digit;
            this.waitingForNewInput = false;
        } else {
            this.currentInput += digit;
        }
        this.updateDisplay();
    }
    
    inputDecimal() {
        if (this.waitingForNewInput) {
            this.currentInput = '0.';
            this.waitingForNewInput = false;
        } else if (!this.currentInput.includes('.')) {
            this.currentInput += '.';
        }
        this.updateDisplay();
    }
    
    inputOperator(op) {
        if (this.operator && !this.waitingForNewInput) {
            this.calculate();
        }
        
        this.previousInput = this.currentInput;
        this.operator = op;
        this.waitingForNewInput = true;
    }
    
    inputParentheses(type) {
        // For simplicity, we'll handle parentheses as part of expression evaluation
        if (type === 'open-paren') {
            if (this.waitingForNewInput || this.currentInput === '0') {
                this.currentInput = '(';
            } else {
                this.currentInput += '*(';
            }
        } else {
            if (this.currentInput !== '0' && !this.waitingForNewInput) {
                this.currentInput += ')';
            }
        }
        this.waitingForNewInput = false;
        this.updateDisplay();
    }
    
    calculate() {
        if (!this.operator || this.waitingForNewInput) {
            return;
        }
        
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        
        if (isNaN(prev) || isNaN(current)) {
            this.showError('Error');
            return;
        }
        
        let result;
        
        switch (this.operator) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    return;
                }
                result = prev / current;
                break;
            case 'power':
                result = Math.pow(prev, current);
                break;
            default:
                return;
        }
        
        this.currentInput = this.formatResult(result);
        this.operator = null;
        this.previousInput = '';
        this.waitingForNewInput = true;
        this.updateDisplay();
    }
    
    applyFunction(func) {
        let value = parseFloat(this.currentInput);
        if (isNaN(value)) {
            this.showError('Error');
            return;
        }
        
        let result;
        
        try {
            switch (func) {
                case 'sin':
                    result = Math.sin(this.toRadians(value));
                    break;
                case 'cos':
                    result = Math.cos(this.toRadians(value));
                    break;
                case 'tan':
                    result = Math.tan(this.toRadians(value));
                    break;
                case 'asin':
                    if (value < -1 || value > 1) {
                        this.showError('Domain Error');
                        return;
                    }
                    result = this.fromRadians(Math.asin(value));
                    break;
                case 'acos':
                    if (value < -1 || value > 1) {
                        this.showError('Domain Error');
                        return;
                    }
                    result = this.fromRadians(Math.acos(value));
                    break;
                case 'atan':
                    result = this.fromRadians(Math.atan(value));
                    break;
                case 'ln':
                    if (value <= 0) {
                        this.showError('Domain Error');
                        return;
                    }
                    result = Math.log(value);
                    break;
                case 'log':
                    if (value <= 0) {
                        this.showError('Domain Error');
                        return;
                    }
                    result = Math.log10(value);
                    break;
                case 'exp':
                    result = Math.exp(value);
                    break;
                case 'pow10':
                    result = Math.pow(10, value);
                    break;
                case 'sqrt':
                    if (value < 0) {
                        this.showError('Domain Error');
                        return;
                    }
                    result = Math.sqrt(value);
                    break;
                case 'cbrt':
                    result = Math.cbrt(value);
                    break;
                case 'square':
                    result = value * value;
                    break;
                case 'cube':
                    result = value * value * value;
                    break;
                case 'factorial':
                    if (value < 0 || value !== Math.floor(value) || value > 170) {
                        this.showError('Domain Error');
                        return;
                    }
                    result = this.factorial(Math.floor(value));
                    break;
                case 'abs':
                    result = Math.abs(value);
                    break;
            }
            
            if (!isFinite(result)) {
                this.showError('Math Error');
                return;
            }
            
            this.currentInput = this.formatResult(result);
            this.waitingForNewInput = true;
            this.updateDisplay();
        } catch (error) {
            this.showError('Error');
        }
    }
    
    inputConstant(constant) {
        let value;
        
        if (constant === 'pi') {
            value = Math.PI;
        } else if (constant === 'e') {
            value = Math.E;
        }
        
        this.currentInput = this.formatResult(value);
        this.waitingForNewInput = true;
        this.updateDisplay();
    }
    
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.updateDisplay();
    }
    
    backspace() {
        if (this.waitingForNewInput) {
            return;
        }
        
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    }
    
    toggleAngleMode() {
        this.isRadianMode = !this.isRadianMode;
        const newMode = this.isRadianMode ? 'RAD' : 'DEG';
        this.angleMode.textContent = newMode;
        
        // Update the button text
        const degRadButton = document.querySelector('[data-action="deg-rad"]');
        if (degRadButton) {
            degRadButton.textContent = newMode;
        }
    }
    
    handleMemory(action) {
        const currentValue = parseFloat(this.currentInput);
        
        if (isNaN(currentValue)) {
            return;
        }
        
        switch (action) {
            case 'ms':
                this.memory = currentValue;
                this.memoryIndicator.classList.add('active');
                break;
            case 'mr':
                this.currentInput = this.formatResult(this.memory);
                this.waitingForNewInput = true;
                this.updateDisplay();
                break;
            case 'm-plus':
                this.memory += currentValue;
                break;
            case 'm-minus':
                this.memory -= currentValue;
                break;
            case 'mc':
                this.memory = 0;
                this.memoryIndicator.classList.remove('active');
                break;
        }
    }
    
    toRadians(degrees) {
        return this.isRadianMode ? degrees : degrees * (Math.PI / 180);
    }
    
    fromRadians(radians) {
        return this.isRadianMode ? radians : radians * (180 / Math.PI);
    }
    
    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }
    
    formatResult(value) {
        // Handle very large or very small numbers with scientific notation
        if (Math.abs(value) >= 1e10 || (Math.abs(value) < 1e-6 && value !== 0)) {
            return value.toExponential(6);
        }
        
        // Round to avoid floating point precision issues
        const rounded = Math.round(value * 1e10) / 1e10;
        
        // Convert to string and limit to reasonable length
        let result = rounded.toString();
        if (result.length > 12 && !result.includes('e')) {
            result = rounded.toExponential(6);
        }
        
        return result;
    }
    
    showError(message) {
        this.currentInput = message;
        this.display.classList.add('error');
        this.updateDisplay();
        
        setTimeout(() => {
            this.display.classList.remove('error');
            this.clear();
        }, 2000);
    }
    
    updateDisplay() {
        // Format the display text
        let displayText = this.currentInput;
        
        // Replace operators with display symbols for better readability
        displayText = displayText.replace(/\*/g, '×');
        displayText = displayText.replace(/\//g, '÷');
        
        this.display.textContent = displayText;
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ScientificCalculator();
});