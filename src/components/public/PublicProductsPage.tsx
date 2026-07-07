import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useArchivedBadges,
  useArchivedKitTypes,
  useArchivedNamesets,
  useArchivedTeams,
  useBadgesList,
  useKitTypesList,
  useNamesetsList,
  useProductsList,
  useTeamsList,
} from '../../stores';
import { applyProductFilters } from '../../utils/productFilters';
import { SortOption, sortProducts } from '../../utils/productSort';
import { getBadgeInfo, getNamesetInfo, getTeamInfo } from '../../utils/utils';
import { ProductFiltersState } from '../products/ProductFilters';
import StoreProductCard from './StoreProductCard';
import StoreProductFilters from './StoreProductFilters';
import { IconChevronDown, IconFilter, IconSearch, IconShirt } from './storeIcons';
import { buildProductVM } from './storeUtils';

type StoreSort = SortOption | 'newest';

const DEFAULT_FILTERS: ProductFiltersState = {
  team: '',
  type: '',
  kitType: '',
  sizes: [],
  season: '',
  player: '',
  number: '',
  badge: '',
  leagues: [],
  priceMin: '',
  priceMax: '',
  totalMin: '',
  totalMax: '',
  onSale: false,
};

const PublicProductsPage: React.FC = () => {
  const products = useProductsList();
  const teams = useTeamsList();
  const archivedTeams = useArchivedTeams();
  const namesets = useNamesetsList();
  const archivedNamesets = useArchivedNamesets();
  const kitTypes = useKitTypesList();
  const archivedKitTypes = useArchivedKitTypes();
  const badges = useBadgesList();
  const archivedBadges = useArchivedBadges();

  const [filters, setFilters] = useState<ProductFiltersState>(DEFAULT_FILTERS);
  const [sortOption, setSortOption] = useState<StoreSort>('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Seed the search box from the header search (`/products?q=...`)
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  useEffect(() => {
    setSearchTerm(queryParam);
  }, [queryParam]);

  // Lock body scroll while the mobile filter drawer is open
  useEffect(() => {
    document.body.style.overflow = isFilterOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterOpen]);

  const displayProducts = useMemo(() => {
    const filtered = applyProductFilters(
      products,
      filters,
      teams,
      archivedTeams,
      namesets,
      archivedNamesets,
      kitTypes,
      archivedKitTypes,
      badges,
      archivedBadges
    );

    const sorted =
      sortOption === 'newest'
        ? [...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        : sortProducts(
            filtered,
            sortOption,
            namesets,
            archivedNamesets,
            teams,
            archivedTeams,
            badges,
            archivedBadges,
            kitTypes,
            archivedKitTypes
          );

    const term = searchTerm.trim().toLowerCase();
    if (!term) return sorted;

    return sorted.filter((p) => {
      const team = getTeamInfo(p.teamId, teams, archivedTeams).toLowerCase();
      const ns = getNamesetInfo(p.namesetId, namesets, archivedNamesets);
      const badge = getBadgeInfo(p.badgeId, badges, archivedBadges).toLowerCase();
      return (
        (p.name || '').toLowerCase().includes(term) ||
        p.type.toLowerCase().includes(term) ||
        team.includes(term) ||
        ns.playerName.toLowerCase().includes(term) ||
        ns.season.toLowerCase().includes(term) ||
        badge.includes(term) ||
        p.price.toString().includes(term)
      );
    });
  }, [
    products,
    filters,
    sortOption,
    searchTerm,
    teams,
    archivedTeams,
    namesets,
    archivedNamesets,
    kitTypes,
    archivedKitTypes,
    badges,
    archivedBadges,
  ]);

  const vms = useMemo(
    () =>
      displayProducts.map((p) =>
        buildProductVM(p, teams, archivedTeams, namesets, archivedNamesets, kitTypes, archivedKitTypes)
      ),
    [displayProducts, teams, archivedTeams, namesets, archivedNamesets, kitTypes, archivedKitTypes]
  );

  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === 'totalMin' || key === 'totalMax') return false;
      if (key === 'onSale') return value === true;
      return Array.isArray(value) ? value.length > 0 : value !== '';
    }).length;
  }, [filters]);

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchTerm('');
  };

  return (
    <div className="store-container">
      <header className="store-pagehead">
        <h1 className="store-pagehead__title">Shop football shirts</h1>
        <p className="store-pagehead__subtitle">
          Authentic club &amp; player kits, ready to ship. Browse the full collection below.
        </p>
      </header>

      <div className="store-shop">
        <StoreProductFilters
          products={products}
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
        />

        <div>
          <div className="store-toolbar">
            <button type="button" className="store-filter-toggle" onClick={() => setIsFilterOpen(true)}>
              <IconFilter />
              Filters
              {activeFilterCount > 0 && <span className="count">{activeFilterCount}</span>}
            </button>

            <span className="store-toolbar__count">
              <b>{vms.length}</b> {vms.length === 1 ? 'product' : 'products'}
            </span>

            <span className="store-toolbar__spacer" />

            <label className="store-toolbar__search">
              <IconSearch />
              <input
                type="text"
                placeholder="Search shirts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search products"
              />
            </label>

            <div className="store-select">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as StoreSort)}
                aria-label="Sort products"
              >
                <option value="newest">Newest first</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <IconChevronDown />
            </div>
          </div>

          {vms.length > 0 ? (
            <div className="store-grid">
              {vms.map((vm) => (
                <StoreProductCard key={vm.id} vm={vm} />
              ))}
            </div>
          ) : (
            <div className="store-empty">
              <IconShirt />
              <h3>No shirts match your search</h3>
              <p>Try adjusting or clearing your filters to see more products.</p>
              <button type="button" className="store-btn store-btn--ghost store-btn--sm" onClick={handleReset}>
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicProductsPage;
