import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromotionSectionComponent } from './promotion-section';

describe('PromotionSection', () => {
  let component: PromotionSectionComponent;
  let fixture: ComponentFixture<PromotionSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PromotionSectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PromotionSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
