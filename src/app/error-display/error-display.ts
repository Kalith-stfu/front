import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subscription } from 'rxjs';
import { GameService, GameState } from '../services/game.service';

@Component({
  selector: 'app-error-display',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatProgressBarModule],
  templateUrl: './error-display.html',
  styleUrl: './error-display.scss',
})
export class ErrorDisplay implements OnInit, OnDestroy {
  gameState!: GameState;
  private subscription!: Subscription;

  // Пути к изображениям виселицы для каждого состояния
  private readonly HANGMAN_IMAGES = [
    'hangman/hangman-0.png', // 0 ошибок - начальный экран
    'hangman/hangman-1.png', // 1 ошибка - появилась петля
    'hangman/hangman-2.png', // 2 ошибки - появилась голова
    'hangman/hangman-3.png', // 3 ошибки - тело
    'hangman/hangman-4.png', // 4 ошибки - рука 1
    'hangman/hangman-5.png', // 5 ошибки - рука 2
    'hangman/hangman-6.png', // 6 ошибки - нога 1
    'hangman/hangman-7.png'  // 7 ошибки - нога 2 (game over)
  ];

  constructor(private gameService: GameService) {}

  ngOnInit() {
    this.subscription = this.gameService.getGameState().subscribe(state => {
      this.gameState = state;
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  getHangmanImage(): string {
    return this.HANGMAN_IMAGES[this.gameState.wrongGuesses] || this.HANGMAN_IMAGES[this.HANGMAN_IMAGES.length - 1];
  }

  getProgressPercentage(): number {
    return (this.gameState.wrongGuesses / this.gameState.maxWrongGuesses) * 100;
  }

  getProgressColor(): string {
    const percentage = this.getProgressPercentage();
    if (percentage < 33) return 'primary';
    if (percentage < 66) return 'accent';
    return 'warn';
  }

  getRemainingGuesses(): number {
    return this.gameService.getRemainingGuesses();
  }
}
