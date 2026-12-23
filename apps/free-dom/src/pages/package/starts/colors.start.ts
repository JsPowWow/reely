import { darken, getContrastRatio } from '@reely/colors';

const brand = '#2563eb';

const button = document.createElement('button');
button.style.background = darken(brand, 10);
button.style.color = '#ffffff';
button.textContent = `Contrast ${getContrastRatio('#ffffff', brand).toFixed(2)}`;
document.body.append(button);
