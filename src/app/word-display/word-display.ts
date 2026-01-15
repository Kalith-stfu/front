import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { Subscription } from 'rxjs';
import { GameService, GameState } from '../services/game.service';

@Component({
  selector: 'app-word-display',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatChipsModule],
  templateUrl: './word-display.html',
  styleUrl: './word-display.scss',
})
export class WordDisplay implements OnInit, OnDestroy {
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

  getWordLetters(): string[] {
    return this.gameState.displayWord.split('');
  }

  trackByIndex(index: number): number {
    return index;
  }
}
