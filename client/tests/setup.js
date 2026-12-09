import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom has no object URLs or scrollTo, which the image previews and page transitions use
URL.createObjectURL = () => 'blob:preview';
URL.revokeObjectURL = () => {};
window.scrollTo = () => {};

afterEach(() => cleanup());
