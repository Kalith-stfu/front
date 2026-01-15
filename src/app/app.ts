import { Component } from '@angular/core';
import { Main } from './main/main';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Main],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
