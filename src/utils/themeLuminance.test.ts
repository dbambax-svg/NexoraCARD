import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectThemeLuminance,
  isLightBannerTheme,
  getContrastTextColor,
  calculateHexLuminance,
  calculateRgbLuminance,
} from './themeLuminance.ts';

test('calculateRgbLuminance accurately calculates W3C relative luminance', () => {
  // Pure black
  assert.equal(calculateRgbLuminance(0, 0, 0), 0);
  // Pure white
  assert.equal(calculateRgbLuminance(255, 255, 255), 1);
  // Mid gray (128, 128, 128) should be around 0.21
  const midGray = calculateRgbLuminance(128, 128, 128);
  assert.ok(midGray > 0.15 && midGray < 0.3);
});

test('calculateHexLuminance handles 3-digit and 6-digit hex values', () => {
  assert.equal(calculateHexLuminance('#000'), 0);
  assert.equal(calculateHexLuminance('#fff'), 1);
  assert.equal(calculateHexLuminance('#000000'), 0);
  assert.equal(calculateHexLuminance('#FFFFFF'), 1);
  
  // Light ivory background
  const ivoryLuminance = calculateHexLuminance('#F4EFE6');
  assert.ok(ivoryLuminance > 0.7);

  // Deep dark background
  const darkLuminance = calculateHexLuminance('#070709');
  assert.ok(darkLuminance < 0.1);
});

test('isLightBannerTheme accurately classifies light and dark themes', () => {
  // Light luxury themes
  assert.equal(isLightBannerTheme('marbre_blanc'), true);
  assert.equal(isLightBannerTheme('blanc_pur'), true);
  assert.equal(isLightBannerTheme('ivoire_or'), true);
  assert.equal(isLightBannerTheme('ivoire_prestige'), true);
  assert.equal(isLightBannerTheme('platine_glace'), true);
  assert.equal(isLightBannerTheme('#FFFFFF'), true);
  assert.equal(isLightBannerTheme('#F8F9FA'), true);

  // Dark luxury themes
  assert.equal(isLightBannerTheme('or_obsidienne'), false);
  assert.equal(isLightBannerTheme('noir_sombre'), false);
  assert.equal(isLightBannerTheme('bleu_nuit'), false);
  assert.equal(isLightBannerTheme('gris_classique'), false);
  assert.equal(isLightBannerTheme('carbone_luxe'), false);
  assert.equal(isLightBannerTheme('acier_brosse'), false);
  assert.equal(isLightBannerTheme('emeraude_or'), false);
  assert.equal(isLightBannerTheme('saphir_nuit'), false);
  assert.equal(isLightBannerTheme('rose_quartz'), false);
  assert.equal(isLightBannerTheme('cuir_noir'), false);
  assert.equal(isLightBannerTheme('or_champagne'), false);
  assert.equal(isLightBannerTheme('marbre_noir'), false);
  assert.equal(isLightBannerTheme('#070709'), false);
  assert.equal(isLightBannerTheme(undefined), false);
  assert.equal(isLightBannerTheme(null), false);
});

test('getContrastTextColor strictly toggles between #111 and #FFF', () => {
  // Light themes must produce #111
  assert.equal(getContrastTextColor('marbre_blanc'), '#111');
  assert.equal(getContrastTextColor('blanc_pur'), '#111');
  assert.equal(getContrastTextColor('ivoire_or'), '#111');
  assert.equal(getContrastTextColor('platine_glace'), '#111');
  assert.equal(getContrastTextColor('#FFFFFF'), '#111');

  // Dark themes must produce #FFF
  assert.equal(getContrastTextColor('or_obsidienne'), '#FFF');
  assert.equal(getContrastTextColor('noir_sombre'), '#FFF');
  assert.equal(getContrastTextColor('bleu_nuit'), '#FFF');
  assert.equal(getContrastTextColor('gris_classique'), '#FFF');
  assert.equal(getContrastTextColor('carbone_luxe'), '#FFF');
  assert.equal(getContrastTextColor('marbre_noir'), '#FFF');
  assert.equal(getContrastTextColor('#000000'), '#FFF');
});

test('detectThemeLuminance provides complete profile with boutique element styles', () => {
  const lightResult = detectThemeLuminance('marbre_blanc');
  assert.equal(lightResult.isLight, true);
  assert.equal(lightResult.textColor, '#111');
  assert.equal(lightResult.contrastColor, '#111');
  assert.equal(lightResult.primaryTextHex, '#111111');
  assert.ok(lightResult.luminance > 0.6);
  assert.ok(lightResult.boutique.headerTitleClass.includes('#111'));
  assert.ok(lightResult.boutique.productTitleClass.includes('#111'));
  assert.ok(lightResult.identity.titleClass.includes('#111'));

  const darkResult = detectThemeLuminance('or_obsidienne');
  assert.equal(darkResult.isLight, false);
  assert.equal(darkResult.textColor, '#FFF');
  assert.equal(darkResult.contrastColor, '#FFF');
  assert.equal(darkResult.primaryTextHex, '#FFFFFF');
  assert.ok(darkResult.luminance < 0.2);
  assert.ok(darkResult.boutique.headerTitleClass.includes('white'));
  assert.ok(darkResult.boutique.productTitleClass.includes('white'));
  assert.ok(darkResult.identity.titleClass.includes('white'));
});
