import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Subscription } from 'rxjs';
import { GameService, GameState } from '../services/game.service';
import { WordDisplay } from '../word-display/word-display';
import { Keyboard } from '../keyboard/keyboard';
import { ErrorDisplay } from '../error-display/error-display';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    WordDisplay,
    Keyboard,
    ErrorDisplay
  ],
  templateUrl: './main.html',
  styleUrl: './main.scss',
})
export class Main implements OnInit, OnDestroy {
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

  startNewGame(): void {
    this.gameService.startNewGame();
  }
}
