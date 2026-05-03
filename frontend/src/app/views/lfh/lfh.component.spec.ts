import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LfhComponent } from './lfh.component';

describe('LfhComponent', () => {
  let component: LfhComponent;
  let fixture: ComponentFixture<LfhComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LfhComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LfhComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
