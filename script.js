class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.difficulty = 'easy';
        this.gameActive = false;
        this.bgMusic = null;
        this.isMusicPlaying = false;
        
        // Screen elements
        this.screens = {
            dashboard: document.getElementById('dashboard'),
            settings: document.getElementById('settings'),
            game: document.getElementById('game')
        };
        
        // Navigation buttons
        this.playButton = document.getElementById('playButton');
        this.settingsButton = document.getElementById('settingsButton');
        this.backButton = document.getElementById('backButton');
        this.exitGame = document.getElementById('exitGame');
        
        // Game elements
        this.cells = document.querySelectorAll('.cell');
        this.status = document.querySelector('.status');
        this.difficultySelect = document.getElementById('difficulty');
        this.themeSelect = document.getElementById('theme');
        this.startButton = document.getElementById('startGame');
        this.resetButton = document.getElementById('resetGame');
        this.toggleMusicButton = document.getElementById('toggleMusic');
        this.volumeSlider = document.getElementById('volumeSlider');
    
        this.themeMusic = {
            'neon-blue': new Audio('neon.mp3'),
            'neon-pink': new Audio('neon.mp3'),
            'neon-green': new Audio('neon.mp3'),
            'anime': new Audio('neon.mp3'),
            'nature': new Audio('neon.mp3'),
            'dream': new Audio('neon.mp3'),
            'cosmic': new Audio('neon.mp3')
        };
        
        // Set loop for all audio objects
        Object.values(this.themeMusic).forEach(audio => {
            audio.loop = true;
        });
        
        this.initializeGame();
    }
    
    initializeGame() {
        // Event listener to allow music playback on user interaction
        document.addEventListener('click', () => {
            if (!this.isMusicPlaying && this.bgMusic) {
                this.bgMusic.play().catch(error => {
                    console.log('Autoplay prevented:', error);
                });
                this.isMusicPlaying = true;
                this.toggleMusicButton.textContent = '🔊';
            }
        });

        // Game event listeners
        this.cells.forEach(cell => {
            cell.addEventListener('click', () => this.handleCellClick(cell));
        });

        this.startButton.addEventListener('click', () => this.startGame());
        this.resetButton.addEventListener('click', () => this.resetGame());
        this.themeSelect.addEventListener('change', () => this.changeTheme());
        this.toggleMusicButton.addEventListener('click', () => this.toggleMusic());
        this.volumeSlider.addEventListener('input', () => this.updateVolume());

        // Navigation event listeners
        this.playButton.addEventListener('click', () => this.showScreen('game'));
        this.settingsButton.addEventListener('click', () => this.showScreen('settings'));
        this.backButton.addEventListener('click', () => this.showScreen('dashboard'));
        this.exitGame.addEventListener('click', () => {
            this.resetGame();
            this.showScreen('dashboard');
        });

        this.resetGame();
        this.changeTheme();
    }
    
    showScreen(screenId) {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        this.screens[screenId].classList.add('active');
    }
    
    toggleMusic() {
        if (this.isMusicPlaying) {
            if (this.bgMusic) {
                this.bgMusic.pause();
            }
            this.toggleMusicButton.textContent = '🔈';
        } else {
            if (this.bgMusic) {
                this.bgMusic.play().catch(error => {
                    console.log('Playback prevented:', error);
                });
            }
            this.toggleMusicButton.textContent = '🔊';
        }
        this.isMusicPlaying = !this.isMusicPlaying;
    }
    
    updateVolume() {
        const volume = this.volumeSlider.value / 100;
        Object.values(this.themeMusic).forEach(audio => {
            audio.volume = volume;
        });
    }
    
    changeTheme() {
        const theme = this.themeSelect.value;
        document.body.className = `theme-${theme}`;
        
        // Stop current music if playing
        if (this.bgMusic) {
            this.bgMusic.pause();
        }
        
        // Update current music
        this.bgMusic = this.themeMusic[theme];
        
        // Set volume
        this.updateVolume();
        
        // Play if music was playing
        if (this.isMusicPlaying) {
            this.bgMusic.play().catch(error => {
                console.log('Playback prevented:', error);
            });
        }
    }
    
    startGame() {
        this.gameActive = true;
        this.difficulty = this.difficultySelect.value;
        this.status.textContent = "X's Turn";
        this.startButton.disabled = true;
    }
    
    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = false;
        this.cells.forEach(cell => {
            cell.className = 'cell';
        });
        this.status.textContent = 'Press Start to Play';
        this.startButton.disabled = false;
    }
    
    handleCellClick(cell) {
        if (!this.gameActive) return;
        
        const index = cell.dataset.index;
        if (this.board[index] === '') {
            this.makeMove(index);
            
            if (!this.checkWinner() && !this.checkDraw()) {
                setTimeout(() => this.computerMove(), 500);
            }
        }
    }
    
    makeMove(index) {
        this.board[index] = this.currentPlayer;
        const cell = this.cells[index];
        cell.classList.add(this.currentPlayer.toLowerCase());
        
        if (this.checkWinner()) {
            this.status.textContent = `${this.currentPlayer} Wins!`;
            this.gameActive = false;
            return;
        }
        
        if (this.checkDraw()) {
            this.status.textContent = "It's a Draw!";
            this.gameActive = false;
            return;
        }
        
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        this.status.textContent = `${this.currentPlayer}'s Turn`;
    }
    
    computerMove() {
        if (!this.gameActive) return;
        
        let move;
        switch (this.difficulty) {
            case 'hard':
                move = this.getBestMove();
                break;
            case 'medium':
                move = Math.random() < 0.5 ? this.getBestMove() : this.getRandomMove();
                break;
            default:
                move = this.getRandomMove();
        }
        
        this.makeMove(move);
    }
    
    getBestMove() {
        let bestScore = -Infinity;
        let bestMove;
        
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'O';
                let score = this.minimax(this.board, 0, false);
                this.board[i] = '';
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        
        return bestMove;
    }
    
    minimax(board, depth, isMaximizing) {
        const winner = this.checkWinner();
        if (winner === 'O') return 1;
        if (winner === 'X') return -1;
        if (this.checkDraw()) return 0;
        
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    bestScore = Math.max(bestScore, this.minimax(board, depth + 1, false));
                    board[i] = '';
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    bestScore = Math.min(bestScore, this.minimax(board, depth + 1, true));
                    board[i] = '';
                }
            }
            return bestScore;
        }
    }
    
    getRandomMove() {
        const emptyCells = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(cell => cell !== null);
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    checkWinner() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]            // Diagonals
        ];
        
        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                return this.board[a];
            }
        }
        
        return null;
    }
    
    checkDraw() {
        return this.board.every(cell => cell !== '');
    }
}

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    const game = new TicTacToe();
});
