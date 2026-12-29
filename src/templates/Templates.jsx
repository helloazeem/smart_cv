import Template1Obsidian from './Template1Obsidian';
import Template2Swiss from './Template2Swiss';
import Template3Nordic from './Template3Nordic';
import Template4Silicon from './Template4Silicon';
import Template5Atelier from './Template5Atelier';
import Template6Studio from './Template6Studio';
import Template7Bento from './Template7Bento';
import Template8Architect from './Template8Architect';
import Template9Carbon from './Template9Carbon';
import Template10Horizon from './Template10Horizon';

export const Template1 = Template1Obsidian;
export const Template2 = Template2Swiss;
export const Template3 = Template3Nordic;
export const Template4 = Template4Silicon;
export const Template5 = Template5Atelier;
export const Template6 = Template6Studio;
export const Template7 = Template7Bento;
export const Template8 = Template8Architect;
export const Template9 = Template9Carbon;
export const Template10 = Template10Horizon;

export const TEMPLATE_META = [
  {
    id: 'obsidian',
    number: '01',
    name: 'Obsidian Executive',
    style: 'Left Rail Authority',
    swatchPrimary: '#0F172A',
    swatchAccent: '#C8A24A',
    component: Template1Obsidian,
  },
  {
    id: 'swiss',
    number: '02',
    name: 'Swiss Editorial',
    style: 'Typographic Grid',
    swatchPrimary: '#09090B',
    swatchAccent: '#DC2626',
    component: Template2Swiss,
  },
  {
    id: 'nordic',
    number: '03',
    name: 'Nordic Slate',
    style: 'Hero Banner',
    swatchPrimary: '#0F353B',
    swatchAccent: '#0D9488',
    component: Template3Nordic,
  },
  {
    id: 'silicon',
    number: '04',
    name: 'Silicon Modern',
    style: 'Vertical Timeline',
    swatchPrimary: '#4F46E5',
    swatchAccent: '#EEF2FF',
    component: Template4Silicon,
  },
  {
    id: 'atelier',
    number: '05',
    name: 'Atelier Serif',
    style: 'Classic Ivory',
    swatchPrimary: '#881337',
    swatchAccent: '#FCFBF8',
    component: Template5Atelier,
  },
  {
    id: 'studio',
    number: '06',
    name: 'Right-Rail Studio',
    style: 'Inverted Split',
    swatchPrimary: '#047857',
    swatchAccent: '#F4F2EC',
    component: Template6Studio,
  },
  {
    id: 'bento',
    number: '07',
    name: 'Bento Modular',
    style: 'Card Grid',
    swatchPrimary: '#2563EB',
    swatchAccent: '#F1F5F9',
    component: Template7Bento,
  },
  {
    id: 'architect',
    number: '08',
    name: 'Architect Minimal',
    style: 'Margin Bands',
    swatchPrimary: '#B45309',
    swatchAccent: '#FFFFFF',
    component: Template8Architect,
  },
  {
    id: 'carbon',
    number: '09',
    name: 'Carbon Contrast',
    style: 'Split Header',
    swatchPrimary: '#18181B',
    swatchAccent: '#0284C7',
    component: Template9Carbon,
  },
  {
    id: 'horizon',
    number: '10',
    name: 'Horizon ATS Pro',
    style: 'Single Column',
    swatchPrimary: '#1E3A8A',
    swatchAccent: '#FFFFFF',
    component: Template10Horizon,
  },
];

export const allTemplatesList = TEMPLATE_META.map((t) => t.component);
