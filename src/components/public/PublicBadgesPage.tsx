import React, { useMemo, useState } from 'react';
import { useBadgesList } from '../../stores';
import StoreBadgeCard from './StoreBadgeCard';
import { IconChevronDown, IconSearch, IconShield } from './storeIcons';
import { buildBadgeVM } from './storeUtils';

type BadgeSort = 'newest' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

const PublicBadgesPage: React.FC = () => {
  const badges = useBadgesList();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<BadgeSort>('newest');

  const displayBadges = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const filtered = term
      ? badges.filter(
          (b) => (b.name || '').toLowerCase().includes(term) || (b.season || '').toLowerCase().includes(term)
        )
      : [...badges];

    switch (sortOption) {
      case 'name-asc':
        filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'name-desc':
        filtered.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
        break;
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      default:
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return filtered;
  }, [badges, searchTerm, sortOption]);

  const vms = useMemo(() => displayBadges.map(buildBadgeVM), [displayBadges]);

  return (
    <div className="store-container">
      <header className="store-pagehead">
        <h1 className="store-pagehead__title">Badges &amp; patches</h1>
        <p className="store-pagehead__subtitle">
          Official competition badges to complete your kit. Add the perfect finishing touch.
        </p>
      </header>

      <div className="store-toolbar" style={{ marginTop: 8 }}>
        <span className="store-toolbar__count">
          <b>{vms.length}</b> {vms.length === 1 ? 'badge' : 'badges'}
        </span>

        <span className="store-toolbar__spacer" />

        <label className="store-toolbar__search">
          <IconSearch />
          <input
            type="text"
            placeholder="Search badges..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search badges"
          />
        </label>

        <div className="store-select">
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as BadgeSort)}
            aria-label="Sort badges"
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
            <StoreBadgeCard key={vm.id} vm={vm} />
          ))}
        </div>
      ) : (
        <div className="store-empty">
          <IconShield />
          <h3>No badges found</h3>
          <p>Try a different search term to find the badge you're looking for.</p>
        </div>
      )}
    </div>
  );
};

export default PublicBadgesPage;
