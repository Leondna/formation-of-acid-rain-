const screens = [...document.querySelectorAll('.screen')];
const progressFill = document.getElementById('progressFill');
const screenNumber = document.getElementById('screenNumber');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const restartBtn = document.getElementById('restartBtn');

let currentScreen = 0;

const state = {
  sourceFactory: false,
  sourceCar: false,
  sunlight: false,
  naturalPhCorrect: false,
  rain: false,
  acidPhCorrect: false,
  damage: new Set(),
  quiz: {}
};

const naturalPhInput = document.getElementById('naturalPhInput');
const checkNaturalPhBtn = document.getElementById('checkNaturalPhBtn');
const naturalPhFeedback = document.getElementById('naturalPhFeedback');
const acidPhInput = document.getElementById('acidPhInput');
const checkAcidPhBtn = document.getElementById('checkAcidPhBtn');
const acidPhFeedback = document.getElementById('acidPhFeedback');
const acidPhQuestion = document.getElementById('acidPhQuestion');
const cloudHotspot = document.getElementById('cloudHotspot');

const buttons = {
  toScreen2: document.getElementById('toScreen2'),
  toScreen3: document.getElementById('toScreen3'),
  toScreen4: document.getElementById('toScreen4'),
  toScreen5: document.getElementById('toScreen5')
};

function showScreen(index) {
  currentScreen = Math.max(0, Math.min(index, screens.length - 1));
  screens.forEach((screen, i) => screen.classList.toggle('active', i === currentScreen));
  progressFill.style.width = `${((currentScreen + 1) / screens.length) * 100}%`;
  screenNumber.textContent = currentScreen + 1;
  prevBtn.disabled = currentScreen === 0;
  nextBtn.disabled = !canAdvance(currentScreen);
  nextBtn.textContent = currentScreen === screens.length - 1 ? 'Finish' : 'Next';
}

function canAdvance(screenIndex) {
  if (screenIndex === 0) return state.sourceFactory && state.sourceCar;
  if (screenIndex === 1) return state.sunlight;
  if (screenIndex === 2) return state.rain && state.acidPhCorrect;
  if (screenIndex === 3) return state.damage.size >= 4;
  return true;
}

function updateAdvanceButtons() {
  nextBtn.disabled = !canAdvance(currentScreen);
  if (state.sourceFactory && state.sourceCar) buttons.toScreen2.disabled = false;
  if (state.sunlight) buttons.toScreen3.disabled = false;
  if (state.rain && state.acidPhCorrect) buttons.toScreen4.disabled = false;
  if (state.damage.size >= 4) buttons.toScreen5.disabled = false;
}


function isWithinTolerance(value, target, tolerance = 0.15) {
  return Number.isFinite(value) && Math.abs(value - target) <= tolerance;
}

function setFeedback(el, message, type) {
  el.textContent = message;
  el.classList.remove('correct', 'wrong');
  if (type) el.classList.add(type);
}

function unlockCloudIfReady() {
  cloudHotspot.classList.toggle('locked', !state.naturalPhCorrect || state.rain);
  const label = cloudHotspot.querySelector('.hotspot-label');
  if (!state.naturalPhCorrect && !state.rain) {
    label.textContent = 'Click cloud';
  } else if (!state.rain) {
    label.textContent = 'Click cloud';
  } else {
    label.textContent = 'Rain started';
  }
}

function attachHotspot(el, fn) {
  el.addEventListener('click', fn);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  });
}

attachHotspot(document.getElementById('factoryHotspot'), () => {
  state.sourceFactory = true;
  document.getElementById('so2Bubble').classList.remove('hidden');
  const info = document.getElementById('factoryInfo');
  info.classList.remove('muted');
  info.classList.add('revealed');
  updateAdvanceButtons();
});

attachHotspot(document.getElementById('carHotspot'), () => {
  state.sourceCar = true;
  document.getElementById('noxBubble').classList.remove('hidden');
  const info = document.getElementById('carInfo');
  info.classList.remove('muted');
  info.classList.add('revealed');
  updateAdvanceButtons();
});

attachHotspot(document.getElementById('sunlightBtn'), () => {
  if (state.sunlight) return;
  state.sunlight = true;
  document.getElementById('reactionFlash').classList.remove('hidden');
  document.getElementById('so3Tag').classList.remove('hidden');
  document.getElementById('sunlightBtn').classList.remove('pulse');
  updateAdvanceButtons();
});

checkNaturalPhBtn.addEventListener('click', () => {
  const value = parseFloat(naturalPhInput.value);
  if (Number.isFinite(value) && value >= 5.5 && value <= 5.8) {
    state.naturalPhCorrect = true;
    naturalPhInput.disabled = true;
    checkNaturalPhBtn.disabled = true;
    setFeedback(naturalPhFeedback, 'Correct. Natural rain is slightly acidic due to the presence of carbonic acid.', 'correct');
  } else {
    setFeedback(naturalPhFeedback, 'Not quite. In this lesson, accept a pH from 5.5 to 5.8 for natural rainwater.', 'wrong');
  }
  unlockCloudIfReady();
  updateAdvanceButtons();
});

acidPhInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    checkAcidPhBtn.click();
  }
});

naturalPhInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    checkNaturalPhBtn.click();
  }
});

checkAcidPhBtn.addEventListener('click', () => {
  const value = parseFloat(acidPhInput.value);
  if (!state.rain) {
    setFeedback(acidPhFeedback, 'Click the cloud first, then answer this question.', 'wrong');
    return;
  }
  if (Number.isFinite(value) && value >= 4.1 && value <= 4.4) {
    state.acidPhCorrect = true;
    acidPhInput.disabled = true;
    checkAcidPhBtn.disabled = true;
    setFeedback(acidPhFeedback, 'Correct.', 'correct');
  } else {
    setFeedback(acidPhFeedback, 'Try again. For this lesson, accept a pH from 4.1 to 4.4.', 'wrong');
  }
  updateAdvanceButtons();
});

function makeRain() {
  const raindrops = document.getElementById('raindrops');
  raindrops.innerHTML = '';
  for (let i = 0; i < 24; i += 1) {
    const drop = document.createElement('div');
    drop.className = 'droplet';
    drop.style.left = `${8 + Math.random() * 84}%`;
    drop.style.animationDelay = `${Math.random() * 0.9}s`;
    drop.style.opacity = 0.9;
    raindrops.appendChild(drop);
  }
}

attachHotspot(cloudHotspot, () => {
  if (!state.naturalPhCorrect) {
    setFeedback(naturalPhFeedback, 'Enter the natural rainwater pH correctly before clicking the cloud.', 'wrong');
    unlockCloudIfReady();
    return;
  }
  if (state.rain) return;
  state.rain = true;
  makeRain();
  document.getElementById('acidCards').classList.remove('hidden');
  acidPhQuestion.classList.remove('hidden');
  document.getElementById('waterLabel').textContent = 'Acid rain forms';
  document.getElementById('phReadout').textContent = 'pH 4.0 (acid rain)';
  document.getElementById('phMarker').style.left = '16%';
  setFeedback(acidPhFeedback, 'Now key in the pH of the acid rain to unlock the next screen.', null);
  unlockCloudIfReady();
  updateAdvanceButtons();
});

const damageLog = document.getElementById('damageLog');
const damageMessages = {
  statue: 'Acid rain reacts with marble and limestone, so statues slowly wear away and crack.',
  metal: 'Acid rain speeds up corrosion, so metal surfaces and structures can weaken over time.',
  tree: 'Acid rain can damage leaves and make it harder for plants to stay healthy.',
  pond: 'Acid rain can lower the pH of lakes and ponds, which harms fish and other living things.'
};

function addDamageEntry(key, message) {
  if (!state.damage.has(key)) {
    state.damage.add(key);
    if (damageLog.querySelector('.log-placeholder')) {
      damageLog.innerHTML = '';
    }
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = message;
    damageLog.appendChild(entry);
  }
  updateAdvanceButtons();
}

attachHotspot(document.getElementById('statueHotspot'), () => {
  document.querySelector('.crack-1').classList.remove('hidden');
  document.querySelector('.crack-2').classList.remove('hidden');
  addDamageEntry('statue', damageMessages.statue);
});

attachHotspot(document.getElementById('metalHotspot'), () => {
  document.querySelector('.rust-1').classList.remove('hidden');
  document.querySelector('.rust-2').classList.remove('hidden');
  addDamageEntry('metal', damageMessages.metal);
});

attachHotspot(document.getElementById('treeHotspot'), () => {
  document.querySelector('.leaf-1').classList.remove('hidden');
  document.querySelector('.leaf-2').classList.remove('hidden');
  addDamageEntry('tree', damageMessages.tree);
});

attachHotspot(document.getElementById('pondHotspot'), () => {
  document.querySelector('.fish-1').style.transform = 'rotate(180deg)';
  document.querySelector('.fish-2').style.transform = 'rotate(180deg)';
  addDamageEntry('pond', damageMessages.pond);
});

buttons.toScreen2.addEventListener('click', () => showScreen(1));
buttons.toScreen3.addEventListener('click', () => showScreen(2));
buttons.toScreen4.addEventListener('click', () => showScreen(3));
buttons.toScreen5.addEventListener('click', () => showScreen(4));

prevBtn.addEventListener('click', () => showScreen(currentScreen - 1));
nextBtn.addEventListener('click', () => {
  if (currentScreen === screens.length - 1) return;
  if (canAdvance(currentScreen)) showScreen(currentScreen + 1);
});

restartBtn.addEventListener('click', () => window.location.reload());

const questionAnswered = new Set();

function handleQuizAnswer(group, btn) {
  if (!group || !btn) return;
  const isCorrect = btn.dataset.correct === 'true';
  [...group.querySelectorAll('.option-btn')].forEach((option) => {
    option.classList.remove('correct', 'wrong');
    if (option === btn) {
      option.classList.add(isCorrect ? 'correct' : 'wrong');
    }
  });
  state.quiz[group.dataset.question] = isCorrect ? 1 : 0;
  questionAnswered.add(group.dataset.question);
  updateScore();
}

document.querySelectorAll('.options').forEach((group) => {
  group.addEventListener('click', (e) => {
    const btn = e.target.closest('.option-btn');
    handleQuizAnswer(group, btn);
  });
});

document.querySelectorAll('.option-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const group = e.currentTarget.closest('.options');
    handleQuizAnswer(group, e.currentTarget);
  });
});

function updateScore() {
  const score = Object.values(state.quiz).reduce((a, b) => a + b, 0);
  document.getElementById('scoreText').textContent = `Score: ${score} / 3`;
  const finalMessage = document.getElementById('finalMessage');
  if (questionAnswered.size < 3) {
    finalMessage.textContent = 'Keep going. Science detectives do not stop at one clue.';
  } else if (score === 3) {
    finalMessage.textContent = 'Excellent. You have completed the acid rain journey.';
  } else if (score === 2) {
    finalMessage.textContent = 'Nice work. One more polish and you are sparkling like lab glassware.';
  } else {
    finalMessage.textContent = 'Good effort. Revisit the screens and try again like a true atmosphere investigator.';
  }
}

unlockCloudIfReady();
showScreen(0);
updateAdvanceButtons();
