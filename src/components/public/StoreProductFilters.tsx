import React from 'react';
import {
  useArchivedNamesets,
  useBadgesList,
  useKitTypesList,
  useLeaguesList,
  useNamesetsList,
  useTeamsList,
} from '../../stores';
import { Product } from '../../types';
import { getNamesetInfo } from '../../utils/utils';
import { ProductFiltersState } from '../products/ProductFilters';
import { IconClose } from './storeIcons';

interface Props {
  products: Product[];
  filters: ProductFiltersState;
  onChange: (filters: ProductFiltersState) => void;
  onReset: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const StoreProductFilters: React.FC<Props> = ({ products, filters, onChange, onReset, isOpen, onClose }) => {
  const teams = useTeamsList();
  const namesets = useNamesetsList();
  const archivedNamesets = useArchivedNamesets();
  const kitTypes = useKitTypesList();
  const badges = useBadgesList();
  const leagues = useLeaguesList();

  const uniqueTypes = Array.from(new Set(products.map((p) => p.type)));
  const uniqueSizes = Array.from(new Set(products.flatMap((p) => p.sizes.map((s) => s.size)))).sort();
  const uniqueSeasons = Array.from(
    new Set(
      products.map((p) => getNamesetInfo(p.namesetId, namesets, archivedNamesets).season).filter((s) => s && s !== '-')
    )
  ).sort();

  const set = (key: keyof ProductFiltersState, value: string | string[] | boolean) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleSize = (size: string) => {
    const next = filters.sizes.includes(size) ? filters.sizes.filter((s) => s !== size) : [...filters.sizes, size];
    set('sizes', next);
  };

  const toggleLeague = (leagueId: string) => {
    const next = filters.leagues.includes(leagueId)
      ? filters.leagues.filter((id) => id !== leagueId)
      : [...filters.leagues, leagueId];
    set('leagues', next);
  };

  return (
    <>
      <div className={`store-filters__overlay ${isOpen ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`store-filters ${isOpen ? 'is-open' : ''}`} aria-label="Product filters">
        <div className="store-filters__head">
          <h3>Filters</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="store-filters__reset" onClick={onReset}>
              Reset all
            </button>
            <button type="button" className="store-filters__close" onClick={onClose} aria-label="Close filters">
              <IconClose width={20} height={20} />
            </button>
          </div>
        </div>

        <div className="store-fgroup">
          <label htmlFor="f-team">Team</label>
          <select id="f-team" value={filters.team} onChange={(e) => set('team', e.target.value)}>
            <option value="">All teams</option>
            {teams.map((team) => (
              <option key={team.id} value={team.name}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        <div className="store-fgroup">
          <label htmlFor="f-type">Product type</label>
          <select id="f-type" value={filters.type} onChange={(e) => set('type', e.target.value)}>
            <option value="">All types</option>
            {uniqueTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="store-fgroup">
          <label htmlFor="f-kit">Kit type</label>
          <select id="f-kit" value={filters.kitType} onChange={(e) => set('kitType', e.target.value)}>
            <option value="">All kit types</option>
            {kitTypes.map((kit) => (
              <option key={kit.id} value={kit.name}>
                {kit.name}
              </option>
            ))}
          </select>
        </div>

        <div className="store-fgroup">
          <span className="store-fgroup__label">Price range (RON)</span>
          <div className="store-range">
            <input
              type="number"
              inputMode="numeric"
              placeholder="Min"
              value={filters.priceMin}
              onChange={(e) => set('priceMin', e.target.value)}
            />
            <span>–</span>
            <input
              type="number"
              inputMode="numeric"
              placeholder="Max"
              value={filters.priceMax}
              onChange={(e) => set('priceMax', e.target.value)}
            />
          </div>
        </div>

        {uniqueSizes.length > 0 && (
          <div className="store-fgroup">
            <span className="store-fgroup__label">Size</span>
            <div className="store-chips">
              {uniqueSizes.map((size) => (
                <label key={size} className={`store-chip ${filters.sizes.includes(size) ? 'is-active' : ''}`}>
                  <input type="checkbox" checked={filters.sizes.includes(size)} onChange={() => toggleSize(size)} />
                  {size}
                </label>
              ))}
            </div>
          </div>
        )}

        {uniqueSeasons.length > 0 && (
          <div className="store-fgroup">
            <label htmlFor="f-season">Season</label>
            <select id="f-season" value={filters.season} onChange={(e) => set('season', e.target.value)}>
              <option value="">All seasons</option>
              {uniqueSeasons.map((season) => (
                <option key={season} value={season}>
                  {season}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="store-fgroup">
          <label htmlFor="f-badge">Badge</label>
          <select id="f-badge" value={filters.badge} onChange={(e) => set('badge', e.target.value)}>
            <option value="">All badges</option>
            {badges.map((badge) => (
              <option key={badge.id} value={badge.name}>
                {badge.name}
              </option>
            ))}
          </select>
        </div>

        {leagues.length > 0 && (
          <div className="store-fgroup">
            <span className="store-fgroup__label">League</span>
            <div className="store-chips">
              {leagues.map((league) => (
                <label
                  key={league.id}
                  className={`store-chip ${filters.leagues.includes(league.id) ? 'is-active' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={filters.leagues.includes(league.id)}
                    onChange={() => toggleLeague(league.id)}
                  />
                  {league.name}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="store-fgroup">
          <label htmlFor="f-player">Player name</label>
          <input
            id="f-player"
            type="text"
            placeholder="e.g. Messi"
            value={filters.player}
            onChange={(e) => set('player', e.target.value)}
          />
        </div>

        <div className="store-fgroup">
          <label htmlFor="f-number">Shirt number</label>
          <input
            id="f-number"
            type="number"
            inputMode="numeric"
            placeholder="e.g. 10"
            value={filters.number}
            onChange={(e) => set('number', e.target.value)}
          />
        </div>

        <div className="store-fgroup">
          <label className="store-switch">
            <span className="store-switch__text">On sale only</span>
            <input type="checkbox" checked={filters.onSale} onChange={(e) => set('onSale', e.target.checked)} />
            <span
              className="store-switch__track"
              style={filters.onSale ? { background: 'var(--store-sale)' } : undefined}
            >
              <span
                className="store-switch__thumb"
                style={filters.onSale ? { transform: 'translateX(18px)' } : undefined}
              />
            </span>
          </label>
        </div>
      </aside>
    </>
  );
};

export default StoreProductFilters;
