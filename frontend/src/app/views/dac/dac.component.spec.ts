import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DacComponent } from './dac.component';

describe('DacComponent', () => {
  let component: DacComponent;
  let fixture: ComponentFixture<DacComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DacComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DacComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
