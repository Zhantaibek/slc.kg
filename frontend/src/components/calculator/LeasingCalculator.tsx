'use client';

import { useEffect } from 'react';
import { mountCalculator } from './mountCalculator';

/**
 * Brings the leasing calculator markup (rendered on the server, see calculatorMarkup) to life.
 * Renders nothing itself, so the page DOM stays exactly the plugin's.
 */
export function LeasingCalculatorBehavior() {
  useEffect(() => {
    const root = document.getElementById('lc-root');
    return root ? mountCalculator(root) : undefined;
  }, []);
  return null;
}
