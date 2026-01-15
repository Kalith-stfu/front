import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameService } from '../services/game.service';
import { WordDisplay } from './word-display';

describe('WordDisplay', () => {
  let component: WordDisplay;
  let fixture: ComponentFixture<WordDisplay>;
  let gameService: GameService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WordDisplay],
      providers: [GameService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WordDisplay);
    component = fixture.componentInstance;
    gameService = TestBed.inject(GameService);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display word letters correctly', () => {
    const gameState = gameService.getCurrentGameState();
    const wordLetters = component.getWordLetters();

    expect(wordLetters).toEqual(gameState.displayWord.split(''));
  });

  it('should have getWordLetters method', () => {
    expect(component.getWordLetters).toBeDefined();
    expect(Array.isArray(component.getWordLetters())).toBe(true);
  });
});
