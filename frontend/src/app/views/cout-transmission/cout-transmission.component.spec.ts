import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoutTransmissionComponent } from './cout-transmission.component';

describe('CoutTransmissionComponent', () => {
  let component: CoutTransmissionComponent;
  let fixture: ComponentFixture<CoutTransmissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoutTransmissionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoutTransmissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
