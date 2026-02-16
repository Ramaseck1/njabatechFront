import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AvisComponent } from './avis';

describe('Avis', () => {
  let component: AvisComponent;
  let fixture: ComponentFixture<AvisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvisComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AvisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
