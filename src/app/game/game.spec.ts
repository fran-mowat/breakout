import 'zone.js';
import 'zone.js/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Game } from './game';
import { Brick } from '../types/brick';

describe('Game', () => {
  let component: Game;
  let fixture: ComponentFixture<Game>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Game],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should move the ball', () => {
    component.ballX = 0; 
    component.ballY = 0; 

    component.moveBall();

    expect(component.ballX).toBe(5);
    expect(component.ballY).toBe(5);
  });

  it('should reverse the ball direction when it hits the top of the padel', () => {
    component.ballX = 10; 
    component.ballY = 15; 
    component.padelY = 15;
    component.padelX = 0;
    component.padelWidth = 30;
    component.ballRadius = 5;

    component.moveBall();

    expect(component.ballSpeedY).toBeLessThan(0);
  });

  it('should reverse the ball direction when it hits the left/right wall', () => {
    component.ballX = 10; 
    component.ballY = 15; 
    component.canvas.width = 10;
    component.ballRadius = 5;

    component.moveBall();
    
    expect(component.ballSpeedX).toBeLessThan(0);
  });

  it('should stop when the ball hits the ground', () => {
    component.ballX = 0; 
    component.ballY = component.canvas.height; 

    component.moveBall();

    expect(component.continue).toBeFalse();
  });

  it('should calculate the correct ball radius', () => {
    window.innerWidth = 10; 
    component.calculateObjectDimensions();

    expect(component.ballRadius).toEqual(15);

    window.innerWidth = 700; 
    component.calculateObjectDimensions();

    expect(component.ballRadius).toEqual(20);
  });

  it('should detect collisions when the ball is touching the top of the brick', () => {
    let brick: Brick = {isHit: false, x: 0, y: 10};
    component.ballX = 5; 
    component.ballY = 1;
    component.ballSpeedX = 5;
    component.ballSpeedY = 5;
    component.brickWidth = 10;
    component.ballRadius = 10; 
    component.brickHeight = 5;

    component.detectCollision(brick);

    expect(brick.isHit).toBeTrue();
    expect(component.ballSpeedX).toBeGreaterThan(0);
    expect(component.ballSpeedY).toBeLessThan(0);
  });

  it('should detect collisions when the ball is touching the right-side of the brick', () => {
    let brick: Brick = {isHit: false, x: 0, y: 0};
    component.ballX = 14; 
    component.ballY = 0;
    component.ballSpeedX = 5;
    component.ballSpeedY = 5;
    component.brickWidth = 10;
    component.ballRadius = 10; 
    component.brickHeight = 5;

    component.detectCollision(brick);

    expect(brick.isHit).toBeTrue();
    expect(component.ballSpeedX).toBeGreaterThan(0);
    expect(component.ballSpeedY).toBeGreaterThan(0);
  });

  it('should detect collisions when the ball is touching the left-side of the brick', () => {
    let brick: Brick = {isHit: false, x: 10, y: 0};
    component.ballX = 1; 
    component.ballY = 0;
    component.ballSpeedX = 5;
    component.ballSpeedY = 5;
    component.brickWidth = 10;
    component.ballRadius = 10; 
    component.brickHeight = 5;

    component.detectCollision(brick);

    expect(brick.isHit).toBeTrue();
    expect(component.ballSpeedX).toBeLessThan(0);
    expect(component.ballSpeedY).toBeGreaterThan(0);
  });

  it('should detect collisions when the ball is touching the bottom-side of the brick', () => {
    let brick: Brick = {isHit: false, x: 10, y: 0};
    component.ballX = 15; 
    component.ballY = 10;
    component.ballSpeedX = 5;
    component.ballSpeedY = 5;
    component.brickWidth = 10;
    component.ballRadius = 10; 
    component.brickHeight = 5;

    component.detectCollision(brick);

    expect(brick.isHit).toBeTrue();
    expect(component.ballSpeedX).toBeGreaterThan(0);
    expect(component.ballSpeedY).toBeGreaterThan(0);
  });

  it('should move the padel right', () => {
    const initialPadelX = component.padelX;
    const padelSpeed = component.padelSpeed; 

    component.movePadel(new KeyboardEvent('keypress', {key: 'ArrowRight'}));

    expect(component.padelX).toEqual(initialPadelX + padelSpeed);
  });

  it('should move the padel left', () => {
    const initialPadelX = component.padelX;
    const padelSpeed = component.padelSpeed; 

    component.movePadel(new KeyboardEvent('keypress', {key: 'ArrowLeft'}));

    expect(component.padelX).toEqual(initialPadelX - padelSpeed);
  });

  it('should move the padel on click', () => {
    const clientX = 500;

    component.movePadel(new MouseEvent('click', {clientX: clientX}));

    expect(component.padelX).toEqual(clientX - (component.padelWidth / 2));
  });

  it('should stop the padel travelling off screen', () => {
    component.movePadel(new MouseEvent('click', {clientX: 5}));
    expect(component.padelX).toBe(0);

    const screenWidth = component.canvas.width;
    component.movePadel(new MouseEvent('click', {clientX: screenWidth}));
    expect(component.padelX).toBe(screenWidth - component.padelWidth);
  })

  it('should start the game', () => {
    component.score = 4; 

    component.runGame(new MouseEvent('click', { clientY: 1000 }));

    expect(component.score).toBe(0);
  });

  it('should randomly set the initial ball direction', () => {
    spyOn(Math, 'random').and.returnValue(0.1);

    component.ballSpeedX = 5; 
    component.menuBarHeight = 10;

    component.runGame(new MouseEvent('click', { clientY: 100 }));

    expect(component.ballSpeedX).toBe(-5);
  });

  it('should ensure hit bricks are not re-initialised', () => {
    component.bricks[0][0].isHit = true;
    component.initialiseBricks();
    expect(component.bricks[0][0].isHit).toBeTrue();
  });

  it('should check the window size', () => {
    let calculateObjectDimensionsSpy = spyOn(component, 'calculateObjectDimensions');
    let initialiseBricksSpy = spyOn(component, 'initialiseBricks');
    let drawElementsSpy = spyOn(component, 'drawElements');

    component.checkWindowSize();

    expect(calculateObjectDimensionsSpy).toHaveBeenCalledTimes(1);
    expect(initialiseBricksSpy).toHaveBeenCalledTimes(1);
    expect(drawElementsSpy).toHaveBeenCalledTimes(1);
  });

  it('should randomise the ball speed', () => {
    let random = component.randomiseBallSpeed(1);
    expect(random).toBeGreaterThan(0);

    random = component.randomiseBallSpeed(-1);
    expect(random).toBeLessThan(0);
  });

  it('should toggle dark mode', () => {
    component.darkMode = false; 
    component.toggleMode();
    expect(component.modeSvg).toEqual('light-mode.svg');

    component.darkMode = true; 
    component.toggleMode();
    expect(component.modeSvg).toEqual('dark-mode.svg');
  });
});
