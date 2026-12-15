import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  template: `
    <header>
      <h1>ngx-codemirror demo</h1>
      <nav>
        <a routerLink="/editor" routerLinkActive="active">Editor</a>
        <a routerLink="/diff" routerLinkActive="active">Diff</a>
        <a routerLink="/search" routerLinkActive="active">Search</a>
        <a routerLink="/lint" routerLinkActive="active">Lint</a>
        <a routerLink="/autocomplete" routerLinkActive="active">Autocomplete</a>
        <a routerLink="/folding" routerLinkActive="active">Folding</a>
        <a routerLink="/language" routerLinkActive="active">Language</a>
        <a routerLink="/all-features" routerLinkActive="active">All features</a>
      </nav>
    </header>
    <main><router-outlet /></main>
  `,
  styles: `
    :host {
      display: block;
      max-width: 960px;
      margin: 0 auto;
      padding: 24px;
      font-family: system-ui, sans-serif;
    }
    nav {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
    }
    a.active {
      font-weight: 600;
    }
  `,
})
export class App {}
