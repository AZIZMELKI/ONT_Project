// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';

//import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  provideRouter,
  withEnabledBlockingInitialNavigation,
  withHashLocation,
  withInMemoryScrolling,
  withRouterConfig
  // ❌ withViewTransitions supprimé — cause des "Transition aborted" sur les actions CRUD
} from '@angular/router';
import { IconSetService } from '@coreui/icons-angular';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    
    provideRouter(
      routes,
      withRouterConfig({
        onSameUrlNavigation: 'ignore'  // ✅ 'reload' forçait une re-navigation inutile
      }),
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled'
      }),
      withEnabledBlockingInitialNavigation(),
      withHashLocation()
      // ✅ withViewTransitions() retiré
    ),
    provideHttpClient(withFetch()),
    IconSetService,
  //  provideAnimationsAsync()
  provideAnimations()
  ]
};