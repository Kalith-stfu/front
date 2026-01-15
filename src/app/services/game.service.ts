import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface GameState {
  currentWord: string;
  guessedLetters: Set<string>;
  wrongGuesses: number;
  maxWrongGuesses: number;
  gameStatus: 'playing' | 'won' | 'lost';
  displayWord: string;
}

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private readonly WORDS = [
    'КОМПЬЮТЕР',
    'ПРОГРАММИРОВАНИЕ',
    'АЛГОРИТМ',
    'ФУНКЦИЯ',
    'ПЕРЕМЕННАЯ',
    'ЦИКЛ',
    'МАССИВ',
    'ОБЪЕКТ',
    'КЛАСС',
    'ИНТЕРФЕЙС',
    'АЛГОРИТМ',
    'СТРУКТУРА',
    'МОДУЛЬ',
    'ПАКЕТ',
    'БИБЛИОТЕКА'
  ];

  private readonly MAX_WRONG_GUESSES = 7;

  private gameState$ = new BehaviorSubject<GameState>({
    currentWord: '',
    guessedLetters: new Set(),
    wrongGuesses: 0,
    maxWrongGuesses: this.MAX_WRONG_GUESSES,
    gameStatus: 'playing',
    displayWord: ''
  });

  constructor() {
    this.startNewGame();
  }

  getGameState(): Observable<GameState> {
    return this.gameState$.asObservable();
  }

  getCurrentGameState(): GameState {
    return this.gameState$.value;
  }

  startNewGame(): void {
    const randomWord = this.WORDS[Math.floor(Math.random() * this.WORDS.length)];
    const newState: GameState = {
      currentWord: randomWord,
      guessedLetters: new Set(),
      wrongGuesses: 0,
      maxWrongGuesses: this.MAX_WRONG_GUESSES,
      gameStatus: 'playing',
      displayWord: '_'.repeat(randomWord.length)
    };
    this.gameState$.next(newState);
  }

  guessLetter(letter: string): boolean {
    const currentState = this.gameState$.value;

    if (currentState.gameStatus !== 'playing' ||
        currentState.guessedLetters.has(letter)) {
      return false;
    }

    const newGuessedLetters = new Set(currentState.guessedLetters);
    newGuessedLetters.add(letter);

    let wrongGuesses = currentState.wrongGuesses;
    let displayWord = '';

    if (currentState.currentWord.includes(letter)) {
      // Правильная буква
      displayWord = currentState.currentWord
        .split('')
        .map((char, index) => newGuessedLetters.has(char) ? char : '_')
        .join('');
    } else {
      // Неправильная буква
      wrongGuesses++;
      displayWord = currentState.displayWord;
    }

    let gameStatus: 'playing' | 'won' | 'lost' = 'playing';

    if (displayWord === currentState.currentWord) {
      gameStatus = 'won';
    } else if (wrongGuesses >= this.MAX_WRONG_GUESSES) {
      gameStatus = 'lost';
      displayWord = currentState.currentWord; // Показываем слово при проигрыше
    }

    const newState: GameState = {
      ...currentState,
      guessedLetters: newGuessedLetters,
      wrongGuesses,
      gameStatus,
      displayWord
    };

    this.gameState$.next(newState);
    return true;
  }

  isLetterGuessed(letter: string): boolean {
    return this.gameState$.value.guessedLetters.has(letter);
  }

  isGameOver(): boolean {
    const status = this.gameState$.value.gameStatus;
    return status === 'won' || status === 'lost';
  }

  getRemainingGuesses(): number {
    return this.MAX_WRONG_GUESSES - this.gameState$.value.wrongGuesses;
  }
}