import Template1EuroExecutive from './Template1EuroExecutive';
import Template1Obsidian from './Template1Obsidian';
import Template2Swiss from './Template2Swiss';
import Template3Nordic from './Template3Nordic';
import Template4Silicon from './Template4Silicon';
import Template5Atelier from './Template5Atelier';
import Template6Studio from './Template6Studio';
import Template8Architect from './Template8Architect';
import Template9Carbon from './Template9Carbon';
import Template10Horizon from './Template10Horizon';
import Template11GenevaMono from './Template11GenevaMono';
import Template12OxfordMono from './Template12OxfordMono';
import Template13BerlinMono from './Template13BerlinMono';
import Template14ZurichMono from './Template14ZurichMono';
import Template15ViennaMono from './Template15ViennaMono';

export const TEMPLATE_META = [
  // Group A: Subtle Single-Ink Print-Clean (01–10)
  {
    id: 'euro-executive',
    number: '01',
    name: 'Euro Executive',
    style: 'Overseas Standard',
    group: 'subtle-ink',
    swatchPrimary: '#1E4E5F',
    swatchAccent: '#FFFFFF',
    component: Template1EuroExecutive,
  },
  {
    id: 'obsidian-line',
    number: '02',
    name: 'Obsidian Line',
    style: 'Left Hairline Rail',
    group: 'subtle-ink',
    swatchPrimary: '#0F172A',
    swatchAccent: '#9A7B2C',
    component: Template1Obsidian,
  },
  {
    id: 'swiss',
    number: '03',
    name: 'Swiss Editorial',
    style: 'Typographic Grid',
    group: 'subtle-ink',
    swatchPrimary: '#09090B',
    swatchAccent: '#B91C1C',
    component: Template2Swiss,
  },
  {
    id: 'nordic-clean',
    number: '04',
    name: 'Nordic Clean',
    style: 'Framed Top Header',
    group: 'subtle-ink',
    swatchPrimary: '#0F4C5C',
    swatchAccent: '#FFFFFF',
    component: Template3Nordic,
  },
  {
    id: 'silicon',
    number: '05',
    name: 'Silicon Timeline',
    style: 'Vertical Timeline',
    group: 'subtle-ink',
    swatchPrimary: '#3730A3',
    swatchAccent: '#FFFFFF',
    component: Template4Silicon,
  },
  {
    id: 'atelier',
    number: '06',
    name: 'Atelier Serif',
    style: 'Classic Editorial',
    group: 'subtle-ink',
    swatchPrimary: '#7F1D1D',
    swatchAccent: '#FFFFFF',
    component: Template5Atelier,
  },
  {
    id: 'studio-clean',
    number: '07',
    name: 'Right-Rail Studio',
    style: 'Inverted Split',
    group: 'subtle-ink',
    swatchPrimary: '#065F46',
    swatchAccent: '#FFFFFF',
    component: Template6Studio,
  },
  {
    id: 'architect',
    number: '08',
    name: 'Architect Minimal',
    style: 'Margin Bands',
    group: 'subtle-ink',
    swatchPrimary: '#9A3412',
    swatchAccent: '#FFFFFF',
    component: Template8Architect,
  },
  {
    id: 'horizon',
    number: '09',
    name: 'Horizon ATS Pro',
    style: 'Single Column',
    group: 'subtle-ink',
    swatchPrimary: '#1E3A8A',
    swatchAccent: '#FFFFFF',
    component: Template10Horizon,
  },
  {
    id: 'diplomatic',
    number: '10',
    name: 'Diplomatic Split',
    style: 'Split Header',
    group: 'subtle-ink',
    swatchPrimary: '#0369A1',
    swatchAccent: '#FFFFFF',
    component: Template9Carbon,
  },

  // Group B: Pure Black & White Monochrome (11–15)
  {
    id: 'geneva-mono',
    number: '11',
    name: 'Geneva Mono',
    style: 'Embassy B&W',
    group: 'pure-bw',
    swatchPrimary: '#000000',
    swatchAccent: '#FFFFFF',
    component: Template11GenevaMono,
  },
  {
    id: 'oxford-mono',
    number: '12',
    name: 'Oxford Classic',
    style: 'Serif Tabular B&W',
    group: 'pure-bw',
    swatchPrimary: '#111111',
    swatchAccent: '#FFFFFF',
    component: Template12OxfordMono,
  },
  {
    id: 'berlin-mono',
    number: '13',
    name: 'Berlin Grid',
    style: 'Outlined Boxes B&W',
    group: 'pure-bw',
    swatchPrimary: '#09090B',
    swatchAccent: '#FFFFFF',
    component: Template13BerlinMono,
  },
  {
    id: 'zurich-mono',
    number: '14',
    name: 'Zurich Two-Col',
    style: 'Left Rail B&W',
    group: 'pure-bw',
    swatchPrimary: '#111111',
    swatchAccent: '#FFFFFF',
    component: Template14ZurichMono,
  },
  {
    id: 'vienna-mono',
    number: '15',
    name: 'Vienna Compact',
    style: 'Single Column B&W',
    group: 'pure-bw',
    swatchPrimary: '#000000',
    swatchAccent: '#FFFFFF',
    component: Template15ViennaMono,
  },
];

export const allTemplatesList = TEMPLATE_META.map((t) => t.component);
