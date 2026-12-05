import type { DwainsDashboardConfig, EntityCardSurface, LovelaceCardConfig } from '../types/strategy';

export function entityCardReplacement(
  config: DwainsDashboardConfig | undefined, surface: EntityCardSurface, entityId: string
): LovelaceCardConfig | undefined {
  const card = config?.settings?.entity_card_replacements?.[surface]?.[entityId];
  return typeof card?.type === 'string' && card.type ? card : undefined;
}

export function setEntityCardReplacement(
  config: DwainsDashboardConfig, surface: EntityCardSurface, entityId: string, card?: LovelaceCardConfig
): DwainsDashboardConfig {
  const replacements = config.settings?.entity_card_replacements;
  const cards = { ...replacements?.[surface] };
  if (card) cards[entityId] = card;
  else delete cards[entityId];
  return {
    ...config,
    settings: { ...config.settings, entity_card_replacements: { ...replacements, [surface]: cards } },
  };
}
