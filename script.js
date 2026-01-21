/* ============================================
   WHO WANTS TO BE A MILLIONAIRE - TECH EDITION
   Complete Game Logic with Web Audio API
   ============================================ */

// ============================================
// GAME DATA
// ============================================

const PRIZES = [
  100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000
];

const QUESTIONS = [
  {q:"Who invented the World Wide Web (WWW)?", choices:["Tim Berners-Lee","Vint Cerf","Alan Turing","Charles Babbage"], a:0, explain:"Tim Berners-Lee developed WWW in 1989 at CERN."},
  {q:"Who was one of the developers behind TCP/IP?", choices:["Steve Jobs","Vint Cerf","Johnson","Jeff Bezos"], a:1, explain:"Vint Cerf (and Bob Kahn) played a key role in TCP/IP."},
  {q:"Who is often considered the father of theoretical computer science?", choices:["Alan Turing","Tim Berners-Lee","Dennis Ritchie","Grace Hopper"], a:0, explain:"Alan Turing laid the foundation with the Turing machine."},
  {q:"Who designed the 'Analytical Engine' and is called an early computer pioneer?", choices:["Charles Babbage","John von Neumann","James Watt","Bill Gates"], a:0, explain:"Charles Babbage sketched mechanical computers in the 1800s."},
  {q:"What was one of the first electronic computers called?", choices:["ENIAC","UNIVAC","MAC","IBM PC"], a:0, explain:"ENIAC (1945) is considered one of the first electronic universal computers."},
  {q:"What does HTTP stand for?", choices:["HyperText Transfer Protocol","HyperText Transmission Program","Host Transfer Protocol","Hyperlink Transfer Process"], a:0, explain:"HTTP = HyperText Transfer Protocol."},
  {q:"Which language runs in the browser to make pages dynamic?", choices:["Python","Java","JavaScript","C++"], a:2, explain:"JavaScript runs in the browser and controls interactivity."},
  {q:"What is the popular version control system called?", choices:["Photoshop","Git","Excel","Slack"], a:1, explain:"Git is the standard tool for version control."},
  {q:"Which operating system is open source?", choices:["Windows","macOS","Linux","iOS"], a:2, explain:"Linux is open source."},
  {q:"What is 'malware'?", choices:["Malicious software","Hardware","Protocol","Firmware"], a:0, explain:"Malware = malicious software."},
  {q:"Which format is commonly used to send data as key:value pairs in web apps?", choices:["XML","CSV","JSON","DOC"], a:2, explain:"JSON is lightweight and common in web exchange."},
  {q:"What does 'IP' stand for in IP address?", choices:["Internet Provider","Internal Protocol","Internet Protocol","Image Process"], a:2, explain:"IP = Internet Protocol."},
  {q:"Who created the Python programming language?", choices:["Guido van Rossum","Dennis Ritchie","Steve Jobs","Mark Zuckerberg"], a:0, explain:"Guido van Rossum created Python in 1991."},
  {q:"What does the 'ping' command do?", choices:["Modifies files","Checks network connectivity","Creates a folder","Lists files"], a:1, explain:"ping tests if a host responds and measures response time."},
  {q:"What is the main function of a 'firewall'?", choices:["Increase internet speed","Save files","Protect network from unauthorized access","Increase storage space"], a:2, explain:"Firewall protects against unauthorized access."}
];

// ============================================
// WEB AUDIO API - SOUND GENERATION
// ============================================

class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.musicEnabled = true;
    this.musicGain = null;
    this.musicOscillator = null;
    this.annoyingOscillators = [];
    this.isAnnoying = false;
    this.init();
  }

  init() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  playTone(frequency, duration, type = 'sine', volume = 0.3) {
    if (!this.audioContext) return;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  playCorrect() {
    if (!this.audioContext) return;
    const now = this.audioContext.currentTime;
    const frequencies = [523.25, 659.25, 783.99];
    frequencies.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.2, now + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.5);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.5);
    });
  }

  playWrong() {
    if (!this.audioContext) return;
    const now = this.audioContext.currentTime;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.5);
    osc.type = 'sawtooth';
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playTick() {
    if (!this.audioContext) return;
    this.playTone(800, 0.1, 'square', 0.15);
  }

  playTimeout() {
    if (!this.audioContext) return;
    const now = this.audioContext.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.frequency.value = 600;
      osc.type = 'square';
      gain.gain.setValueAtTime(0, now + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.25, now + i * 0.15 + 0.05);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.15 + 0.1);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 0.1);
    }
  }

  playWin() {
    if (!this.audioContext) return;
    const now = this.audioContext.currentTime;
    const notes = [
      {freq: 523.25, time: 0, dur: 0.2},
      {freq: 659.25, time: 0.2, dur: 0.2},
      {freq: 783.99, time: 0.4, dur: 0.2},
      {freq: 1046.50, time: 0.6, dur: 0.4},
    ];
    notes.forEach(note => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.frequency.value = note.freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0, now + note.time);
      gain.gain.linearRampToValueAtTime(0.3, now + note.time + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.dur);
      osc.start(now + note.time);
      osc.stop(now + note.time + note.dur);
    });
  }

  startBackgroundMusic() {
    if (!this.audioContext || !this.musicEnabled) return;
    try {
      this.musicGain = this.audioContext.createGain();
      this.musicGain.gain.value = 0.02; // Very faint, barely audible
      this.musicGain.connect(this.audioContext.destination);
      this.musicOscillator = this.audioContext.createOscillator();
      this.musicOscillator.type = 'sine';
      this.musicOscillator.frequency.value = 110;
      this.musicOscillator.connect(this.musicGain);
      this.musicOscillator.start();
    } catch (e) {
      console.warn('Background music failed:', e);
    }
  }

  stopBackgroundMusic() {
    if (this.musicOscillator) {
      this.musicOscillator.stop();
      this.musicOscillator = null;
    }
    this.stopAnnoyingMusic();
  }

  // Make background music louder and annoying when losing
  makeMusicAnnoying() {
    if (!this.audioContext || !this.musicGain || this.isAnnoying) return;
    
    this.isAnnoying = true;
    const now = this.audioContext.currentTime;
    
    // Increase main music volume gradually
    this.musicGain.gain.linearRampToValueAtTime(0.5, now + 1);
    
    // Change frequency to be more annoying (higher pitch, unstable)
    if (this.musicOscillator) {
      this.musicOscillator.frequency.setValueAtTime(110, now);
      this.musicOscillator.frequency.linearRampToValueAtTime(200, now + 0.5);
      this.musicOscillator.frequency.linearRampToValueAtTime(150, now + 1);
      this.musicOscillator.frequency.linearRampToValueAtTime(220, now + 1.5);
    }
    
    // Add multiple annoying oscillators with different frequencies (dissonant)
    const annoyingFreqs = [200, 250, 300, 350]; // Dissonant frequencies
    annoyingFreqs.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc.type = 'sawtooth'; // Harsher sound
      osc.frequency.value = freq;
      
      // Start quiet, get louder
      gain.gain.setValueAtTime(0, now + i * 0.2);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.2 + 0.5);
      
      // Make frequency wobble for extra annoyance
      const wobbleInterval = setInterval(() => {
        if (osc.frequency) {
          osc.frequency.setValueAtTime(freq, this.audioContext.currentTime);
          osc.frequency.linearRampToValueAtTime(freq + 20, this.audioContext.currentTime + 0.1);
          osc.frequency.linearRampToValueAtTime(freq, this.audioContext.currentTime + 0.2);
        }
      }, 200);
      
      osc.start(now + i * 0.2);
      this.annoyingOscillators.push({osc, gain, wobbleInterval});
    });
  }

  // Stop annoying music
  stopAnnoyingMusic() {
    this.isAnnoying = false;
    this.annoyingOscillators.forEach(({osc, wobbleInterval}) => {
      try {
        osc.stop();
        clearInterval(wobbleInterval);
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    this.annoyingOscillators = [];
    
    // Reset main music volume to very faint
    if (this.musicGain) {
      const now = this.audioContext ? this.audioContext.currentTime : 0;
      this.musicGain.gain.linearRampToValueAtTime(0.02, now + 0.5);
    }
    
    // Reset main music frequency
    if (this.musicOscillator && this.audioContext) {
      const now = this.audioContext.currentTime;
      this.musicOscillator.frequency.cancelScheduledValues(now);
      this.musicOscillator.frequency.setValueAtTime(110, now);
    }
  }

  // Fade out background music smoothly
  fadeOutMusic(duration = 2) {
    if (!this.audioContext || !this.musicGain) return;
    
    const now = this.audioContext.currentTime;
    
    // Fade out main music
    this.musicGain.gain.linearRampToValueAtTime(0, now + duration);
    
    // Fade out annoying oscillators if active
    this.annoyingOscillators.forEach(({gain}) => {
      gain.gain.linearRampToValueAtTime(0, now + duration);
    });
    
    // Stop all after fade
    setTimeout(() => {
      this.stopBackgroundMusic();
    }, duration * 1000);
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.startBackgroundMusic();
    } else {
      this.stopBackgroundMusic();
    }
    return this.musicEnabled;
  }
}

// ============================================
// GAME STATE
// ============================================

let gameState = {
  currentQuestion: 0,
  usedLifelines: {fifty: false, audience: false, phone: false},
  bestPrize: Number(localStorage.getItem('bestPrize') || 0),
  timerInterval: null,
  timeRemaining: 12,
  timerRunning: false,
  gameActive: false
};

const audioEngine = new AudioEngine();

// ============================================
// DOM ELEMENTS
// ============================================

const elements = {
  prizes: document.getElementById('prizes'),
  qnum: document.getElementById('qnum'),
  question: document.getElementById('question'),
  choices: Array.from(document.querySelectorAll('.choice-btn')),
  feedback: document.getElementById('feedback'),
  currentPrize: document.getElementById('currentPrize'),
  bestPrize: document.getElementById('bestPrize'),
  timerRing: document.getElementById('timer-ring'),
  timerText: document.getElementById('timer-text'),
  timerContainer: document.getElementById('timer-container'),
  card: document.getElementById('card'),
  startBtn: document.getElementById('start'),
  walkBtn: document.getElementById('walk'),
  fiftyBtn: document.getElementById('fifty'),
  audienceBtn: document.getElementById('audience'),
  phoneBtn: document.getElementById('phone'),
  musicToggle: document.getElementById('musicToggle')
};

// ============================================
// INITIALIZATION
// ============================================

function init() {
  PRIZES.forEach((prize, index) => {
    const li = document.createElement('li');
    li.id = `prize-${index}`;
    li.innerHTML = `<span>Question ${15 - index}</span><strong>${formatMoney(prize)}</strong>`;
    elements.prizes.appendChild(li);
  });

  elements.bestPrize.textContent = formatMoney(gameState.bestPrize);

  elements.startBtn.addEventListener('click', startGame);
  elements.walkBtn.addEventListener('click', walkAway);
  elements.fiftyBtn.addEventListener('click', useFifty);
  elements.audienceBtn.addEventListener('click', useAudience);
  elements.phoneBtn.addEventListener('click', usePhone);
  elements.musicToggle.addEventListener('click', toggleMusic);

  elements.choices.forEach((btn, index) => {
    btn.addEventListener('click', () => chooseAnswer(index));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

  elements.timerContainer.style.display = 'none';
}

// ============================================
// GAME FUNCTIONS
// ============================================

function formatMoney(amount) {
  return '$' + amount.toLocaleString();
}

function startGame() {
  gameState.currentQuestion = 0;
  gameState.usedLifelines = {fifty: false, audience: false, phone: false};
  gameState.gameActive = true;
  
  // Stop any annoying music from previous game
  audioEngine.stopAnnoyingMusic();
  
  [elements.fiftyBtn, elements.audienceBtn, elements.phoneBtn].forEach(btn => {
    btn.classList.remove('used');
    btn.disabled = false;
  });

  elements.feedback.textContent = '';
  elements.startBtn.style.display = 'none';
  elements.walkBtn.style.display = 'block';
  
  loadQuestion();
  highlightPrize();
  audioEngine.startBackgroundMusic();
}

function loadQuestion() {
  if (gameState.currentQuestion >= QUESTIONS.length) {
    youWin();
    return;
  }

  const question = QUESTIONS[gameState.currentQuestion];
  elements.qnum.textContent = gameState.currentQuestion + 1;
  
  elements.card.style.animation = 'none';
  setTimeout(() => {
    elements.card.style.animation = 'cardEnter 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
  }, 10);
  
  elements.question.textContent = question.q;
  
  elements.choices.forEach((btn, index) => {
    const choiceText = btn.querySelector('.choice-text');
    choiceText.textContent = question.choices[index];
    btn.classList.remove('correct', 'wrong', 'dim');
    btn.disabled = false;
    btn.style.opacity = '0';
    btn.style.transform = 'translateY(20px)';
    setTimeout(() => {
      btn.style.transition = 'all 0.3s ease';
      btn.style.opacity = '1';
      btn.style.transform = 'translateY(0)';
    }, index * 100);
  });
  
  const currentPrize = gameState.currentQuestion > 0 ? PRIZES[gameState.currentQuestion - 1] : 0;
  elements.currentPrize.textContent = formatMoney(currentPrize);
  startTimer();
}

function startTimer() {
  stopTimer();
  gameState.timeRemaining = 12;
  gameState.timerRunning = true;
  elements.timerContainer.style.display = 'block';
  updateTimerDisplay();
  
  gameState.timerInterval = setInterval(() => {
    gameState.timeRemaining--;
    updateTimerDisplay();
    if (gameState.timeRemaining <= 3 && gameState.timeRemaining > 0) {
      audioEngine.playTick();
    }
    if (gameState.timeRemaining <= 0) {
      timeOut();
    }
  }, 1000);
}

function stopTimer() {
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
  gameState.timerRunning = false;
}

function updateTimerDisplay() {
  const circumference = 2 * Math.PI * 35;
  const offset = circumference - (gameState.timeRemaining / 12) * circumference;
  elements.timerRing.style.strokeDashoffset = offset;
  elements.timerText.textContent = gameState.timeRemaining;
  elements.timerRing.classList.remove('warning', 'danger');
  elements.timerText.classList.remove('warning', 'danger');
  if (gameState.timeRemaining <= 3) {
    elements.timerRing.classList.add('danger');
    elements.timerText.classList.add('danger');
  } else if (gameState.timeRemaining <= 6) {
    elements.timerRing.classList.add('warning');
    elements.timerText.classList.add('warning');
  }
}

function timeOut() {
  stopTimer();
  audioEngine.playTimeout();
  // Make music annoying on timeout
  audioEngine.makeMusicAnnoying();
  disableChoices();
  const question = QUESTIONS[gameState.currentQuestion];
  elements.choices[question.a].classList.add('correct');
  elements.feedback.innerHTML = `⏱️ <strong>Time's up!</strong><br><small>The correct answer was: "${question.choices[question.a]}"<br>${question.explain}</small>`;
  endGameLose();
}

function chooseAnswer(choiceIndex) {
  if (!gameState.timerRunning || !gameState.gameActive) return;
  stopTimer();
  disableChoices();
  const question = QUESTIONS[gameState.currentQuestion];
  const isCorrect = choiceIndex === question.a;
  
  if (isCorrect) {
    elements.choices[choiceIndex].classList.add('correct');
    audioEngine.playCorrect();
    elements.feedback.innerHTML = `✅ <strong>Correct!</strong><br><small>${question.explain}</small>`;
    setTimeout(() => {
      gameState.currentQuestion++;
      updateBestPrize();
      if (gameState.currentQuestion >= QUESTIONS.length) {
        youWin();
      } else {
        loadQuestion();
      }
    }, 2000);
  } else {
    elements.choices[choiceIndex].classList.add('wrong');
    elements.choices[question.a].classList.add('correct');
    audioEngine.playWrong();
    // Make music annoying immediately on wrong answer
    audioEngine.makeMusicAnnoying();
    elements.feedback.innerHTML = `❌ <strong>Wrong!</strong> The correct answer was: "${question.choices[question.a]}"<br><small>${question.explain}</small>`;
    endGameLose();
  }
}

function disableChoices() {
  elements.choices.forEach(btn => btn.disabled = true);
}

function useFifty() {
  if (gameState.usedLifelines.fifty || !gameState.gameActive) return;
  gameState.usedLifelines.fifty = true;
  elements.fiftyBtn.classList.add('used');
  elements.fiftyBtn.disabled = true;
  const question = QUESTIONS[gameState.currentQuestion];
  const wrongIndices = [];
  elements.choices.forEach((btn, index) => {
    if (index !== question.a) wrongIndices.push(index);
  });
  shuffleArray(wrongIndices);
  let removed = 0;
  wrongIndices.forEach((index, i) => {
    if (removed < 2) {
      setTimeout(() => {
        const btn = elements.choices[index];
        btn.classList.add('dim');
        btn.disabled = true;
        btn.style.animation = 'fadeOut 0.5s ease-out';
      }, i * 200);
      removed++;
    }
  });
  elements.feedback.textContent = '50:50 used! Two wrong answers removed.';
}

function useAudience() {
  if (gameState.usedLifelines.audience || !gameState.gameActive) return;
  gameState.usedLifelines.audience = true;
  elements.audienceBtn.classList.add('used');
  elements.audienceBtn.disabled = true;
  const question = QUESTIONS[gameState.currentQuestion];
  const baseCorrect = gameState.currentQuestion < 5 ? 75 : (gameState.currentQuestion < 10 ? 55 : 40);
  const correctPercent = Math.max(10, baseCorrect + randomInt(-10, 10));
  const rest = 100 - correctPercent;
  const otherIndices = [0, 1, 2, 3].filter(i => i !== question.a);
  const distribution = randomSplit(rest, otherIndices.length);
  let result = 'Audience poll results:\n';
  result += `${question.choices[question.a]}: ${correctPercent}%\n`;
  otherIndices.forEach((index, i) => {
    result += `${question.choices[index]}: ${distribution[i]}%\n`;
  });
  elements.feedback.textContent = result;
}

function usePhone() {
  if (gameState.usedLifelines.phone || !gameState.gameActive) return;
  gameState.usedLifelines.phone = true;
  elements.phoneBtn.classList.add('used');
  elements.phoneBtn.disabled = true;
  const question = QUESTIONS[gameState.currentQuestion];
  const prob = gameState.currentQuestion < 5 ? 0.9 : (gameState.currentQuestion < 10 ? 0.7 : 0.45);
  const isCorrect = Math.random() < prob;
  if (isCorrect) {
    elements.feedback.innerHTML = `📞 Friend says: "I'm confident it's <strong>${question.choices[question.a]}</strong>!"`;
  } else {
    const wrongIndices = [0, 1, 2, 3].filter(i => i !== question.a);
    const pick = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
    elements.feedback.innerHTML = `📞 Friend says: "I think it might be <strong>${question.choices[pick]}</strong>... but I'm not sure."`;
  }
}

function walkAway() {
  if (!gameState.gameActive) return;
  stopTimer();
  const taken = gameState.currentQuestion > 0 ? PRIZES[gameState.currentQuestion - 1] : 0;
  elements.feedback.innerHTML = `💰 <strong>You walked away!</strong><br><small>You take home: ${formatMoney(taken)}</small>`;
  updateBestPrize(taken);
  disableChoices();
  gameState.gameActive = false;
  elements.startBtn.style.display = 'block';
  elements.walkBtn.style.display = 'none';
}

function endGameLose() {
  // Make background music annoying and loud
  audioEngine.makeMusicAnnoying();
  
  let safePrize = 0;
  if (gameState.currentQuestion >= 10) {
    safePrize = PRIZES[9];
  } else if (gameState.currentQuestion >= 5) {
    safePrize = PRIZES[4];
  }
  setTimeout(() => {
    elements.feedback.innerHTML += `<br><br>💰 <strong>Safety net prize: ${formatMoney(safePrize)}</strong>`;
    updateBestPrize(safePrize);
    gameState.gameActive = false;
    elements.startBtn.style.display = 'block';
    elements.walkBtn.style.display = 'none';
  }, 1500);
}

function youWin() {
  stopTimer();
  audioEngine.playWin();
  // Fade out background music smoothly
  audioEngine.fadeOutMusic(2);
  const finalPrize = PRIZES[PRIZES.length - 1];
  elements.feedback.innerHTML = `🎉 <strong>CONGRATULATIONS!</strong><br><small>You won ${formatMoney(finalPrize)}!</small>`;
  updateBestPrize(finalPrize);
  disableChoices();
  gameState.gameActive = false;
  triggerConfetti();
  elements.startBtn.style.display = 'block';
  elements.walkBtn.style.display = 'none';
}

function highlightPrize() {
  document.querySelectorAll('#prizes li').forEach(li => li.classList.remove('active'));
  if (gameState.currentQuestion > 0) {
    const activeIndex = gameState.currentQuestion - 1;
    const activePrize = document.getElementById(`prize-${activeIndex}`);
    if (activePrize) {
      activePrize.classList.add('active');
      activePrize.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

function updateBestPrize(prize) {
  const currentPrize = prize !== undefined ? prize : (gameState.currentQuestion > 0 ? PRIZES[gameState.currentQuestion - 1] : 0);
  if (currentPrize > gameState.bestPrize) {
    gameState.bestPrize = currentPrize;
    localStorage.setItem('bestPrize', gameState.bestPrize);
    elements.bestPrize.textContent = formatMoney(gameState.bestPrize);
  }
}

function triggerConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#ffff00', '#00ffff', '#00ff88', '#ff00ff', '#0088ff', '#ff8800'];
  for (let i = 0; i < 200; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
      confetti.style.animationDelay = Math.random() * 0.5 + 's';
      confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
      container.appendChild(confetti);
      setTimeout(() => confetti.remove(), 5000);
    }, i * 15);
  }
  setTimeout(() => { container.innerHTML = ''; }, 6000);
}

function toggleMusic() {
  const enabled = audioEngine.toggleMusic();
  const toggleText = elements.musicToggle.querySelector('.toggle-text');
  toggleText.textContent = `MUSIC: ${enabled ? 'ON' : 'OFF'}`;
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomSplit(total, parts) {
  const cuts = [];
  for (let i = 0; i < parts - 1; i++) cuts.push(Math.random());
  cuts.sort();
  const result = [];
  let prev = 0;
  for (let i = 0; i < parts - 1; i++) {
    const val = Math.round(total * (cuts[i] - prev));
    result.push(val);
    prev = cuts[i];
  }
  result.push(total - result.reduce((sum, x) => sum + x, 0));
  return result;
}

document.addEventListener('DOMContentLoaded', () => {
  init();
  elements.walkBtn.style.display = 'none';
  document.addEventListener('click', () => {
    if (audioEngine.audioContext && audioEngine.audioContext.state === 'suspended') {
      audioEngine.audioContext.resume();
    }
  }, { once: true });
});
