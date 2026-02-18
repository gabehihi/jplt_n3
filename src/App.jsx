import { useState, useEffect } from 'react'
import words from './data/words.json'

const CIRCLE_NUMBERS = ['①', '②', '③', '④']

function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function generateQuestions() {
  const picked = shuffle(words).slice(0, 10)

  return picked.map((word) => {
    const samePosWords = words.filter(
      (w) => w.pos === word.pos && w.id !== word.id
    )
    const wrongOptions = shuffle(samePosWords)
      .slice(0, 3)
      .map((w) => w.meaning_ko)

    const options = shuffle([word.meaning_ko, ...wrongOptions])
    const correctIndex = options.indexOf(word.meaning_ko)

    return {
      word,
      options,
      correctIndex,
      selectedIndex: null,
      isCorrect: null,
    }
  })
}

function App() {
  const [phase, setPhase] = useState('start')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [questions, setQuestions] = useState([])
  const [animKey, setAnimKey] = useState(0)
  const [displayScore, setDisplayScore] = useState(0)

  useEffect(() => {
    if (phase !== 'result') return
    setDisplayScore(0)
    let current = 0
    const interval = setInterval(() => {
      current++
      setDisplayScore(current)
      if (current >= score) clearInterval(interval)
    }, 120)
    return () => clearInterval(interval)
  }, [phase, score])

  const handleStart = () => {
    setQuestions(generateQuestions())
    setCurrentQuestion(0)
    setScore(0)
    setAnimKey((k) => k + 1)
    setPhase('quiz')
  }

  const handleSelect = (selectedIndex) => {
    const current = questions[currentQuestion]
    const isCorrect = selectedIndex === current.correctIndex

    const updated = [...questions]
    updated[currentQuestion] = {
      ...current,
      selectedIndex,
      isCorrect,
    }
    setQuestions(updated)

    if (isCorrect) setScore((s) => s + 1)
    setPhase('feedback')
  }

  const handleNext = () => {
    if (currentQuestion + 1 < 10) {
      setCurrentQuestion((q) => q + 1)
      setAnimKey((k) => k + 1)
      setPhase('quiz')
    } else {
      setPhase('result')
    }
  }

  // --- Start ---
  if (phase === 'start') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 px-4 safe-pb">
        <div className="max-w-md w-full flex flex-col items-center">
          <div className="mb-10 text-center animate-fade-in-up">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-indigo-600 tracking-tight mb-3">
              日本語単語クイズ
            </h1>
            <p className="text-lg sm:text-xl text-slate-500 font-medium">
              JLPT N3 단어 마스터
            </p>
          </div>

          <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
              퀴즈 규칙
            </h2>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-slate-700">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-bold">10</span>
                <span>총 <strong>10문제</strong> 출제</span>
              </li>
              <li className="flex items-center gap-3 text-slate-700">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-bold">4</span>
                <span><strong>4지선다</strong> 객관식</span>
              </li>
              <li className="flex items-center gap-3 text-slate-700">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg">あ</span>
                <span>일본어 단어의 <strong>한국어 뜻</strong> 맞추기</span>
              </li>
            </ul>
          </div>

          <button
            onClick={handleStart}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-indigo-200 btn-press animate-fade-in-up"
            style={{ animationDelay: '0.2s' }}
          >
            퀴즈 시작
          </button>
        </div>
      </div>
    )
  }

  // --- Quiz ---
  if (phase === 'quiz') {
    const q = questions[currentQuestion]
    const progress = ((currentQuestion) / 10) * 100
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100 px-4 safe-pt safe-pb">
        <div className="max-w-md w-full mx-auto flex flex-col flex-1 min-h-0">

          {/* 상단 진행 표시 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-500">
                {currentQuestion + 1} / 10
              </span>
              <span className="text-sm font-semibold text-indigo-600">
                {score}점
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* 문제 영역 */}
          <div key={animKey} className="flex-1 flex flex-col items-center justify-center mb-6 min-h-0 animate-scale-in">
            <p className="text-5xl font-extrabold text-slate-800 mb-2 tracking-tight">
              {q.word.kanji}
            </p>
            <p className="text-lg text-slate-400">
              （{q.word.hiragana}）
            </p>
          </div>

          {/* 선지 영역 */}
          <div key={`opts-${animKey}`} className="flex flex-col gap-3 pb-4">
            {q.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                className="flex items-center gap-3 w-full min-h-[52px] px-4 py-3 bg-white border border-slate-200 rounded-xl text-left hover:border-indigo-400 hover:bg-indigo-50 active:bg-indigo-100 transition-colors shadow-sm btn-press animate-fade-in"
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <span className="text-indigo-400 text-lg flex-shrink-0">{CIRCLE_NUMBERS[i]}</span>
                <span className="text-slate-700 font-medium">{option}</span>
              </button>
            ))}
          </div>

        </div>
      </div>
    )
  }

  // --- Feedback ---
  if (phase === 'feedback') {
    const q = questions[currentQuestion]
    const progress = ((currentQuestion + 1) / 10) * 100
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100 px-4 safe-pt safe-pb">
        <div className="max-w-md w-full mx-auto flex flex-col flex-1 min-h-0">

          {/* 상단 진행 표시 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-500">
                {currentQuestion + 1} / 10
              </span>
              <span className="text-sm font-semibold text-indigo-600">
                {score}점
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* 문제 영역 */}
          <div className="flex-1 flex flex-col items-center justify-center mb-6 min-h-0">
            <p className="text-5xl font-extrabold text-slate-800 mb-2 tracking-tight">
              {q.word.kanji}
            </p>
            <p className="text-lg text-slate-400">
              （{q.word.hiragana}）
            </p>
          </div>

          {/* 선지 영역 — 피드백 */}
          <div className="flex flex-col gap-3 mb-4">
            {q.options.map((option, i) => {
              const isSelected = i === q.selectedIndex
              const isCorrectOption = i === q.correctIndex

              let style = 'bg-slate-50 border-slate-200 opacity-50'
              let icon = <span className="text-slate-300 text-lg flex-shrink-0">{CIRCLE_NUMBERS[i]}</span>
              let textStyle = 'text-slate-400 font-medium'
              let badge = null

              if (isCorrectOption) {
                style = 'bg-emerald-50 border-emerald-400 opacity-100'
                icon = <span className="text-emerald-500 text-lg flex-shrink-0">✅</span>
                textStyle = 'text-emerald-700 font-semibold'
                badge = <span className="ml-auto text-xs font-bold text-emerald-500 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 flex-shrink-0">정답</span>
              }

              if (isSelected && !q.isCorrect) {
                style = 'bg-red-50 border-red-400 opacity-100'
                icon = <span className="text-red-500 text-lg flex-shrink-0">❌</span>
                textStyle = 'text-red-700 font-semibold'
                badge = null
              }

              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 w-full min-h-[52px] px-4 py-3 border rounded-xl transition-all duration-300 shadow-sm ${style}`}
                >
                  {icon}
                  <span className={`${textStyle} truncate`}>{option}</span>
                  {badge}
                </div>
              )
            })}
          </div>

          {/* 다음 문제 버튼 */}
          <button
            onClick={handleNext}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-indigo-200 btn-press animate-fade-in"
            style={{ animationDelay: '0.15s' }}
          >
            {currentQuestion + 1 < 10 ? '다음 문제' : '결과 보기'}
          </button>

        </div>
      </div>
    )
  }

  // --- Result ---
  if (phase === 'result') {
    const displayPct = displayScore * 10
    const circumference = 2 * Math.PI * 54
    const strokeOffset = circumference - (circumference * displayPct) / 100

    let emoji, message
    if (score === 10)     { emoji = '🎉'; message = '완벽해요!' }
    else if (score >= 8)  { emoji = '👏'; message = '훌륭해요!' }
    else if (score >= 6)  { emoji = '💪'; message = '잘했어요!' }
    else if (score >= 4)  { emoji = '📚'; message = '조금 더 노력해봐요!' }
    else                  { emoji = '🔥'; message = '다시 도전해봐요!' }

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100 px-4 safe-pt safe-pb">
        <div className="max-w-md w-full mx-auto flex flex-col">

          {/* 점수 표시 영역 */}
          <div className="flex flex-col items-center mb-8 animate-scale-in">
            <div className="relative w-36 h-36 mb-4">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="54" fill="none"
                  stroke={score >= 6 ? '#6366f1' : '#f43f5e'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  style={{ transition: 'stroke-dashoffset 0.4s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-slate-800">{displayScore} / 10</span>
                <span className="text-sm text-slate-400 font-medium">{displayPct}%</span>
              </div>
            </div>
            <p className="text-4xl mb-1 animate-count-pop" style={{ animationDelay: '0.4s' }}>{emoji}</p>
            <p className="text-xl font-bold text-slate-700 animate-fade-in" style={{ animationDelay: '0.5s' }}>{message}</p>
          </div>

          {/* 단어 복습표 */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
            <div className="px-4 py-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">단어 복습</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {questions.map((q, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3 px-4 py-3 animate-fade-in ${
                    q.isCorrect ? 'bg-emerald-50/60' : 'bg-red-50/60'
                  }`}
                  style={{ animationDelay: `${0.3 + i * 0.06}s` }}
                >
                  <span className="flex-shrink-0 text-lg">
                    {q.isCorrect ? '⭕' : '❌'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-bold text-slate-800">{q.word.kanji}</span>
                      <span className="text-sm text-slate-400">{q.word.hiragana}</span>
                    </div>
                    <p className="text-sm text-slate-500 truncate">{q.word.meaning_ko}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 다시 풀기 버튼 */}
          <button
            onClick={handleStart}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-indigo-200 btn-press animate-fade-in"
            style={{ animationDelay: '0.9s' }}
          >
            다시 풀기
          </button>

        </div>
      </div>
    )
  }
}

export default App
