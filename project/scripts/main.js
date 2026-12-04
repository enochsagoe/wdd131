const STORAGE_KEY = 'chargeSmartHistory';

// 1. OBJECT: Battery advice object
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

// 2. FUNCTIONS & 3. CONDITIONAL BRANCHING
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

// 4. TEMPLATE LITERALS EXCLUSIVELY FOR OUTPUT
function formatRecord(record) {
    return `Health: ${record.health}% | Age: ${record.age} yrs → ${record.advice.substring(0, 50)}...`;
}

// 5. LOCALSTORAGE & ARRAYS
function loadHistory() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveHistory(historyArray) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historyArray));
}

// 6. DOM MANIPULATION & 7. ARRAY METHODS
function renderHistory(historyArray, container) {
    container.innerHTML = ''; // Clear existing list
    
    if (historyArray.length === 0) {
        container.innerHTML = '<li>No recent checks.</li>';
        return;
    }

    // Array method: slice & forEach
    historyArray.slice(0, 5).forEach(record => {
        const li = document.createElement('li');
        li.textContent = formatRecord(record);
        container.appendChild(li);
    });
}

// DOM Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('battery-form');
    if (!form) return; // Exit if not on the check page

    const healthInput = document.getElementById('health');
    const ageInput = document.getElementById('age');
    const healthError = document.getElementById('health-error');
    const ageError = document.getElementById('age-error');
    const resultSection = document.getElementById('result-section');
    const adviceOutput = document.getElementById('advice-output');
    const historyList = document.getElementById('history-list');
    const clearBtn = document.getElementById('clear-history');

    let history = loadHistory();
    renderHistory(history, historyList);

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let valid = true;
        healthError.textContent = '';
        ageError.textContent = '';

        const health = parseFloat(healthInput.value);
        const age = parseFloat(ageInput.value);

        if (isNaN(health) || health < 1 || health > 100) {
            healthError.textContent = 'Please enter a number between 1 and 100.';
            valid = false;
        }
        if (isNaN(age) || age < 0 || age > 15) {
            ageError.textContent = 'Please enter a number between 0 and 15.';
            valid = false;
        }

        if (!valid) return;

        const advice = getAdvice(health, age);

        resultSection.classList.remove('hidden');
        adviceOutput.textContent = advice;

        const record = {
            health: health,
            age: age,
            advice: advice,
            timestamp: new Date().toISOString()
        };

        // Array method: unshift (add to beginning) & pop (remove last)
        history.unshift(record);
        if (history.length > 10) history.pop(); 
        
        saveHistory(history);
        renderHistory(history, historyList);

        form.reset();
    });

    clearBtn.addEventListener('click', () => {
        history = [];
        saveHistory(history);
        renderHistory(history, historyList);
        resultSection.classList.add('hidden');
        adviceOutput.textContent = '';
    });
});