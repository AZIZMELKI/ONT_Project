import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router'; // ← IMPORTER RouterOutlet

@Component({
  selector: 'app-public-layout',
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.scss'],
  standalone: true, // ← Ajouter cette ligne si ce n'est pas déjà fait
  imports: [RouterOutlet] // ← IMPORTER RouterOutlet ici
})
export class PublicLayoutComponent {}