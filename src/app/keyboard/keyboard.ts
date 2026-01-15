import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Subscription } from 'rxjs';
import { GameService, GameState } from '../services/game.service';

@Component({
  selector: 'app-keyboard',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule],
  templateUrl: './keyboard.html',
  styleUrl: './keyboard.scss',
})
export class Keyboard implements OnInit, OnDestroy {
  private readonly RUSSIAN_ALPHABET = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');

  gameState!: GameState;
  private subscription!: Subscription;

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

  onLetterClick(letter: string): void {
    if (this.gameState.gameStatus === 'playing' && !this.isLetterDisabled(letter)) {
      this.gameService.guessLetter(letter);
    }
  }

  isLetterDisabled(letter: string): boolean {
    return this.gameService.isLetterGuessed(letter) || this.gameState.gameStatus !== 'playing';
  }

  getLetterStatus(letter: string): 'default' | 'correct' | 'wrong' | 'disabled' {
    if (this.gameState.gameStatus !== 'playing') {
      return 'disabled';
    }

    if (!this.gameService.isLetterGuessed(letter)) {
      return 'default';
    }

    return this.gameState.currentWord.includes(letter) ? 'correct' : 'wrong';
  }

  getAlphabet(): string[] {
    return this.RUSSIAN_ALPHABET;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    const key = event.key.toUpperCase();
    if (this.RUSSIAN_ALPHABET.includes(key) && !this.isLetterDisabled(key)) {
      event.preventDefault();
      this.onLetterClick(key);
    }
  }
}
