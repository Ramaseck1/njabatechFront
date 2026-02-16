import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProduitsDetails } from './produits-details';

describe('ProduitsDetails', () => {
  let component: ProduitsDetails;
  let fixture: ComponentFixture<ProduitsDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProduitsDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProduitsDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
