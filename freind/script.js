let welcomeData = {
    bodyCount: null,
    gender: null
};

// Handle welcome form option buttons
document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const field = this.dataset.field;
        const value = this.dataset.value;
        
        // Remove selected class from siblings
        document.querySelectorAll(`[data-field="${field}"]`).forEach(b => {
            b.classList.remove('selected');
        });
        
        // Add selected class to clicked button
        this.classList.add('selected');
        
        // Store value
        welcomeData[field === 'body-count' ? 'bodyCount' : 'gender'] = value;
    });
});

// Handle welcome form submission
document.getElementById('welcome-form').addEventListener('submit', function(event) {
    event.preventDefault();
    
    // Get body count value from input if not already set
    const bodyCountInput = document.getElementById('body-count').value.trim();
    if (bodyCountInput && !welcomeData.bodyCount) {
        welcomeData.bodyCount = bodyCountInput;
    }
    
    // Check if both fields are answered
    if (!welcomeData.bodyCount || !welcomeData.gender) {
        alert('Please answer both questions to continue!');
        return;
    }
    
    // Hide welcome overlay and show calculator
    document.getElementById('welcome-overlay').classList.add('hidden');
});

document.getElementById('calculator-form').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const liquorDaily = parseFloat(document.getElementById('liquor-daily').value) || 0;
    const liquorPrice = parseFloat(document.getElementById('liquor-price').value) || 0;
    const cigDaily = parseInt(document.getElementById('cig-daily').value) || 0;
    const cigPrice = parseFloat(document.getElementById('cig-price').value) || 0;
    
    // Check if at least one category has values
    const hasLiquor = liquorDaily > 0 || liquorPrice > 0;
    const hasCigs = cigDaily > 0 || cigPrice > 0;
    
    if (!hasLiquor && !hasCigs) {
        alert('Please enter values for liquor or cigarettes to calculate!');
        return;
    }
    
    const days = 1;
    const liquorUnits = hasLiquor ? liquorDaily * days : 0;
    const liquorCost = hasLiquor ? liquorPrice * days : 0;
    const cigTotal = hasCigs ? cigDaily * days : 0;
    const cigCost = hasCigs ? cigPrice * days : 0;
    const totalCost = liquorCost + cigCost;
    
    document.getElementById('liquor-units').textContent = liquorUnits.toFixed(1);
    document.getElementById('liquor-cost').textContent = `₹${liquorCost.toFixed(2)}`;
    document.getElementById('cig-packs').textContent = cigTotal.toFixed(0);
    document.getElementById('cig-cost').textContent = `₹${cigCost.toFixed(2)}`;
    document.getElementById('total-cost').textContent = `₹${totalCost.toFixed(2)}`;
    document.getElementById('results').classList.remove('hidden');
    
    if (totalCost > 0) {
        const historyEntry = {
            date: new Date().toLocaleDateString(),
            liquorCost: liquorCost.toFixed(2),
            cigCost: cigCost.toFixed(2),
            totalCost: totalCost.toFixed(2)
        };
        
        const history = JSON.parse(localStorage.getItem('spendingHistory')) || [];
        history.push(historyEntry);
        localStorage.setItem('spendingHistory', JSON.stringify(history));
        loadHistory();
    }
});

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('spendingHistory')) || [];
    const historyBody = document.getElementById('history-body');
    historyBody.innerHTML = '';

    history.forEach(entry => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${entry.date}</td>
            <td>₹${entry.liquorCost}</td>
            <td>₹${entry.cigCost}</td>
            <td>₹${entry.totalCost}</td>
        `;
        historyBody.appendChild(row);
    });

    if (history.length > 0) {
        document.getElementById('history').classList.remove('hidden');
    } else {
        document.getElementById('history').classList.add('hidden');
    }
}



window.addEventListener('load', function() {
    loadHistory();
});

function clearHistoryByPeriod(days) {
    let history = JSON.parse(localStorage.getItem('spendingHistory')) || [];
    const now = new Date();
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    history = history.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= cutoff;
    });

    localStorage.setItem('spendingHistory', JSON.stringify(history));
    loadHistory();
    if (history.length === 0) {
        document.getElementById('history').classList.add('hidden');
    }
}

document.getElementById('clear-week').addEventListener('click', function() {
    if (confirm('Clear history older than 1 week?')) {
        clearHistoryByPeriod(7);
    }
});

document.getElementById('clear-month').addEventListener('click', function() {
    if (confirm('Clear history older than 1 month?')) {
        clearHistoryByPeriod(30);
    }
});

document.getElementById('clear-year').addEventListener('click', function() {
    if (confirm('Clear history older than 1 year?')) {
        clearHistoryByPeriod(365);
    }
});

document.getElementById('clear-all').addEventListener('click', function() {
    if (confirm('Clear all history?')) {
        localStorage.removeItem('spendingHistory');
        loadHistory();
        document.getElementById('history').classList.add('hidden');
    }
});