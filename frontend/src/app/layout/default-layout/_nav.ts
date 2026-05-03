import { INavData } from '@coreui/angular';

export const navItems: INavData[] = [
  {
    name: 'Dashboard',
    url: '/admin/dashboard',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-speedometer' },
    badge: {
      color: 'info',
      text: 'NEW'
    }
  },
   {
    name: 'DAC',
    url: '/admin/dac',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-speedometer' },
    badge: {
      color: 'info',
      text: 'NEW'
    }
  },
  {
    title: true,
    name: 'Theme'
  },
 
{
  name: 'SNG',
  url: '/admin/sng', 
  iconComponent: { name: 'cil-drop' }
},
{
  name: 'Transmission',
  url: '/admin/transmission', 
  iconComponent: { name: 'cil-drop' }
},
 {
    name: 'cout Transmission',
    url: '/admin/coutTransmission',  // ✅ Ajout de /admin/theme/
    iconComponent: { name: 'cil-drop' }
  },


 {
  name: 'Techniciens',
  url: '/admin/technicien',
  iconComponent: { name: 'cil-people' }
},



  // src/app/_nav.ts
  {
    name: 'Colors',
    url: '/admin/theme/colors',  // ✅ Ajout de /admin/theme/
    iconComponent: { name: 'cil-drop' }
  },
  
  {
    name: 'Typography',
    url: '/admin/theme/typography',  // ✅ Ajout de /admin/theme/
    linkProps: { fragment: 'headings' },
    iconComponent: { name: 'cil-pencil' }
  },
  /*{
    name: 'Components',
    title: true
  },
  {
    name: 'Base',
    url: '/admin/base',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-puzzle' },
    children: [
      {
        name: 'Accordion',
        url: '/admin/base/accordion',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Breadcrumbs',
        url: '/admin/base/breadcrumbs',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Calendar',
        url: 'https://coreui.io/angular/docs/components/calendar/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Cards',
        url: '/admin/base/cards',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Carousel',
        url: '/admin/base/carousel',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Collapse',
        url: '/admin/base/collapse',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'List Group',
        url: '/admin/base/list-group',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Navs & Tabs',
        url: '/admin/base/navs',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Pagination',
        url: '/admin/base/pagination',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Placeholder',
        url: '/admin/base/placeholder',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Smart Table',
        url: 'https://coreui.io/angular/docs/components/smart-table/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Smart Pagination',
        url: 'https://coreui.io/angular/docs/components/smart-pagination/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Popovers',
        url: '/admin/base/popovers',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Progress',
        url: '/admin/base/progress',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Spinners',
        url: '/admin/base/spinners',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Tables',
        url: '/admin/base/tables',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Tabs',
        url: '/admin/base/tabs',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Tooltips',
        url: '/admin/base/tooltips',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      }
    ]
  },
  {
    name: 'Buttons',
    url: '/admin/buttons',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-cursor' },
    children: [
      {
        name: 'Buttons',
        url: '/admin/buttons/buttons',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Button groups',
        url: '/admin/buttons/button-groups',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Dropdowns',
        url: '/admin/buttons/dropdowns',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Loading Button',
        url: 'https://coreui.io/angular/docs/components/loading-button/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      }
    ]
  },
  {
    name: 'Forms',
    url: '/admin/forms',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-notes' },
    children: [
      {
        name: 'Autocomplete',
        url: 'https://coreui.io/angular/docs/forms/autocomplete/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Form Control',
        url: '/admin/forms/form-control',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Checks & Radios',
        url: '/admin/forms/checks-radios',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Date Picker',
        url: 'https://coreui.io/angular/docs/forms/date-picker/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Date Range Picker',
        url: 'https://coreui.io/angular/docs/forms/date-range-picker/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Floating Labels',
        url: '/admin/forms/floating-labels',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Input Group',
        url: '/admin/forms/input-group',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Multi Select',
        url: 'https://coreui.io/angular/docs/forms/multi-select/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'OTP Input',
        url: 'https://coreui.io/angular/docs/forms/otp/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Password Input',
        url: 'https://coreui.io/angular/docs/forms/password-input/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Range',
        url: '/admin/forms/range',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Range Slider',
        url: 'https://coreui.io/angular/docs/forms/range-slider/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Rating',
        url: 'https://coreui.io/angular/docs/forms/rating/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Select',
        url: '/admin/forms/select',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Stepper',
        url: 'https://coreui.io/angular/docs/forms/stepper/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Time Picker',
        url: 'https://coreui.io/angular/docs/forms/time-picker/',
        icon: 'nav-icon-bullet',
        badge: {
          color: 'danger',
          text: 'PRO'
        },
        attributes: { target: '_blank' }
      },
      {
        name: 'Layout',
        url: '/admin/forms/layout',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Validation',
        url: '/admin/forms/validation',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      }
    ]
  },
  {
    name: 'Charts',
    iconComponent: { name: 'cil-chart-pie' },
    url: '/admin/charts'  // ✅ Ajout de /admin/
  },
  {
    name: 'Notifications',
    url: '/admin/notifications',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-bell' },
    children: [
      {
        name: 'Alerts',
        url: '/admin/notifications/alerts',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Badges',
        url: '/admin/notifications/badges',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Modal',
        url: '/admin/notifications/modal',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Toast',
        url: '/admin/notifications/toasts',  // ✅ Ajout de /admin/
        icon: 'nav-icon-bullet'
      }
    ]
  },
  {
    name: 'Widgets',
    url: '/admin/widgets',  // ✅ Ajout de /admin/
    iconComponent: { name: 'cil-calculator' },
    badge: {
      color: 'info',
      text: 'NEW'
    }
  },
  {
    title: true,
    name: 'Extras'
  },
  {
    name: 'Pages',
    url: '/login',
    iconComponent: { name: 'cil-star' },
    children: [
      {
        name: 'Login',
        url: '/login',
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Register',
        url: '/register',
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Error 404',
        url: '/404',
        icon: 'nav-icon-bullet'
      },
      {
        name: 'Error 500',
        url: '/500',
        icon: 'nav-icon-bullet'
      }
    ]
  },
  {
    title: true,
    name: 'Links',
    class: 'mt-auto'
  },
  {
    name: 'Docs',
    url: 'https://coreui.io/angular/docs/',
    iconComponent: { name: 'cil-description' },
    attributes: { target: '_blank' }
  }*/
];