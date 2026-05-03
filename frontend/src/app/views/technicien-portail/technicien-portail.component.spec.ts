import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnicienPortailComponent } from './technicien-portail.component';

describe('TechnicienPortailComponent', () => {
  let component: TechnicienPortailComponent;
  let fixture: ComponentFixture<TechnicienPortailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TechnicienPortailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TechnicienPortailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
