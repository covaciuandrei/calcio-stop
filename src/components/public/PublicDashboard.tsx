import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  useArchivedKitTypes,
  useArchivedNamesets,
  useArchivedTeams,
  useBadgesList,
  useKitTypesList,
  useNamesetsList,
  useProductsList,
  useTeamsList,
} from '../../stores';
import StoreBadgeCard from './StoreBadgeCard';
import StoreProductCard from './StoreProductCard';
import { IconArrowRight, IconFlame, IconSparkles, IconTruck } from './storeIcons';
import { buildBadgeVM, buildProductVM } from './storeUtils';

const PublicDashboard: React.FC = () => {
  const products = useProductsList();
  const badges = useBadgesList();
  const teams = useTeamsList();
  const archivedTeams = useArchivedTeams();
  const namesets = useNamesetsList();
  const archivedNamesets = useArchivedNamesets();
  const kitTypes = useKitTypesList();
  const archivedKitTypes = useArchivedKitTypes();

  const toVM = useMemo(
    () => (list: typeof products) =>
      list.map((p) => buildProductVM(p, teams, archivedTeams, namesets, archivedNamesets, kitTypes, archivedKitTypes)),
    [teams, archivedTeams, namesets, archivedNamesets, kitTypes, archivedKitTypes]
  );

  const latest = useMemo(
    () =>
      toVM(
        [...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10)
      ),
    [products, toVM]
  );

  const onSale = useMemo(() => toVM(products.filter((p) => p.isOnSale && p.salePrice).slice(0, 5)), [products, toVM]);

  const latestBadges = useMemo(
    () =>
      [...badges]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(buildBadgeVM),
    [badges]
  );

  return (
    <div>
      {/* Hero */}
      <section className="store-hero">
        <div className="store-container">
          <div className="store-hero__inner">
            <span className="store-hero__eyebrow">
              <span className="dot" /> New season kits in stock
            </span>
            <h1 className="store-hero__title">
              The home of <span className="accent">football shirts</span>
            </h1>
            <p className="store-hero__subtitle">
              Club and player kits, retro classics and matchday essentials — with custom namesets and official badges to
              make it yours.
            </p>
            <div className="store-hero__actions">
              <Link to="/products" className="store-btn store-btn--primary">
                Shop all shirts <IconArrowRight />
              </Link>
              <Link to="/badges" className="store-btn store-btn--light">
                Browse badges
              </Link>
            </div>
            <div className="store-hero__stats">
              <div className="store-hero__stat">
                <b>{products.length}</b>
                <span>Shirts available</span>
              </div>
              <div className="store-hero__stat">
                <b>{badges.length}</b>
                <span>Badges &amp; patches</span>
              </div>
              <div className="store-hero__stat">
                <b>{teams.length}</b>
                <span>Clubs covered</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="store-container">
        {/* On sale */}
        {onSale.length > 0 && (
          <section className="store-section">
            <div className="store-section__head">
              <div>
                <div className="store-section__eyebrow">Limited time</div>
                <h2 className="store-section__title">On sale now</h2>
              </div>
              <Link to="/products" className="store-section__link">
                View all <IconArrowRight />
              </Link>
            </div>
            <div className="store-grid">
              {onSale.map((vm) => (
                <StoreProductCard key={vm.id} vm={vm} />
              ))}
            </div>
          </section>
        )}

        {/* New arrivals */}
        <section className="store-section">
          <div className="store-section__head">
            <div>
              <div className="store-section__eyebrow">Fresh drops</div>
              <h2 className="store-section__title">New arrivals</h2>
            </div>
            <Link to="/products" className="store-section__link">
              Shop all shirts <IconArrowRight />
            </Link>
          </div>
          {latest.length > 0 ? (
            <div className="store-grid">
              {latest.map((vm) => (
                <StoreProductCard key={vm.id} vm={vm} />
              ))}
            </div>
          ) : (
            <div className="store-empty">
              <IconSparkles />
              <h3>New shirts coming soon</h3>
              <p>Check back shortly — fresh kits are added regularly.</p>
            </div>
          )}
        </section>

        {/* Trust strip */}
        <section className="store-section">
          <div className="store-features">
            <div className="store-feature">
              <span className="store-feature__icon">
                <IconTruck />
              </span>
              <div>
                <b>Fast dispatch</b>
                <span>Orders shipped quickly and tracked to your door.</span>
              </div>
            </div>
            <div className="store-feature">
              <span className="store-feature__icon">
                <IconSparkles />
              </span>
              <div>
                <b>Custom namesets</b>
                <span>Add your favourite player or your own name &amp; number.</span>
              </div>
            </div>
            <div className="store-feature">
              <span className="store-feature__icon">
                <IconFlame />
              </span>
              <div>
                <b>Official badges</b>
                <span>Complete the look with competition patches.</span>
              </div>
            </div>
          </div>
        </section>

        {/* Badges */}
        {latestBadges.length > 0 && (
          <section className="store-section" style={{ paddingBottom: 8 }}>
            <div className="store-section__head">
              <div>
                <div className="store-section__eyebrow">Finishing touches</div>
                <h2 className="store-section__title">Badges &amp; patches</h2>
              </div>
              <Link to="/badges" className="store-section__link">
                View all badges <IconArrowRight />
              </Link>
            </div>
            <div className="store-grid">
              {latestBadges.map((vm) => (
                <StoreBadgeCard key={vm.id} vm={vm} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default PublicDashboard;
