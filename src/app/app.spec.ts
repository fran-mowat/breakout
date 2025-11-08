import 'zone.js';
import 'zone.js/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should display the game component', () => {
    const fixture = TestBed.createComponent(App);
    const gameComponent = fixture.nativeElement.querySelector("app-game");

    expect(gameComponent).toBeTruthy();
  });
});
