// Global variables
let currentSection = 'home';
let currentAlgorithm = 'first-fit';
let darkMode = false;
let quizQuestions = [
    {
        question: "Which algorithm allocates the first memory block that is large enough?",
        options: ["Best Fit", "Worst Fit", "First Fit", "Next Fit"],
        correct: 2
    },
    {
        question: "Which algorithm tends to minimize external fragmentation the most?",
        options: ["First Fit", "Best Fit", "Worst Fit", "Next Fit"],
        correct: 1
    },
    {
        question: "What does the Next Fit algorithm do differently from First Fit?",
        options: ["It starts from the beginning", "It starts from the last allocation point", "It finds the best fit", "It finds the worst fit"],
        correct: 1
    },
    {
        question: "Which algorithm allocates to the largest available block?",
        options: ["First Fit", "Best Fit", "Worst Fit", "Next Fit"],
        correct: 2
    },
    {
        question: "What is external fragmentation?",
        options: ["Unused memory within allocated blocks", "Unused memory between allocated blocks", "Memory that is completely full", "Memory that is corrupted"],
        correct: 1
    }
];
let currentQuestionIndex = 0;
let score = 0;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    showSection('home');
    showAlgorithm('first-fit');
    initializeVisualizations();
    initializeQuiz();
    
    // Event listeners
    document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);
    document.getElementById('runSimulation').addEventListener('click', runSimulation);
    document.getElementById('resetSimulation').addEventListener('click', resetSimulation);
    document.getElementById('nextQuestion').addEventListener('click', nextQuestion);
});

// Section navigation
function showSection(sectionId) {
    document.querySelectorAll('section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    currentSection = sectionId;
}

// Algorithm tabs
function showAlgorithm(algorithmId) {
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    document.querySelectorAll('.algorithm-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelector(`[onclick="showAlgorithm('${algorithmId}')"]`).classList.add('active');
    document.getElementById(algorithmId).classList.add('active');
    currentAlgorithm = algorithmId;
}

// Dark mode toggle
function toggleDarkMode() {
    darkMode = !darkMode;
    document.body.classList.toggle('dark-mode');
}

// Initialize visualizations for algorithm examples
function initializeVisualizations() {
    const memoryBlocks = [100, 500, 200, 300, 600];
    const processes = [212, 417, 112, 426];
    
    visualizeAlgorithm('first-fit', firstFit([...memoryBlocks], [...processes]));
    visualizeAlgorithm('best-fit', bestFit([...memoryBlocks], [...processes]));
    visualizeAlgorithm('worst-fit', worstFit([...memoryBlocks], [...processes]));
    visualizeAlgorithm('next-fit', nextFit([...memoryBlocks], [...processes]));
}

function visualizeAlgorithm(algorithmId, result) {
    const container = document.getElementById(`${algorithmId}-viz`);
    container.innerHTML = '';
    
    result.blocks.forEach((block, index) => {
        const blockDiv = document.createElement('div');
        blockDiv.className = 'memory-block';
        blockDiv.textContent = block.originalSize;
        if (block.allocated) {
            blockDiv.classList.add('allocated');
            blockDiv.title = `Allocated to Process ${block.processId} (${block.originalSize - block.size} used, ${block.size} remaining)`;
        } else {
            blockDiv.title = `Free block (${block.size})`;
        }
        container.appendChild(blockDiv);
    });
}

// Allocation algorithms
function firstFit(memoryBlocks, processes) {
    let blocks = memoryBlocks.map(size => ({ size, allocated: false, processId: null, originalSize: size }));
    let allocations = [];
    
    processes.forEach((process, processIndex) => {
        for (let i = 0; i < blocks.length; i++) {
            if (!blocks[i].allocated && blocks[i].size >= process) {
                blocks[i].allocated = true;
                blocks[i].processId = processIndex + 1;
                blocks[i].size -= process;
                allocations.push({ process: processIndex + 1, block: i + 1, size: process });
                break;
            }
        }
    });
    
    return { blocks, allocations };
}

function bestFit(memoryBlocks, processes) {
    let blocks = memoryBlocks.map(size => ({ size, allocated: false, processId: null, originalSize: size }));
    let allocations = [];
    
    processes.forEach((process, processIndex) => {
        let bestIndex = -1;
        let bestSize = Infinity;
        
        for (let i = 0; i < blocks.length; i++) {
            if (!blocks[i].allocated && blocks[i].size >= process && blocks[i].size < bestSize) {
                bestIndex = i;
                bestSize = blocks[i].size;
            }
        }
        
        if (bestIndex !== -1) {
            blocks[bestIndex].allocated = true;
            blocks[bestIndex].processId = processIndex + 1;
            blocks[bestIndex].size -= process;
            allocations.push({ process: processIndex + 1, block: bestIndex + 1, size: process });
        }
    });
    
    return { blocks, allocations };
}

function worstFit(memoryBlocks, processes) {
    let blocks = memoryBlocks.map(size => ({ size, allocated: false, processId: null, originalSize: size }));
    let allocations = [];
    
    processes.forEach((process, processIndex) => {
        let worstIndex = -1;
        let worstSize = -1;
        
        for (let i = 0; i < blocks.length; i++) {
            if (!blocks[i].allocated && blocks[i].size >= process && blocks[i].size > worstSize) {
                worstIndex = i;
                worstSize = blocks[i].size;
            }
        }
        
        if (worstIndex !== -1) {
            blocks[worstIndex].allocated = true;
            blocks[worstIndex].processId = processIndex + 1;
            blocks[worstIndex].size -= process;
            allocations.push({ process: processIndex + 1, block: worstIndex + 1, size: process });
        }
    });
    
    return { blocks, allocations };
}

function nextFit(memoryBlocks, processes) {
    let blocks = memoryBlocks.map(size => ({ size, allocated: false, processId: null, originalSize: size }));
    let allocations = [];
    let lastIndex = 0;
    
    processes.forEach((process, processIndex) => {
        let allocated = false;
        for (let i = 0; i < blocks.length; i++) {
            let index = (lastIndex + i) % blocks.length;
            if (!blocks[index].allocated && blocks[index].size >= process) {
                blocks[index].allocated = true;
                blocks[index].processId = processIndex + 1;
                blocks[index].size -= process;
                allocations.push({ process: processIndex + 1, block: index + 1, size: process });
                lastIndex = index;
                allocated = true;
                break;
            }
        }
    });
    
    return { blocks, allocations };
}

// Simulation
function runSimulation() {
    const memoryInput = document.getElementById('memoryBlocks').value;
    const processInput = document.getElementById('processSizes').value;
    const algorithm = document.getElementById('algorithmSelect').value;
    
    const memoryBlocks = memoryInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    const processes = processInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    
    if (memoryBlocks.length === 0 || processes.length === 0) {
        alert('Please enter valid memory blocks and process sizes.');
        return;
    }
    
    let result;
    switch (algorithm) {
        case 'first-fit':
            result = firstFit([...memoryBlocks], processes);
            break;
        case 'best-fit':
            result = bestFit([...memoryBlocks], processes);
            break;
        case 'worst-fit':
            result = worstFit([...memoryBlocks], processes);
            break;
        case 'next-fit':
            result = nextFit([...memoryBlocks], processes);
            break;
    }
    
    displayResults(result, processes);
}

function displayResults(result, processes) {
    const tableContainer = document.getElementById('allocationTable');
    const visualizationContainer = document.getElementById('memoryVisualization');
    
    tableContainer.innerHTML = '<h4>Allocation Results</h4>';
    visualizationContainer.innerHTML = '';
    
    // Allocation table
    result.allocations.forEach(allocation => {
        const row = document.createElement('div');
        row.className = 'allocation-row';
        row.innerHTML = `
            <span>Process ${allocation.process} (${allocation.size})</span>
            <span>→ Block ${allocation.block}</span>
        `;
        tableContainer.appendChild(row);
    });
    
    // Unallocated processes
    const allocatedProcesses = new Set(result.allocations.map(a => a.process));
    const unallocated = processes.filter((_, index) => !allocatedProcesses.has(index + 1));
    if (unallocated.length > 0) {
        const unallocatedDiv = document.createElement('div');
        unallocatedDiv.innerHTML = `<h4>Unallocated Processes:</h4><p>${unallocated.join(', ')}</p>`;
        tableContainer.appendChild(unallocatedDiv);
    }
    
    // Visualization
    result.blocks.forEach((block, index) => {
        const blockDiv = document.createElement('div');
        blockDiv.className = 'memory-block';
        blockDiv.textContent = block.originalSize;
        if (block.allocated) {
            blockDiv.classList.add('allocated');
            blockDiv.title = `Block ${index + 1}: Allocated to Process ${block.processId} (${block.originalSize - block.size} used, ${block.size} remaining)`;
        } else {
            blockDiv.title = `Block ${index + 1}: Free (${block.size})`;
        }
        visualizationContainer.appendChild(blockDiv);
        
        // Animation delay
        setTimeout(() => {
            if (block.allocated) {
                blockDiv.classList.add('allocated');
            }
        }, index * 200);
    });
}

function resetSimulation() {
    document.getElementById('memoryBlocks').value = '';
    document.getElementById('processSizes').value = '';
    document.getElementById('allocationTable').innerHTML = '';
    document.getElementById('memoryVisualization').innerHTML = '';
}

// Quiz
function initializeQuiz() {
    showQuestion();
}

function showQuestion() {
    const question = quizQuestions[currentQuestionIndex];
    document.getElementById('questionContainer').textContent = question.question;
    
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'quiz-option';
        optionDiv.textContent = option;
        optionDiv.addEventListener('click', () => selectOption(index));
        optionsContainer.appendChild(optionDiv);
    });
    
    document.getElementById('nextQuestion').style.display = 'none';
    document.getElementById('scoreContainer').textContent = '';
}

function selectOption(selectedIndex) {
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(option => option.classList.remove('selected'));
    options[selectedIndex].classList.add('selected');
    
    const question = quizQuestions[currentQuestionIndex];
    if (selectedIndex === question.correct) {
        score++;
    }
    
    document.getElementById('nextQuestion').style.display = 'block';
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
        showQuestion();
    } else {
        showScore();
    }
}

function showScore() {
    document.getElementById('questionContainer').textContent = 'Quiz Complete!';
    document.getElementById('optionsContainer').innerHTML = '';
    document.getElementById('nextQuestion').style.display = 'none';
    document.getElementById('scoreContainer').textContent = `Your score: ${score}/${quizQuestions.length}`;
}