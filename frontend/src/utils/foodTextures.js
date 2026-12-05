import * as THREE from 'three';

/**
 * Procedural PBR Texture Generator for Photorealistic 3D Food & Dining Tables.
 * Generates high-definition, organic textures with baked lighting,
 * surface roughness, specular shine, and fine culinary details.
 */

// Helper to create an offscreen canvas
function createOffscreenCanvas(width = 1024, height = 1024) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * 1. BURGER TOP BUN TEXTURE
 */
export function createBurgerBunTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(512, 512, 60, 512, 512, 500);
  grad.addColorStop(0, '#E89C48');
  grad.addColorStop(0.5, '#C67128');
  grad.addColorStop(0.85, '#994D18');
  grad.addColorStop(1.0, '#662F0A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  const imgData = ctx.getImageData(0, 0, 1024, 1024);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 14;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 0.8));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.6));
  }
  ctx.putImageData(imgData, 0, 0);

  const glossGrad = ctx.createRadialGradient(420, 360, 40, 420, 360, 320);
  glossGrad.addColorStop(0, 'rgba(255, 235, 205, 0.45)');
  glossGrad.addColorStop(0.5, 'rgba(255, 215, 175, 0.15)');
  glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glossGrad;
  ctx.beginPath();
  ctx.arc(420, 360, 320, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 280; i++) {
    const r = Math.sqrt(Math.random()) * 420;
    const theta = Math.random() * Math.PI * 2;
    const x = 512 + r * Math.cos(theta);
    const y = 512 + r * Math.sin(theta);
    const angle = Math.random() * Math.PI;
    const isToasted = Math.random() > 0.4;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = 'rgba(70, 30, 8, 0.6)';
    ctx.beginPath();
    ctx.ellipse(1.5, 2, 7, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isToasted ? '#F1D8B7' : '#FDFBF7';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isToasted ? '#DFBA8D' : '#EDE3D1';
    ctx.beginPath();
    ctx.ellipse(-1, 0, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 2. FLAME-GRILLED PATTY TEXTURE
 */
export function createPattyTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#422216';
  ctx.fillRect(0, 0, 1024, 1024);

  const imgData = ctx.getImageData(0, 0, 1024, 1024);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 45;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 0.7));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.5));
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#180B07';
  for (let offset = -400; offset < 1400; offset += 140) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset + 600, 1024);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(28, 12, 6, 0.75)';
  ctx.lineWidth = 14;
  for (let offset = -400; offset < 1400; offset += 150) {
    ctx.beginPath();
    ctx.moveTo(offset + 600, 0);
    ctx.lineTo(offset, 1024);
    ctx.stroke();
  }

  for (let i = 0; i < 350; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const size = 1.5 + Math.random() * 3.5;
    ctx.fillStyle = 'rgba(255, 200, 120, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 3. MELTED CHEDDAR CHEESE TEXTURE
 */
export function createCheeseTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#FFA800');
  grad.addColorStop(0.5, '#F59E0B');
  grad.addColorStop(1, '#D97706');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(255, 235, 150, 0.35)';
  ctx.beginPath();
  ctx.ellipse(256, 180, 200, 80, 0.2, 0, Math.PI * 2);
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

/**
 * 4. CRISP RUFFLED LETTUCE TEXTURE
 */
export function createLettuceTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 250);
  grad.addColorStop(0, '#E2F89E');
  grad.addColorStop(0.4, '#84CC16');
  grad.addColorStop(0.85, '#4D7C0F');
  grad.addColorStop(1.0, '#365314');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  for (let y = 50; y < 500; y += 45) {
    ctx.beginPath();
    ctx.moveTo(256, y);
    ctx.quadraticCurveTo(340, y - 20, 480, y - 50);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(256, y);
    ctx.quadraticCurveTo(170, y - 20, 30, y - 50);
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 5. CRISPY MYSORE MASALA DOSA TEXTURE
 */
export function createDosaTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#B45309');
  grad.addColorStop(0.25, '#D97706');
  grad.addColorStop(0.5, '#F59E0B');
  grad.addColorStop(0.75, '#D97706');
  grad.addColorStop(1.0, '#92400E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(146, 64, 14, 0.45)';
  ctx.lineWidth = 8;
  for (let r = 80; r < 900; r += 32) {
    ctx.beginPath();
    ctx.arc(512, 512, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const imgData = ctx.getImageData(0, 0, 1024, 1024);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() > 0.94) {
      data[i] = Math.max(0, data[i] - 65);
      data[i + 1] = Math.max(0, data[i + 1] - 55);
      data[i + 2] = Math.max(0, data[i + 2] - 40);
    }
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.fillStyle = 'rgba(255, 230, 150, 0.28)';
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.beginPath();
    ctx.ellipse(x, y, 60 + Math.random() * 80, 15 + Math.random() * 20, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 6. STEAMING PILLOWY IDLI TEXTURE
 */
export function createIdliTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 50, 256, 256, 250);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.7, '#F8FAFC');
  grad.addColorStop(1.0, '#E2E8F0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const imgData = ctx.getImageData(0, 0, 512, 512);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() > 0.92) {
      const drop = 28 + Math.random() * 25;
      data[i] = Math.max(0, data[i] - drop);
      data[i + 1] = Math.max(0, data[i + 1] - drop);
      data[i + 2] = Math.max(0, data[i + 2] - drop);
    }
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(220, 200, 140, 0, Math.PI * 2);
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

/**
 * 7. TROPICAL BANANA LEAF TEXTURE
 */
export function createBananaLeafTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#166534');
  grad.addColorStop(0.5, '#15803D');
  grad.addColorStop(1.0, '#14532D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 1024);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2.5;
  for (let y = 0; y < 1024; y += 16) {
    ctx.beginPath();
    ctx.moveTo(512, y);
    ctx.lineTo(1024, y + 140);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(512, y);
    ctx.lineTo(0, y + 140);
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 8. LUXURY POLISHED DARK ITALIAN MARBLE TABLE TEXTURE
 */
export function createMarbleTableTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(512, 512, 100, 512, 512, 512);
  grad.addColorStop(0, '#1E232A');
  grad.addColorStop(0.7, '#15181C');
  grad.addColorStop(1.0, '#0D0F12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  const drawVein = (startX, startY, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);

    let curX = startX;
    let curY = startY;

    for (let step = 0; step < 16; step++) {
      const nextX = curX + (Math.random() - 0.5) * 160 + 60;
      const nextY = curY + (Math.random() - 0.5) * 120 + 70;
      ctx.quadraticCurveTo(
        curX + (Math.random() - 0.5) * 80,
        curY + (Math.random() - 0.5) * 80,
        nextX,
        nextY
      );
      curX = nextX;
      curY = nextY;
    }
    ctx.stroke();
  };

  for (let i = 0; i < 8; i++) {
    drawVein(Math.random() * 800 - 200, Math.random() * 800 - 200, 'rgba(240, 245, 255, 0.18)', 2.5);
    drawVein(Math.random() * 800 - 200, Math.random() * 800 - 200, 'rgba(231, 185, 107, 0.22)', 1.5);
  }

  ctx.strokeStyle = 'rgba(231, 185, 107, 0.85)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(512, 512, 498, 0, Math.PI * 2);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

/**
 * 9. POLISHED TEAKWOOD / MAHOGANY TABLE TEXTURE
 */
export function createWoodTableTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(512, 512, 80, 512, 512, 512);
  grad.addColorStop(0, '#53270D');
  grad.addColorStop(0.6, '#3B1B09');
  grad.addColorStop(1.0, '#241005');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(25, 10, 4, 0.45)';
  for (let r = 30; r < 520; r += 12) {
    ctx.lineWidth = 2 + Math.random() * 3;
    ctx.beginPath();
    ctx.arc(512 + (Math.random() - 0.5) * 8, 512 + (Math.random() - 0.5) * 8, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 300; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r1 = 60 + Math.random() * 150;
    const r2 = r1 + 100 + Math.random() * 250;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(100, 45, 15, 0.25)' : 'rgba(20, 8, 3, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(512 + Math.cos(angle) * r1, 512 + Math.sin(angle) * r1);
    ctx.lineTo(512 + Math.cos(angle) * r2, 512 + Math.sin(angle) * r2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(231, 185, 107, 0.9)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(512, 512, 498, 0, Math.PI * 2);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

/**
 * 10. GOLDEN PUFFED POORI TEXTURE
 */
export function createPooriTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 250);
  grad.addColorStop(0, '#FBBF24');
  grad.addColorStop(0.6, '#D97706');
  grad.addColorStop(1.0, '#92400E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rad = 4 + Math.random() * 14;
    ctx.fillStyle = 'rgba(120, 53, 15, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(254, 240, 138, 0.6)';
    ctx.beginPath();
    ctx.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 11. ROYAL SAFFRON DUM BIRYANI TEXTURE
 */
export function createBiryaniTexture() {
  const canvas = createOffscreenCanvas(1024, 1024);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 25; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 60 + Math.random() * 120;
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, 'rgba(245, 158, 11, 0.6)');
    g.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 700; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const angle = Math.random() * Math.PI;
    const isSaffron = Math.random() > 0.45;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = isSaffron ? '#FBBF24' : '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 20, y - 15, x + 35, y + (Math.random() - 0.5) * 20);
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 12. CRISPY GOLDEN MEDU VADA TEXTURE
 */
export function createVadaTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 60, 256, 256, 250);
  grad.addColorStop(0, '#F59E0B');
  grad.addColorStop(0.5, '#D97706');
  grad.addColorStop(0.85, '#B45309');
  grad.addColorStop(1.0, '#78350F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const imgData = ctx.getImageData(0, 0, 512, 512);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 40;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 0.7));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.4));
  }
  ctx.putImageData(imgData, 0, 0);

  // Black peppercorns and cumin specks
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 13. AROMATIC SPICED SAMBAR BROTH TEXTURE
 */
export function createSambarTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
  grad.addColorStop(0, '#EA580C');
  grad.addColorStop(0.6, '#C2410C');
  grad.addColorStop(1.0, '#9A3412');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Ghee & oil rings on surface
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 12 + Math.random() * 30;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Mustard seeds & coriander flecks
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.4 ? '#18181B' : '#15803D';
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * 14. SOUTH INDIAN FILTER COFFEE FROTH (CREMA / NURAI) TEXTURE
 */
export function createCoffeeCremaTexture() {
  const canvas = createOffscreenCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  grad.addColorStop(0, '#FDF2E9');
  grad.addColorStop(0.35, '#E0A96D');
  grad.addColorStop(0.7, '#A5673F');
  grad.addColorStop(1.0, '#5C381E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Micro foam bubbles
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 2 + Math.random() * 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(92, 56, 30, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}
