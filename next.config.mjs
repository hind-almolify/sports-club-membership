import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
export default function config(phase) {
  return { cleanDistDir: false, distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-redesign' : '.next-production' };
}


