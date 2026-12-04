(() => {
  'use strict';

  const CONFIG = {
    TOTAL_QUESTIONS: 12,
    TIME_LIMIT: 15,
    BASE_POINTS: 100,
    TIME_BONUS_PER_SEC: 10,
    STREAK_STEP_BONUS: 25,
    MAX_STREAK_BONUS: 125,
    RING_CIRCUMFERENCE: 2 * Math.PI * 24,
    SOUND_STORAGE_KEY: 'bba_sound_enabled',
    VICTORY_THRESHOLD: 0.65,
  };

  const MODE_META = {
    'en-es': {
      badge: 'EN → ES',
      label: 'Inglés a Español',
    },
    'es-en': {
      badge: 'ES → EN',
      label: 'Español a Inglés',
    },
  };

  /**
   * Banco curado de 24 preguntas (12 EN→ES y 12 ES→EN) para nivel High School.
   * Cada modo equilibra 6 expresiones idiomáticas y 6 términos de vocabulario académico.
   */
  const QUESTION_BANK = {
    'en-es': [
      {
        id: 'en-idiom-1',
        category: 'idiom',
        prompt: 'Sit on the fence',
        context: '“During the student council debate, Maya decided to sit on the fence until hearing both proposals.”',
        options: [
          'Mantenerse neutral sin tomar partido',
          'Defender una postura de forma agresiva',
          'Abandonar una discusión antes de tiempo',
          'Cambiar de opinión por presión grupal',
        ],
        answer: 'Mantenerse neutral sin tomar partido',
        explanation: '“Sit on the fence” significa evitar comprometerse con un bando o decisión cuando hay dos posturas opuestas.',
      },
      {
        id: 'en-idiom-2',
        category: 'idiom',
        prompt: 'Burn the midnight oil',
        context: '“We had to burn the midnight oil to polish our AP Biology lab report before Friday.”',
        options: [
          'Trabajar o estudiar hasta muy tarde en la noche',
          'Desperdiciar recursos por falta de planeación',
          'Entregar un proyecto antes de la fecha límite',
          'Repetir un experimento desde cero',
        ],
        answer: 'Trabajar o estudiar hasta muy tarde en la noche',
        explanation: 'Proviene de las antiguas lámparas de aceite: alude a quedarse despierto hasta altas horas estudiando o trabajando.',
      },
      {
        id: 'en-idiom-3',
        category: 'idiom',
        prompt: "Play devil's advocate",
        context: '“Let me play devil’s advocate for a moment to test how solid our thesis really is.”',
        options: [
          'Argumentar en contra para poner a prueba una idea',
          'Sabotear el trabajo de un compañero en secreto',
          'Aceptar cualquier argumento sin cuestionarlo',
          'Justificar una falta disciplinaria con excusas',
        ],
        answer: 'Argumentar en contra para poner a prueba una idea',
        explanation: '“Play devil’s advocate” consiste en adoptar una postura contraria —incluso sin creerla— para fortalecer un debate.',
      },
      {
        id: 'en-idiom-4',
        category: 'idiom',
        prompt: 'Read between the lines',
        context: '“If you read between the lines of the editorial, you will notice subtle criticism of the policy.”',
        options: [
          'Captar un significado implícito o no dicho directamente',
          'Leer un texto rápidamente buscando fechas clave',
          'Resumir un ensayo párrafo por párrafo',
          'Memorizar citas textuales para un examen',
        ],
        answer: 'Captar un significado implícito o no dicho directamente',
        explanation: 'Significa inferir la intención oculta o el mensaje subyacente más allá de las palabras literales.',
      },
      {
        id: 'en-idiom-5',
        category: 'idiom',
        prompt: 'A blessing in disguise',
        context: '“Missing the early bus turned out to be a blessing in disguise because the seminar was postponed.”',
        options: [
          'Algo que parece negativo al inicio, pero resulta favorable',
          'Una recompensa inesperada por un esfuerzo previo',
          'Un problema pequeño que oculta una crisis mayor',
          'Una promesa ambigua difícil de cumplir',
        ],
        answer: 'Algo que parece negativo al inicio, pero resulta favorable',
        explanation: 'Describe un contratiempo inicial que termina trayendo un beneficio imprevisto (“no hay mal que por bien no venga”).',
      },
      {
        id: 'en-idiom-6',
        category: 'idiom',
        prompt: 'Cut corners',
        context: '“If the team cuts corners on data verification, the entire research paper loses credibility.”',
        options: [
          'Hacer algo rápido sacrificando calidad o rigor',
          'Reducir la extensión de un texto sin perder sentido',
          'Dividir las tareas equitativamente en un equipo',
          'Encontrar una solución creativa e innovadora',
        ],
        answer: 'Hacer algo rápido sacrificando calidad o rigor',
        explanation: '“Cut corners” significa saltarse pasos importantes para ahorrar tiempo o dinero, afectando el resultado final.',
      },
      {
        id: 'en-acad-1',
        category: 'academic',
        prompt: 'Ubiquitous',
        context: '“Algorithmic recommendations have become ubiquitous across modern digital platforms.”',
        options: [
          'Omnipresente; que aparece en todas partes',
          'Obsoleto; que cayó en desuso técnico',
          'Controversial; que genera rechazo inmediato',
          'Exclusivo; limitado a un grupo reducido',
        ],
        answer: 'Omnipresente; que aparece en todas partes',
        explanation: '“Ubiquitous” (ubicuo) describe algo que parece estar presente simultáneamente en todo lugar o contexto.',
      },
      {
        id: 'en-acad-2',
        category: 'academic',
        prompt: 'Mitigate',
        context: '“Coastal wetlands help mitigate the impact of seasonal flooding on nearby cities.”',
        options: [
          'Atenuar o reducir la gravedad de un efecto',
          'Acelerar un proceso natural inevitable',
          'Medir con precisión estadística un fenómeno',
          'Transferir una responsabilidad a terceros',
        ],
        answer: 'Atenuar o reducir la gravedad de un efecto',
        explanation: '“Mitigate” (mitigar) significa hacer que algo dañino, severo o doloroso sea menos intenso.',
      },
      {
        id: 'en-acad-3',
        category: 'academic',
        prompt: 'Corroborate',
        context: '“Two independent archival letters corroborate the historian’s hypothesis.”',
        options: [
          'Confirmar o respaldar con nueva evidencia',
          'Refutar por completo una teoría previa',
          'Redactar en colaboración con otro autor',
          'Simplificar una explicación compleja',
        ],
        answer: 'Confirmar o respaldar con nueva evidencia',
        explanation: '“Corroborate” (corroborar) implica aportar pruebas o testimonios que validan una afirmación existente.',
      },
      {
        id: 'en-acad-4',
        category: 'academic',
        prompt: 'Ambiguous',
        context: '“The survey question was too ambiguous, leading students to interpret it in opposite ways.”',
        options: [
          'Abierto a más de una interpretación; impreciso',
          'Extremadamente detallado y técnico',
          'Coherente con los datos experimentales',
          'Irrefutable desde el punto de vista lógico',
        ],
        answer: 'Abierto a más de una interpretación; impreciso',
        explanation: 'Algo “ambiguous” (ambiguo) carece de un único sentido claro y puede entenderse de varias formas.',
      },
      {
        id: 'en-acad-5',
        category: 'academic',
        prompt: 'Pragmatic',
        context: '“Rather than chasing an ideal model, the committee adopted a pragmatic approach to the budget.”',
        options: [
          'Práctico y orientado a resultados reales',
          'Basado únicamente en supuestos teóricos',
          'Rígido ante cualquier cambio de plan',
          'Impulsivo y carente de análisis previo',
        ],
        answer: 'Práctico y orientado a resultados reales',
        explanation: '“Pragmatic” (pragmático) se refiere a evaluar las situaciones según su viabilidad y consecuencias concretas.',
      },
      {
        id: 'en-acad-6',
        category: 'academic',
        prompt: 'Ephemeral',
        context: '“Social media trends are often ephemeral, peaking within hours and vanishing by the next week.”',
        options: [
          'Pasajero o de muy corta duración',
          'Trascendental para generaciones futuras',
          'Repetitivo de manera cíclica y constante',
          'Difícil de observar sin instrumentos',
        ],
        answer: 'Pasajero o de muy corta duración',
        explanation: '“Ephemeral” (efímero) describe aquello que dura muy poco tiempo antes de desaparecer.',
      },
    ],
    'es-en': [
      {
        id: 'es-idiom-1',
        category: 'idiom',
        prompt: 'Estar entre la espada y la pared',
        context: '“Al tener dos exámenes finales a la misma hora, el estudiante estaba entre la espada y la pared.”',
        options: [
          'Between a rock and a hard place',
          'On the tip of one’s tongue',
          'Out of the blue',
          'Under the weather',
        ],
        answer: 'Between a rock and a hard place',
        explanation: '“Between a rock and a hard place” expresa encontrarse atrapado ante dos opciones igualmente difíciles.',
      },
      {
        id: 'es-idiom-2',
        category: 'idiom',
        prompt: 'Ir al grano',
        context: '“Nos quedan cinco minutos de presentación; por favor, ve al grano con las conclusiones.”',
        options: [
          'Get straight to the point',
          'Beat around the bush',
          'Pull someone’s leg',
          'Spill the beans',
        ],
        answer: 'Get straight to the point',
        explanation: '“Get straight to the point” significa abordar el asunto central sin rodeos (“beat around the bush” es lo opuesto).',
      },
      {
        id: 'es-idiom-3',
        category: 'idiom',
        prompt: 'No tener pelos en la lengua',
        context: '“La tutora no tuvo pelos en la lengua al señalar los fallos metodológicos del borrador.”',
        options: [
          'Not mince words',
          'Bite one’s tongue',
          'Keep an eye on',
          'Break the ice',
        ],
        answer: 'Not mince words',
        explanation: '“Not mince words” significa hablar con total franqueza y sin suavizar la crítica.',
      },
      {
        id: 'es-idiom-4',
        category: 'idiom',
        prompt: 'Tirar la toalla',
        context: '“Aunque el primer prototipo falló en la feria de ciencias, el grupo se negó a tirar la toalla.”',
        options: [
          'Throw in the towel',
          'Hit the sack',
          'Call it a day',
          'Jump the gun',
        ],
        answer: 'Throw in the towel',
        explanation: 'Proviene del boxeo: “throw in the towel” equivale a rendirse o darse por vencido ante una dificultad.',
      },
      {
        id: 'es-idiom-5',
        category: 'idiom',
        prompt: 'Dar en el clavo',
        context: '“Tu análisis sobre la causa económica del conflicto dio justo en el clavo.”',
        options: [
          'Hit the nail on the head',
          'Miss the boat',
          'Bark up the wrong tree',
          'Cost an arm and a leg',
        ],
        answer: 'Hit the nail on the head',
        explanation: '“Hit the nail on the head” describe acertar con exactitud en el diagnóstico o explicación de algo.',
      },
      {
        id: 'es-idiom-6',
        category: 'idiom',
        prompt: 'Pensar fuera de la caja',
        context: '“El reto de robótica exige pensar fuera de la caja para optimizar el peso del chasis.”',
        options: [
          'Think outside the box',
          'Go back to the drawing board',
          'See eye to eye',
          'Go with the flow',
        ],
        answer: 'Think outside the box',
        explanation: '“Think outside the box” alude a idear soluciones originales rompiendo esquemas convencionales.',
      },
      {
        id: 'es-acad-1',
        category: 'academic',
        prompt: 'Elocuente',
        context: '“Su discurso de graduación fue tan elocuente que conmovió a toda la audiencia.”',
        options: [
          'Eloquent',
          'Reluctant',
          'Redundant',
          'Indifferent',
        ],
        answer: 'Eloquent',
        explanation: '“Eloquent” describe la capacidad de expresarse con fluidez, claridad y poder persuasivo.',
      },
      {
        id: 'es-acad-2',
        category: 'academic',
        prompt: 'Exhaustivo',
        context: '“El laboratorio realizó un análisis exhaustivo de todas las muestras recolectadas.”',
        options: [
          'Comprehensive',
          'Exhausted',
          'Tentative',
          'Superficial',
        ],
        answer: 'Comprehensive',
        explanation: 'Cuidado con el falso amigo “exhausted” (agotado); en contexto académico, “exhaustivo” equivale a “comprehensive” o “thorough”.',
      },
      {
        id: 'es-acad-3',
        category: 'academic',
        prompt: 'Discrepar',
        context: '“Dos investigadores pueden discrepar en su interpretación sin invalidar los datos base.”',
        options: [
          'Disagree',
          'Disclose',
          'Disperse',
          'Disregard',
        ],
        answer: 'Disagree',
        explanation: '“Discrepar” significa no coincidir con una opinión o criterio; su equivalente directo en inglés es “disagree” (o “differ”).',
      },
      {
        id: 'es-acad-4',
        category: 'academic',
        prompt: 'Intrínseco',
        context: '“La curiosidad científica es un valor intrínseco del aprendizaje por indagación.”',
        options: [
          'Intrinsic',
          'Extrinsic',
          'Intricate',
          'Incidental',
        ],
        answer: 'Intrinsic',
        explanation: '“Intrinsic” refiere a aquello que pertenece a la esencia misma de algo, independiente de factores externos.',
      },
      {
        id: 'es-acad-5',
        category: 'academic',
        prompt: 'Paradigma',
        context: '“La computación cuántica plantea un nuevo paradigma en el cifrado de información.”',
        options: [
          'Paradigm',
          'Paradox',
          'Parameter',
          'Precedent',
        ],
        answer: 'Paradigm',
        explanation: '“Paradigm” designa un modelo, patrón o marco teórico dominante dentro de una disciplina.',
      },
      {
        id: 'es-acad-6',
        category: 'academic',
        prompt: 'Resiliencia',
        context: '“La resiliencia ecológica permite que un bosque se recupere tras un incendio.”',
        options: [
          'Resilience',
          'Reluctance',
          'Resonance',
          'Relevance',
        ],
        answer: 'Resilience',
        explanation: '“Resilience” es la capacidad de un sistema o persona para adaptarse y recuperarse frente a la adversidad.',
      },
    ],
  };

  function readSoundPreference() {
    try {
      const saved = window.localStorage.getItem(CONFIG.SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  }

  function saveSoundPreference(enabled) {
    try {
      window.localStorage.setItem(CONFIG.SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  const state = {
    mode: 'en-es',
    deck: [],
    currentIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    categoryHits: { idiom: 0, academic: 0 },
    timeLeft: CONFIG.TIME_LIMIT,
    timerId: null,
    locked: false,
    soundEnabled: readSoundPreference(),
  };

  const elements = {
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundIconOn: document.getElementById('sound-icon-on'),
    soundIconOff: document.getElementById('sound-icon-off'),
    soundToggleLabel: document.getElementById('sound-toggle-label'),

    startScreen: document.getElementById('start-screen'),
    quizScreen: document.getElementById('quiz-screen'),
    resultScreen: document.getElementById('result-screen'),

    modeCards: Array.from(document.querySelectorAll('.mode-card')),
    startBtn: document.getElementById('start-btn'),

    questionCounter: document.getElementById('question-counter'),
    modeBadge: document.getElementById('mode-badge'),
    progressFill: document.getElementById('progress-fill'),
    scoreValue: document.getElementById('score-value'),
    streakPill: document.getElementById('streak-pill'),
    streakValue: document.getElementById('streak-value'),
    timerBox: document.getElementById('timer-box'),
    timerProgress: document.getElementById('timer-progress'),
    timerValue: document.getElementById('timer-value'),

    categoryBadge: document.getElementById('category-badge'),
    questionPrompt: document.getElementById('question-prompt'),
    questionContext: document.getElementById('question-context'),
    optionsGrid: document.getElementById('options-grid'),

    feedbackBox: document.getElementById('feedback-box'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackPoints: document.getElementById('feedback-points'),
    feedbackExplanation: document.getElementById('feedback-explanation'),
    nextBtn: document.getElementById('next-btn'),

    resultRankBadge: document.getElementById('result-rank-badge'),
    resultTitle: document.getElementById('result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    finalScore: document.getElementById('final-score'),
    finalCorrect: document.getElementById('final-correct'),
    finalAccuracy: document.getElementById('final-accuracy'),
    finalBestStreak: document.getElementById('final-best-streak'),
    finalIdioms: document.getElementById('final-idioms'),
    finalAcademic: document.getElementById('final-academic'),
    restartBtn: document.getElementById('restart-btn'),
    changeModeBtn: document.getElementById('change-mode-btn'),
  };

  const SoundEngine = (() => {
    let audioCtx = null;

    function ensureContext() {
      if (typeof window === 'undefined') return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone({
      frequency,
      endFrequency = null,
      duration = 0.16,
      type = 'sine',
      volume = 0.14,
      delay = 0,
      filterFreq = null,
    }) {
      if (!state.soundEnabled) return;
      const ctx = ensureContext();
      if (!ctx) return;

      const startTime = ctx.currentTime + delay;
      const endTime = startTime + duration;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, startTime);
      if (endFrequency !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), endTime);
      }

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

      if (filterFreq !== null && typeof ctx.createBiquadFilter === 'function') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, startTime);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(endTime + 0.02);
    }

    function playCorrect(streak) {
      playTone({ frequency: 523.25, duration: 0.12, type: 'triangle', volume: 0.13, delay: 0 });
      playTone({ frequency: 659.25, duration: 0.14, type: 'triangle', volume: 0.14, delay: 0.07 });
      playTone({ frequency: 783.99, duration: 0.22, type: 'sine', volume: 0.15, delay: 0.14 });
      if (streak >= 3) {
        playTone({ frequency: 1046.5, duration: 0.24, type: 'sine', volume: 0.1, delay: 0.2 });
      }
    }

    function playIncorrect() {
      playTone({
        frequency: 233.08,
        endFrequency: 146.83,
        duration: 0.26,
        type: 'sawtooth',
        volume: 0.12,
        delay: 0,
        filterFreq: 680,
      });
      playTone({
        frequency: 174.61,
        endFrequency: 130.81,
        duration: 0.22,
        type: 'triangle',
        volume: 0.1,
        delay: 0.08,
      });
    }

    function playTimeout() {
      playTone({
        frequency: 440,
        duration: 0.12,
        type: 'square',
        volume: 0.09,
        delay: 0,
        filterFreq: 950,
      });
      playTone({
        frequency: 311.13,
        endFrequency: 261.63,
        duration: 0.24,
        type: 'square',
        volume: 0.09,
        delay: 0.15,
        filterFreq: 850,
      });
    }

    function playVictory() {
      const notes = [
        { frequency: 523.25, duration: 0.14, delay: 0 },
        { frequency: 659.25, duration: 0.14, delay: 0.1 },
        { frequency: 783.99, duration: 0.16, delay: 0.2 },
        { frequency: 1046.5, duration: 0.42, delay: 0.31 },
      ];
      notes.forEach((note) => {
        playTone({
          frequency: note.frequency,
          duration: note.duration,
          type: 'triangle',
          volume: 0.15,
          delay: note.delay,
        });
      });
      playTone({ frequency: 523.25, duration: 0.42, type: 'sine', volume: 0.09, delay: 0.31 });
      playTone({ frequency: 783.99, duration: 0.42, type: 'sine', volume: 0.09, delay: 0.31 });
    }

    function playRoundEnd() {
      playTone({ frequency: 392, duration: 0.16, type: 'sine', volume: 0.11, delay: 0 });
      playTone({ frequency: 493.88, duration: 0.24, type: 'sine', volume: 0.11, delay: 0.12 });
    }

    function playTogglePing() {
      playTone({ frequency: 659.25, duration: 0.09, type: 'sine', volume: 0.1, delay: 0 });
    }

    return {
      ensureContext,
      playCorrect,
      playIncorrect,
      playTimeout,
      playVictory,
      playRoundEnd,
      playTogglePing,
    };
  })();

  function updateSoundToggleUI() {
    const enabled = state.soundEnabled;
    const labelText = enabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido';

    elements.soundToggleBtn.classList.toggle('is-muted', !enabled);
    elements.soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    elements.soundToggleBtn.setAttribute('aria-label', labelText);
    elements.soundToggleBtn.setAttribute('title', labelText);
    elements.soundIconOn.hidden = !enabled;
    elements.soundIconOff.hidden = enabled;
    elements.soundToggleLabel.textContent = enabled ? 'Sonido' : 'Silencio';
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    saveSoundPreference(state.soundEnabled);
    updateSoundToggleUI();
    if (state.soundEnabled) {
      SoundEngine.playTogglePing();
    }
  }

  function shuffleArray(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function switchScreen(target) {
    const screens = [elements.startScreen, elements.quizScreen, elements.resultScreen];
    screens.forEach((screen) => {
      const isTarget = screen === target;
      screen.hidden = !isTarget;
      screen.classList.toggle('screen--active', isTarget);
    });
  }

  function selectMode(mode) {
    if (!MODE_META[mode]) return;
    state.mode = mode;

    elements.modeCards.forEach((card) => {
      const active = card.dataset.mode === mode;
      card.classList.toggle('is-selected', active);
      card.setAttribute('aria-checked', String(active));
    });
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function renderTimer() {
    const ratio = Math.max(0, state.timeLeft) / CONFIG.TIME_LIMIT;
    const offset = CONFIG.RING_CIRCUMFERENCE * (1 - ratio);

    elements.timerValue.textContent = String(state.timeLeft);
    elements.timerProgress.style.strokeDasharray = String(CONFIG.RING_CIRCUMFERENCE);
    elements.timerProgress.style.strokeDashoffset = String(offset);

    elements.timerBox.classList.toggle('is-warning', state.timeLeft <= 7 && state.timeLeft > 4);
    elements.timerBox.classList.toggle('is-danger', state.timeLeft <= 4);
  }

  function startTimer() {
    stopTimer();
    state.timeLeft = CONFIG.TIME_LIMIT;
    renderTimer();

    state.timerId = window.setInterval(() => {
      state.timeLeft -= 1;
      renderTimer();

      if (state.timeLeft <= 0) {
        stopTimer();
        handleTimeout();
      }
    }, 1000);
  }

  function updateHud() {
    const total = state.deck.length;
    const currentNumber = state.currentIndex + 1;
    const progressPercent = (currentNumber / total) * 100;

    elements.questionCounter.textContent = `Pregunta ${currentNumber} / ${total}`;
    elements.modeBadge.textContent = MODE_META[state.mode].badge;
    elements.progressFill.style.width = `${progressPercent}%`;
    elements.scoreValue.textContent = String(state.score);
    elements.streakValue.textContent = String(state.streak);
    elements.streakPill.classList.toggle('is-hot', state.streak >= 2);
  }

  function calculatePoints(secondsRemaining, currentStreak) {
    const timeBonus = Math.max(0, secondsRemaining) * CONFIG.TIME_BONUS_PER_SEC;
    const streakBonus = Math.min(
      Math.max(0, currentStreak - 1) * CONFIG.STREAK_STEP_BONUS,
      CONFIG.MAX_STREAK_BONUS
    );
    return CONFIG.BASE_POINTS + timeBonus + streakBonus;
  }

  function renderQuestion() {
    const question = state.deck[state.currentIndex];
    state.locked = false;

    updateHud();

    const isAcademic = question.category === 'academic';
    elements.categoryBadge.textContent = isAcademic ? 'Academic Vocab' : 'Idiom';
    elements.categoryBadge.classList.toggle('category-badge--academic', isAcademic);

    elements.questionPrompt.textContent = question.prompt;
    elements.questionContext.textContent = question.context;

    elements.feedbackBox.hidden = true;
    elements.feedbackBox.classList.remove('is-correct', 'is-incorrect');

    const shuffledOptions = shuffleArray(question.options);
    elements.optionsGrid.innerHTML = '';

    shuffledOptions.forEach((optionText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.option = optionText;

      const keyBadge = document.createElement('span');
      keyBadge.className = 'option-btn__key';
      keyBadge.textContent = String(idx + 1);

      const textSpan = document.createElement('span');
      textSpan.className = 'option-btn__text';
      textSpan.textContent = optionText;

      btn.append(keyBadge, textSpan);
      btn.addEventListener('click', () => handleAnswer(optionText, btn));
      elements.optionsGrid.appendChild(btn);
    });

    startTimer();
  }

  function lockAndHighlightOptions(question, clickedBtn, isCorrect) {
    const buttons = Array.from(elements.optionsGrid.querySelectorAll('.option-btn'));
    buttons.forEach((btn) => {
      btn.disabled = true;
      const optionValue = btn.dataset.option;

      if (optionValue === question.answer) {
        btn.classList.add('is-correct');
      } else if (btn === clickedBtn && !isCorrect) {
        btn.classList.add('is-incorrect');
      } else {
        btn.classList.add('is-dimmed');
      }
    });
  }

  function showFeedback(status, earnedPoints, explanation) {
    const isLast = state.currentIndex === state.deck.length - 1;
    const isCorrect = status === 'correct';

    elements.feedbackBox.classList.remove('is-correct', 'is-incorrect');
    elements.feedbackBox.classList.add(isCorrect ? 'is-correct' : 'is-incorrect');

    if (status === 'correct') {
      elements.feedbackTitle.textContent = '✓ ¡Correcto!';
      elements.feedbackPoints.textContent = `+${earnedPoints} pts`;
    } else if (status === 'timeout') {
      elements.feedbackTitle.textContent = '⏱ ¡Tiempo agotado!';
      elements.feedbackPoints.textContent = '+0 pts · Racha reiniciada';
    } else {
      elements.feedbackTitle.textContent = '✕ Respuesta incorrecta';
      elements.feedbackPoints.textContent = '+0 pts · Racha reiniciada';
    }

    elements.feedbackExplanation.textContent = explanation;
    elements.nextBtn.textContent = isLast ? 'Ver resultados →' : 'Siguiente pregunta →';
    elements.feedbackBox.hidden = false;
  }

  function handleAnswer(selectedOption, clickedBtn) {
    if (state.locked) return;
    state.locked = true;
    stopTimer();

    const question = state.deck[state.currentIndex];
    const isCorrect = selectedOption === question.answer;
    let earnedPoints = 0;

    if (isCorrect) {
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.correctCount += 1;
      state.categoryHits[question.category] += 1;

      earnedPoints = calculatePoints(state.timeLeft, state.streak);
      state.score += earnedPoints;
      SoundEngine.playCorrect(state.streak);
    } else {
      state.streak = 0;
      SoundEngine.playIncorrect();
    }

    updateHud();
    lockAndHighlightOptions(question, clickedBtn, isCorrect);
    showFeedback(isCorrect ? 'correct' : 'incorrect', earnedPoints, question.explanation);
  }

  function handleTimeout() {
    if (state.locked) return;
    state.locked = true;
    state.streak = 0;

    const question = state.deck[state.currentIndex];
    updateHud();
    lockAndHighlightOptions(question, null, false);
    SoundEngine.playTimeout();
    showFeedback('timeout', 0, question.explanation);
  }

  function getPerformanceTier(correctCount, total) {
    const ratio = correctCount / total;
    if (ratio >= 0.9) {
      return {
        badge: 'Bilingual Grandmaster',
        title: '¡Dominio Bilingüe Sobresaliente!',
        subtitle: 'Tu precisión con idioms y léxico académico está lista para retos universitarios.',
      };
    }
    if (ratio >= 0.65) {
      return {
        badge: 'Academic Scholar',
        title: '¡Excelente Desempeño!',
        subtitle: 'Tienes una base sólida; unas rondas más perfeccionarán tu velocidad bajo presión.',
      };
    }
    return {
      badge: 'Rising Challenger',
      title: '¡Buen Entrenamiento!',
      subtitle: 'Cada explicación suma a tu repertorio bilingüe. Inténtalo de nuevo para superar tu marca.',
    };
  }

  function renderResults() {
    const total = state.deck.length;
    const accuracy = Math.round((state.correctCount / total) * 100);
    const tier = getPerformanceTier(state.correctCount, total);

    elements.resultRankBadge.textContent = `${tier.badge} · ${MODE_META[state.mode].badge}`;
    elements.resultTitle.textContent = tier.title;
    elements.resultSubtitle.textContent = tier.subtitle;

    elements.finalScore.textContent = String(state.score);
    elements.finalCorrect.textContent = `${state.correctCount} / ${total}`;
    elements.finalAccuracy.textContent = `${accuracy}% de precisión`;
    elements.finalBestStreak.textContent = `🔥 ${state.bestStreak}`;
    elements.finalIdioms.textContent = `${state.categoryHits.idiom} / 6`;
    elements.finalAcademic.textContent = `${state.categoryHits.academic} / 6`;

    switchScreen(elements.resultScreen);

    if (state.correctCount / total >= CONFIG.VICTORY_THRESHOLD) {
      SoundEngine.playVictory();
    } else {
      SoundEngine.playRoundEnd();
    }
  }

  function advanceQuestion() {
    if (state.currentIndex + 1 < state.deck.length) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      renderResults();
    }
  }

  function startGame() {
    stopTimer();
    SoundEngine.ensureContext();
    const sourceBank = QUESTION_BANK[state.mode] || QUESTION_BANK['en-es'];

    state.deck = shuffleArray(sourceBank).slice(0, CONFIG.TOTAL_QUESTIONS);
    state.currentIndex = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.correctCount = 0;
    state.categoryHits = { idiom: 0, academic: 0 };
    state.locked = false;

    switchScreen(elements.quizScreen);
    renderQuestion();
  }

  function returnToStart() {
    stopTimer();
    switchScreen(elements.startScreen);
  }

  function handleKeydown(event) {
    if (elements.quizScreen.hidden) return;

    if (!state.locked && ['1', '2', '3', '4'].includes(event.key)) {
      const optionIndex = Number(event.key) - 1;
      const buttons = elements.optionsGrid.querySelectorAll('.option-btn');
      if (buttons[optionIndex]) {
        buttons[optionIndex].click();
      }
      return;
    }

    if (state.locked && event.key === 'Enter') {
      if (document.activeElement === elements.nextBtn) return;
      event.preventDefault();
      advanceQuestion();
    }
  }

  function init() {
    updateSoundToggleUI();
    elements.soundToggleBtn.addEventListener('click', toggleSound);

    elements.modeCards.forEach((card) => {
      card.addEventListener('click', () => selectMode(card.dataset.mode));
    });

    elements.startBtn.addEventListener('click', startGame);
    elements.nextBtn.addEventListener('click', advanceQuestion);
    elements.restartBtn.addEventListener('click', startGame);
    elements.changeModeBtn.addEventListener('click', returnToStart);
    document.addEventListener('keydown', handleKeydown);
  }

  init();
})();
