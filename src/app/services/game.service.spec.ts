import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { GameService, GameState } from './game.service';

describe('GameService', () => {
  let service: GameService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GameService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should initialize with a random word', async () => {
      const initialState = await firstValueFrom(service.getGameState());
      expect(initialState.currentWord).toBeDefined();
      expect(initialState.currentWord.length).toBeGreaterThan(0);
      expect(initialState.guessedLetters.size).toBe(0);
      expect(initialState.wrongGuesses).toBe(0);
      expect(initialState.gameStatus).toBe('playing');
    });

    it('should create display word with underscores', async () => {
      const initialState = await firstValueFrom(service.getGameState());
      expect(initialState.displayWord).toBe('_'.repeat(initialState.currentWord.length));
    });
  });

  describe('startNewGame', () => {
    it('should reset game state', async () => {
      // Make some guesses first
      service.guessLetter('А');
      service.guessLetter('Б');

      // Start new game
      service.startNewGame();

      const newState = await firstValueFrom(service.getGameState());
      expect(newState.guessedLetters.size).toBe(0);
      expect(newState.wrongGuesses).toBe(0);
      expect(newState.gameStatus).toBe('playing');
    });
  });

  describe('guessLetter', () => {
    it('should accept correct letter guess', async () => {
      const initialState = service.getCurrentGameState();
      const firstLetter = initialState.currentWord[0];

      const result = service.guessLetter(firstLetter);
      expect(result).toBe(true);

      const newState = await firstValueFrom(service.getGameState());
      expect(newState.guessedLetters.has(firstLetter)).toBe(true);
      expect(newState.displayWord[0]).toBe(firstLetter);
    });

    it('should accept wrong letter guess', async () => {
      // Find a letter that is definitely NOT in the current word
      const currentWord = service.getCurrentGameState().currentWord;
      const wrongLetter = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('').find(letter => !currentWord.includes(letter))!;

      const result = service.guessLetter(wrongLetter);
      expect(result).toBe(true);

      const newState = await firstValueFrom(service.getGameState());
      expect(newState.guessedLetters.has(wrongLetter)).toBe(true);
      expect(newState.wrongGuesses).toBe(1);
    });

    it('should reject duplicate letter guess', async () => {
      const initialState = service.getCurrentGameState();
      const firstLetter = initialState.currentWord[0];

      service.guessLetter(firstLetter);
      const result = service.guessLetter(firstLetter);

      expect(result).toBe(false);
    });

    it('should win game when all letters are guessed', async () => {
      const currentWord = service.getCurrentGameState().currentWord;
      const uniqueLetters = new Set(currentWord.split(''));

      // Guess all letters
      uniqueLetters.forEach(letter => {
        service.guessLetter(letter);
      });

      const finalState = await firstValueFrom(service.getGameState());
      expect(finalState.gameStatus).toBe('won');
      expect(finalState.displayWord).toBe(currentWord);
    });

    it('should lose game after max wrong guesses', async () => {
      // Use letters that are guaranteed not to be in the current word
      const currentWord = service.getCurrentGameState().currentWord;
      const allLetters = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');

      // Find 7 letters that are NOT in the current word
      const wrongLetters = allLetters.filter(letter => !currentWord.includes(letter)).slice(0, 7);

      // Make maximum wrong guesses
      wrongLetters.forEach(letter => {
        service.guessLetter(letter);
      });

      const finalState = await firstValueFrom(service.getGameState());
      expect(finalState.gameStatus).toBe('lost');
      expect(finalState.wrongGuesses).toBe(7);
      expect(finalState.displayWord).toBe(finalState.currentWord);
    });
  });

  describe('isLetterGuessed', () => {
    it('should return true for guessed letters', () => {
      service.guessLetter('А');
      expect(service.isLetterGuessed('А')).toBe(true);
    });

    it('should return false for unguessed letters', () => {
      expect(service.isLetterGuessed('А')).toBe(false);
    });
  });

  describe('isGameOver', () => {
    it('should return false during playing', () => {
      expect(service.isGameOver()).toBe(false);
    });

    it('should return true when won', () => {
      const currentWord = service.getCurrentGameState().currentWord;
      const uniqueLetters = new Set(currentWord.split(''));

      uniqueLetters.forEach(letter => {
        service.guessLetter(letter);
      });

      expect(service.isGameOver()).toBe(true);
    });

    it('should return true when lost', async () => {
      // Find 7 letters that are NOT in the current word
      const currentWord = service.getCurrentGameState().currentWord;
      const allLetters = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');
      const wrongLetters = allLetters.filter(letter => !currentWord.includes(letter)).slice(0, 7);

      // Make maximum wrong guesses
      wrongLetters.forEach(letter => {
        service.guessLetter(letter);
      });

      // Wait for state update
      const finalState = await firstValueFrom(service.getGameState());
      expect(finalState.gameStatus).toBe('lost');
      expect(service.isGameOver()).toBe(true);
    });
  });

  describe('getRemainingGuesses', () => {
    it('should return max guesses initially', () => {
      expect(service.getRemainingGuesses()).toBe(7);
    });

    it('should decrease with wrong guesses', () => {
      // Find a letter that is definitely NOT in the current word
      const currentWord = service.getCurrentGameState().currentWord;
      const wrongLetter = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('').find(letter => !currentWord.includes(letter))!;

      service.guessLetter(wrongLetter);
      expect(service.getRemainingGuesses()).toBe(6);
    });
  });
});