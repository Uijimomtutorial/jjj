// 단어 학습 플래시 카드 앱
class FlashCardApp {
    constructor() {
        this.currentWords = [
            {word: "apple", meaning: "사과"},
            {word: "book", meaning: "책"},
            {word: "cat", meaning: "고양이"},
            {word: "dog", meaning: "강아지"},
            {word: "elephant", meaning: "코끼리"}
        ];
        this.currentIndex = 0;
        this.score = 0;
        this.startTime = null;
        this.sessionId = null;
        this.currentWord = null;
        this.currentChoices = [];
        
        this.init();
    }

    init() {
        // DOM이 로드될 때까지 기다렸다가 초기화
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupEventListeners();
                this.loadStats();
            });
        } else {
            this.setupEventListeners();
            this.loadStats();
        }
    }

    setupEventListeners() {
        console.log('이벤트 리스너 설정 중...');
        
        const startBtn = document.getElementById('startBtn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log('출발 버튼 클릭됨!');
                this.startStudy();
            });
            console.log('출발 버튼 이벤트 리스너 등록됨');
        } else {
            console.error('출발 버튼을 찾을 수 없음!');
        }
        
        const viewScoresBtn = document.getElementById('viewScoresBtn');
        if (viewScoresBtn) {
            viewScoresBtn.addEventListener('click', () => this.showHistory());
        }
        
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextWord());
        }
        
        const restartBtn = document.getElementById('restartBtn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.startStudy());
        }
        
        const mainMenuBtn = document.getElementById('mainMenuBtn');
        if (mainMenuBtn) {
            mainMenuBtn.addEventListener('click', () => this.showStartScreen());
        }
        
        const backToMainBtn = document.getElementById('backToMainBtn');
        if (backToMainBtn) {
            backToMainBtn.addEventListener('click', () => this.showStartScreen());
        }
    }

    showScreen(screenId) {
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.classList.remove('active');
        });
        
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }

    showStartScreen() {
        this.showScreen('startScreen');
        this.loadStats();
    }

    loadStats() {
        const totalWords = this.currentWords.length;
        
        const totalWordsEl = document.getElementById('totalWords');
        if (totalWordsEl) {
            totalWordsEl.innerHTML = `<i class="fas fa-book-open"></i> 단어친구: ${totalWords}명`;
        }
        
        const todayScoreEl = document.getElementById('todayScore');
        if (todayScoreEl) {
            todayScoreEl.innerHTML = `<i class="fas fa-star"></i> 오늘 점수: 0점`;
        }
    }

    startStudy() {
        console.log('학습 시작!');
        
        this.shuffleArray(this.currentWords);
        this.currentWords = this.currentWords.slice(0, 3); // 3개만 선택 (테스트용)
        this.currentIndex = 0;
        this.score = 0;
        this.startTime = new Date();
        this.sessionId = Date.now().toString();
        
        this.showScreen('studyScreen');
        this.showCurrentWord();
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    showCurrentWord() {
        if (this.currentIndex >= this.currentWords.length) {
            this.showResult();
            return;
        }

        this.currentWord = this.currentWords[this.currentIndex];
        console.log('현재 단어:', this.currentWord.word);
        
        const wordCard = document.getElementById('currentWord');
        if (wordCard) {
            wordCard.textContent = this.currentWord.word;
        }
        
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn) {
            nextBtn.style.display = 'none';
        }
        
        this.updateProgress();
        this.generateChoices();
    }

    updateProgress() {
        const progress = ((this.currentIndex + 1) / this.currentWords.length) * 100;
        
        const progressEl = document.getElementById('progress');
        if (progressEl) {
            progressEl.style.width = progress + '%';
        }
        
        const progressText = document.getElementById('progressText');
        if (progressText) {
            progressText.textContent = `${this.currentIndex + 1} / ${this.currentWords.length}`;
        }
    }

    generateChoices() {
        const choicesContainer = document.getElementById('choices');
        if (!choicesContainer) return;
        
        choicesContainer.innerHTML = '';
        
        const correctChoice = {
            word: this.currentWord.word,
            meaning: this.currentWord.meaning,
            isCorrect: true
        };
        
        const wrongChoices = [];
        const otherWords = this.currentWords.filter(word => word.word !== this.currentWord.word);
        
        for (let i = 0; i < 3 && i < otherWords.length; i++) {
            const randomIndex = Math.floor(Math.random() * otherWords.length);
            const wrongWord = otherWords[randomIndex];
            wrongChoices.push({
                word: wrongWord.word,
                meaning: wrongWord.meaning,
                isCorrect: false
            });
            otherWords.splice(randomIndex, 1);
        }
        
        this.currentChoices = [correctChoice, ...wrongChoices];
        this.shuffleArray(this.currentChoices);
        
        this.currentChoices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.textContent = choice.meaning;
            button.addEventListener('click', () => this.selectAnswer(index));
            choicesContainer.appendChild(button);
        });
    }

    selectAnswer(selectedIndex) {
        const selectedChoice = this.currentChoices[selectedIndex];
        const isCorrect = selectedChoice.isCorrect;
        
        if (isCorrect) {
            this.score++;
            console.log('정답! 점수:', this.score);
        } else {
            console.log('오답!');
        }
        
        const choiceBtns = document.querySelectorAll('.choice-btn');
        choiceBtns.forEach(btn => {
            btn.disabled = true;
        });
        
        const selectedBtn = choiceBtns[selectedIndex];
        if (selectedBtn) {
            selectedBtn.classList.add(isCorrect ? 'correct' : 'incorrect');
        }
        
        choiceBtns.forEach((btn, index) => {
            if (this.currentChoices[index].isCorrect) {
                btn.classList.add('correct');
            }
        });
        
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn) {
            nextBtn.style.display = 'block';
        }
    }

    nextWord() {
        this.currentIndex++;
        this.showCurrentWord();
    }

    showResult() {
        const endTime = new Date();
        const duration = Math.floor((endTime - this.startTime) / 1000);
        const accuracy = Math.round((this.score / this.currentWords.length) * 100);
        
        console.log('학습 완료! 정확도:', accuracy + '%');
        
        const finalScore = document.getElementById('finalScore');
        if (finalScore) {
            finalScore.textContent = `${accuracy}%`;
        }
        
        const studyTime = document.getElementById('studyTime');
        if (studyTime) {
            studyTime.textContent = `${Math.floor(duration / 60)}분 ${duration % 60}초`;
        }
        
        const correctCount = document.getElementById('correctCount');
        if (correctCount) {
            correctCount.textContent = `${this.score}/${this.currentWords.length}`;
        }
        
        this.showScreen('resultScreen');
        this.loadStats();
    }

    showHistory() {
        const historyList = document.getElementById('historyList');
        if (historyList) {
            historyList.innerHTML = '<div class="no-history">아직 학습 기록이 없어요! 🌈</div>';
        }
        this.showScreen('historyScreen');
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM 로드 완료, 앱 초기화 중...');
    new FlashCardApp();
});