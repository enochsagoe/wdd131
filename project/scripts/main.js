const STORAGE_KEY = 'chargeSmartHistory';

// Object literal for battery guidance
const batteryAdvice = {
    excellent: {
        threshold: 90,
        message: 'Your battery is in excellent condition. Keep up the good habits!'
    },
    good: {
        threshold: 80,
        message: 'Your battery is in good health. Continue avoiding extreme temperatures and high charge levels.'
    },
    fair: {
        threshold: 70,
        message: 'Your battery is showing some wear. Consider reducing full charge cycles and keeping it cool.'
    },
    poor: {
        threshold: 0,
        message: 'Your battery health is low. You may want to look into a battery service soon.'
    }
};

// Function with conditional branching
function getAdvice(health, age) {
    let key;
    if (health >= batteryAdvice.excellent.threshold) {
        key = 'excellent';
    } else if (health >= batteryAdvice.good.threshold) {
        key = 'good';
    } else if (health >= batteryAdvice.fair.threshold) {
        key = 'fair';
    } else {
        key = 'poor';
    }

    let advice = batteryAdvice[key].message;

    if (age > 3 && health < 80) {
        advice += ' Since your phone is over 3 years old and health is below 80%, a battery replacement might be worth considering.';
    } else if (age > 2 && health < 85) {
        advice += ' Your phone is a few years old – keep an eye on battery performance.';
    }

    return advice;
}

// Template literals used exclusively for output formatting
function formatRecord(record) {
    return `Health: ${record.health}% | Age: ${record.age} yrs → ${record.advice.substring(0, 55)}...`;
}

// localStorage with try/catch for error handling
function loadHistory() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Error loading history from localStorage:", error);
        return [];
    }
}

function saveHistory(historyArray) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(historyArray));
    } catch (error) {
        console.error("Error saving history to localStorage:", error);
    }
}

// DOM Manipulation & Array Methods
function renderHistory(historyArray, container) {
    container.innerHTML = ''; 
    
    if (historyArray.length === 0) {
        const li = document.createElement('li');
        li.className = 'empty-history';
        li.textContent = 'No recent checks yet. Your results will appear here.';
        container.appendChild(li);
        return;
    }

    historyArray.slice(0, 5).forEach(record => {
        const li = document.createElement('li');
        li.textContent = formatRecord(record);
        container.appendChild(li);
    });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('battery-form');
    
    // Load history on ALL pages that have the history container
    const historyList = document.getElementById('history-list');
    let history = loadHistory();
    
    if (historyList) {
        renderHistory(history, historyList);
    }

    // Only run form logic if on the check page
    if (!form) return; 

    const healthInput = document.getElementById('health');
    const ageInput = document.getElementById('age');
    const healthError = document.getElementById('health-error');
    const ageError = document.getElementById('age-error');
    const resultSection = document.getElementById('result-section');
    const adviceOutput = document.getElementById('advice-output');
    const clearBtn = document.getElementById('clear-history');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let valid = true;
        healthError.textContent = '';
        ageError.textContent = '';

        const health = parseFloat(healthInput.value);
        const age = parseFloat(ageInput.value);

        // Conditional Validation
        if (isNaN(health) || health < 1 || health > 100) {
            healthError.textContent = 'Please enter a valid number between 1 and 100.';
            valid = false;
        }
        if (isNaN(age) || age < 0 || age > 15) {
            ageError.textContent = 'Please enter a valid age between 0 and 15.';
            valid = false;
        }

        if (!valid) return;

        const advice = getAdvice(health, age);

        // Show result with DOM modification
        resultSection.classList.remove('hidden');
        adviceOutput.textContent = advice;

        const record = {
            health: health,
            age: age,
            advice: advice,
            timestamp: new Date().toISOString()
        };

        // Array methods: unshift & pop
        history.unshift(record);
        if (history.length > 10) history.pop(); 
        
        saveHistory(history);
        renderHistory(history, historyList);

        form.reset();
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            history = [];
            saveHistory(history);
            renderHistory(history, historyList);
            resultSection.classList.add('hidden');
            adviceOutput.textContent = '';
        });
    }
});