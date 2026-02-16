import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiscountBannerComponent } from './discount-banner';

describe('DiscountBanner', () => {
  let component: DiscountBannerComponent;
  let fixture: ComponentFixture<DiscountBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiscountBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DiscountBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
