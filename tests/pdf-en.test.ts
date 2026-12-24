import { describe } from 'vitest';
import { checkLayouts } from './pdf-cases';

describe('the plan as a PDF, en', () => checkLayouts('en'));
