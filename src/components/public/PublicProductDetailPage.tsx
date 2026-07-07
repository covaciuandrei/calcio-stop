import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Swiper as SwiperClass } from 'swiper';
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/keyboard';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/zoom';
import { FreeMode, Keyboard, Navigation, Pagination, Thumbs, Zoom } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { useBadgeImagesMapDebounced } from '../../hooks/useBadgeImages';
import { useNamesetImagesMapDebounced } from '../../hooks/useNamesetImages';
import { useProductImages } from '../../hooks/useProductImages';
import { useRouteData } from '../../hooks/useRouteData';
import { statsService } from '../../lib/statsService';
import {
  useArchivedBadges,
  useArchivedKitTypes,
  useArchivedNamesets,
  useArchivedProducts,
  useArchivedTeams,
  useBadgesList,
  useKitTypesList,
  useNamesetsList,
  useProductsList,
  useProductsLoading,
  useTeamsList,
} from '../../stores';
import { Badge, Nameset, ProductType } from '../../types';
import { getBadgeInfo, getKitTypeInfo, getNamesetInfo, getTeamInfo } from '../../utils/utils';
import PdpSelect, { PdpOption } from './PdpSelect';
import './PublicProductPage.css';
import {
  IconArrowRight,
  IconChevronDown,
  IconClose,
  IconFlame,
  IconImage,
  IconShield,
  IconSparkles,
  IconTruck,
} from './storeIcons';
import { formatRON } from './storeUtils';

type StockState = 'in' | 'low' | 'out';
const stockState = (qty: number): StockState => (qty <= 0 ? 'out' : qty <= 2 ? 'low' : 'in');
const stockText = (qty: number): string => (qty <= 0 ? 'Sold out' : qty <= 2 ? 'Low stock' : 'In stock');
const titleCase = (v: string) => (v ? v.replace(/\b\w/g, (c) => c.toUpperCase()) : v);

interface ImageLike {
  imageUrl?: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  largeUrl?: string;
  isPrimary?: boolean;
}
const pickPrimary = (imgs?: ImageLike[]): ImageLike | undefined =>
  !imgs || imgs.length === 0 ? undefined : imgs.find((i) => i.isPrimary) || imgs[0];

const PublicProductDetailPage: React.FC = () => {
  useRouteData();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const activeProducts = useProductsList();
  const archivedProducts = useArchivedProducts();
  const namesets = useNamesetsList();
  const archivedNamesets = useArchivedNamesets();
  const teams = useTeamsList();
  const archivedTeams = useArchivedTeams();
  const kitTypes = useKitTypesList();
  const archivedKitTypes = useArchivedKitTypes();
  const badges = useBadgesList();
  const archivedBadges = useArchivedBadges();
  const isLoading = useProductsLoading();

  const product = useMemo(
    () => activeProducts.find((p) => p.id === id) || archivedProducts.find((p) => p.id === id) || null,
    [id, activeProducts, archivedProducts]
  );

  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(null);
  const [selectedNamesetId, setSelectedNamesetId] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperClass | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showTotalSheet, setShowTotalSheet] = useState(false);

  // Initialise configurator from the product's own badge / nameset
  useEffect(() => {
    setSelectedBadgeId(product?.badgeId ?? null);
    setSelectedNamesetId(product?.namesetId ?? null);
    setSelectedSize(null);
    setLightboxOpen(false);
    setShowTotalSheet(false);
  }, [product?.id, product?.badgeId, product?.namesetId]);

  // Track the product view (public storefront)
  useEffect(() => {
    if (product && id) statsService.trackProductView(id);
  }, [product, id]);

  const { images: productImages } = useProductImages(product?.id || '');

  const availableBadges = useMemo(() => badges.filter((b) => b.quantity > 0), [badges]);
  const availableNamesets = useMemo(() => namesets.filter((n) => n.quantity > 0), [namesets]);

  const { imagesMap: badgeImagesMap } = useBadgeImagesMapDebounced(
    availableBadges.map((b) => b.id),
    300
  );
  const { imagesMap: namesetImagesMap } = useNamesetImagesMapDebounced(
    availableNamesets.map((n) => n.id),
    300
  );
  const { imagesMap: ownBadgeImagesMap } = useBadgeImagesMapDebounced(product?.badgeId ? [product.badgeId] : [], 300);
  const { imagesMap: ownNamesetImagesMap } = useNamesetImagesMapDebounced(
    product?.namesetId ? [product.namesetId] : [],
    300
  );

  // Close the lightbox with Escape and lock body scroll while it is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen]);

  // Close the configuration sheet with Escape and lock body scroll while it is open
  useEffect(() => {
    if (!showTotalSheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowTotalSheet(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [showTotalSheet]);

  if (isLoading && !product) {
    return (
      <div className="pdp pdp--state">
        <div className="pdp-spinner" />
        <p>Loading product…</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pdp pdp--state">
        <div className="pdp-empty">
          <IconImage />
          <h2>Product not found</h2>
          <p>The shirt you're looking for is no longer available.</p>
          <button className="store-btn store-btn--primary" onClick={() => navigate('/products')}>
            Back to all shirts
          </button>
        </div>
      </div>
    );
  }

  const badgeImgFor = (bid: string) => pickPrimary(badgeImagesMap[bid] || ownBadgeImagesMap[bid]);
  const namesetImgFor = (nid: string) => pickPrimary(namesetImagesMap[nid] || ownNamesetImagesMap[nid]);

  const teamInfo = getTeamInfo(product.teamId, teams, archivedTeams);
  const namesetInfo = getNamesetInfo(product.namesetId, namesets, archivedNamesets);
  const kitTypeInfo = getKitTypeInfo(product.kitTypeId, kitTypes, archivedKitTypes);
  const badgeInfo = getBadgeInfo(product.badgeId, badges, archivedBadges);

  const title =
    (product.name && product.name.trim()) ||
    [
      teamInfo !== '-' ? teamInfo : '',
      kitTypeInfo !== '-' ? kitTypeInfo : '',
      namesetInfo.season !== '-' ? namesetInfo.season : '',
    ]
      .filter(Boolean)
      .join(' ') ||
    'Football Shirt';

  const isOutOfStock = product.sizes.every((s) => s.quantity === 0);
  const onSale = !!product.isOnSale && !!product.salePrice;
  const basePrice = onSale && product.salePrice ? product.salePrice : product.price;
  const discountPct =
    onSale && product.salePrice && product.price > 0
      ? Math.round(((product.price - product.salePrice) / product.price) * 100)
      : 0;

  // Configurable add-ons (only charge when different from the shirt's own badge / nameset)
  const selectedBadge: Badge | undefined =
    badges.find((b) => b.id === selectedBadgeId) || archivedBadges.find((b) => b.id === selectedBadgeId);
  const selectedNameset: Nameset | undefined =
    namesets.find((n) => n.id === selectedNamesetId) || archivedNamesets.find((n) => n.id === selectedNamesetId);
  const badgeAdd =
    selectedBadge && selectedBadge.price && selectedBadgeId !== product.badgeId ? selectedBadge.price : 0;
  const namesetAdd =
    selectedNameset && selectedNameset.price && selectedNamesetId !== product.namesetId ? selectedNameset.price : 0;
  const total = basePrice + badgeAdd + namesetAdd;
  const hasCustomization = badgeAdd > 0 || namesetAdd > 0;
  const headingTitle =
    teamInfo !== '-' && !title.toLowerCase().includes(teamInfo.toLowerCase()) ? `${teamInfo} ${title}` : title;

  // Gallery — primary first
  const gallery = [...productImages].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
  const openLightbox = (i: number) => {
    setLightboxIndex(i);
    setLightboxOpen(true);
  };

  // Badge options: No badge + the shirt's own badge (included) + other in-stock badges
  const ownBadge = product.badgeId
    ? badges.find((b) => b.id === product.badgeId) || archivedBadges.find((b) => b.id === product.badgeId) || null
    : null;
  const badgeOptions: { id: string | null; badge: Badge | null; included: boolean }[] = [
    { id: null, badge: null, included: false },
    ...(ownBadge ? [{ id: ownBadge.id, badge: ownBadge, included: true }] : []),
    ...availableBadges.filter((b) => b.id !== product.badgeId).map((b) => ({ id: b.id, badge: b, included: false })),
  ];
  const showBadgeConfig = badgeOptions.length > 1;

  // Nameset options only when the shirt doesn't already include one
  const showNamesetConfig = !product.namesetId && availableNamesets.length > 0;
  const namesetOptions: { id: string | null; nameset: Nameset | null }[] = [
    { id: null, nameset: null },
    ...availableNamesets.map((n) => ({ id: n.id, nameset: n })),
  ];

  const badgeSelectOptions: PdpOption[] = badgeOptions.map((opt) => {
    const img = opt.badge ? badgeImgFor(opt.badge.id) : undefined;
    return {
      id: opt.id,
      name: opt.badge ? opt.badge.name : 'No badge',
      priceLabel: opt.included ? 'Included' : opt.badge ? `+${formatRON(opt.badge.price || 0)}` : undefined,
      image: img ? img.thumbnailUrl || img.imageUrl : undefined,
      fallback: 'badge',
    };
  });

  const namesetSelectOptions: PdpOption[] = namesetOptions.map((opt) => {
    const img = opt.nameset ? namesetImgFor(opt.nameset.id) : undefined;
    return {
      id: opt.id,
      name: opt.nameset ? `${opt.nameset.playerName} #${opt.nameset.number}` : 'No name or number',
      priceLabel: opt.nameset ? `+${formatRON(opt.nameset.price || 0)}` : undefined,
      image: img ? img.thumbnailUrl || img.imageUrl : undefined,
      fallback: 'nameset',
    };
  });

  const inStockSizes = product.sizes.filter((s) => stockState(s.quantity) === 'in').map((s) => s.size);
  const lowStockSizes = product.sizes.filter((s) => stockState(s.quantity) === 'low').map((s) => s.size);
  const outStockSizes = product.sizes.filter((s) => stockState(s.quantity) === 'out').map((s) => s.size);

  const renderPrice = (large = false) =>
    onSale ? (
      <div className={`pdp-price ${large ? 'pdp-price--lg' : ''}`}>
        <span className="pdp-price__now is-sale">{formatRON(product.salePrice as number)}</span>
        <span className="pdp-price__old">{formatRON(product.price)}</span>
        {discountPct > 0 && <span className="pdp-price__off">-{discountPct}%</span>}
      </div>
    ) : (
      <div className={`pdp-price ${large ? 'pdp-price--lg' : ''}`}>
        <span className="pdp-price__now">{formatRON(product.price)}</span>
      </div>
    );

  return (
    <div className="pdp">
      <nav className="store-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/products">Shirts</Link>
        <span aria-hidden="true">/</span>
        <span className="current">{title}</span>
      </nav>

      <div className="pdp__grid">
        {/* Gallery */}
        <div className="pdp__gallery">
          <div className="pdp-stage">
            <div className="pdp-stage__tags">
              {onSale && (
                <span className="pdp-tag pdp-tag--sale">
                  <IconFlame /> {discountPct > 0 ? `-${discountPct}%` : 'Sale'}
                </span>
              )}
              {isOutOfStock && <span className="pdp-tag pdp-tag--out">Sold out</span>}
            </div>

            {gallery.length > 0 ? (
              <Swiper
                className="pdp-swiper"
                modules={[Navigation, Pagination, Thumbs]}
                navigation={gallery.length > 1}
                pagination={gallery.length > 1 ? { clickable: true } : false}
                thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                slidesPerView={1}
                spaceBetween={0}
              >
                {gallery.map((img, i) => (
                  <SwiperSlide key={img.id}>
                    <img
                      className="pdp-stage__img"
                      src={img.largeUrl || img.mediumUrl || img.imageUrl}
                      alt={title}
                      onClick={() => openLightbox(i)}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="pdp-stage__placeholder">
                <IconImage />
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <Swiper
              className="pdp-thumbs-swiper"
              modules={[Thumbs, FreeMode]}
              onSwiper={setThumbsSwiper}
              watchSlidesProgress
              freeMode
              slidesPerView="auto"
              spaceBetween={10}
            >
              {gallery.map((img, i) => (
                <SwiperSlide key={img.id} className="pdp-thumb-slide">
                  <img src={img.thumbnailUrl || img.imageUrl} alt={`View ${i + 1}`} />
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>

        {/* Info + configurator */}
        <div className="pdp__info">
          <h1 className="pdp-title">{headingTitle}</h1>

          {product.type === ProductType.KID_KIT && (
            <div className="pdp-metaline">
              <span>Kids kit</span>
            </div>
          )}

          <div className="pdp-headline">
            {renderPrice()}
            <span className={`pdp-stock pdp-stock--${isOutOfStock ? 'out' : 'in'}`}>
              <span className="dot" />
              {isOutOfStock ? 'Sold out' : 'In stock'}
            </span>
          </div>

          {/* Sizes */}
          <section className="pdp-block">
            <div className="pdp-block__head">
              <h2 className="pdp-block__title">Size</h2>
              {selectedSize && <span className="pdp-block__hint">Selected: {selectedSize}</span>}
            </div>
            <div className="pdp-sizes">
              {product.sizes.map((sq) => {
                const st = stockState(sq.quantity);
                const disabled = st === 'out';
                return (
                  <button
                    key={sq.size}
                    className={`pdp-size pdp-size--${st} ${selectedSize === sq.size ? 'is-selected' : ''}`}
                    disabled={disabled}
                    onClick={() => setSelectedSize(sq.size)}
                    title={stockText(sq.quantity)}
                  >
                    {sq.size}
                  </button>
                );
              })}
            </div>
            <div className="pdp-sizelegend">
              {inStockSizes.length > 0 && (
                <div className="pdp-sizelegend__row">
                  <span className="pdp-sizelegend__dot is-in" />
                  <span>
                    In stock: <b>{inStockSizes.join(', ')}</b>
                  </span>
                </div>
              )}
              {lowStockSizes.length > 0 && (
                <div className="pdp-sizelegend__row">
                  <span className="pdp-sizelegend__dot is-low" />
                  <span>
                    Only a few left: <b>{lowStockSizes.join(', ')}</b>
                  </span>
                </div>
              )}
              {outStockSizes.length > 0 && (
                <div className="pdp-sizelegend__row">
                  <span className="pdp-sizelegend__dot is-out" />
                  <span>
                    Sold out: <b>{outStockSizes.join(', ')}</b>
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Product details (compact) */}
          <section className="pdp-specs">
            <h2 className="pdp-specs__title">Product details</h2>
            <dl className="pdp-specs__list">
              {teamInfo !== '-' && (
                <div className="pdp-specs__row">
                  <dt>Team</dt>
                  <dd>{teamInfo}</dd>
                </div>
              )}
              <div className="pdp-specs__row">
                <dt>Type</dt>
                <dd>{titleCase(product.type)}</dd>
              </div>
              {kitTypeInfo !== '-' && (
                <div className="pdp-specs__row">
                  <dt>Kit</dt>
                  <dd>{kitTypeInfo}</dd>
                </div>
              )}
              {namesetInfo.season !== '-' && (
                <div className="pdp-specs__row">
                  <dt>Season</dt>
                  <dd>{namesetInfo.season}</dd>
                </div>
              )}
              {namesetInfo.playerName !== '-' && (
                <div className="pdp-specs__row">
                  <dt>Player</dt>
                  <dd>
                    {namesetInfo.playerName}
                    {namesetInfo.number > 0 ? ` #${namesetInfo.number}` : ''}
                  </dd>
                </div>
              )}
              {product.badgeId && badgeInfo !== '-' && (
                <div className="pdp-specs__row">
                  <dt>Badge</dt>
                  <dd>{badgeInfo}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* Badge configurator */}
          {showBadgeConfig && (
            <section className="pdp-block">
              <div className="pdp-block__head">
                <h2 className="pdp-block__title">Badge</h2>
                <span className="pdp-block__hint">Optional</span>
              </div>
              <PdpSelect
                value={selectedBadgeId}
                options={badgeSelectOptions}
                onChange={setSelectedBadgeId}
                ariaLabel="Choose a badge"
              />
              {ownBadge && (
                <p className="pdp-hinttext">
                  This shirt comes with the {ownBadge.name} badge. You can swap it or ask us about another badge.
                </p>
              )}
            </section>
          )}

          {/* Nameset configurator */}
          {showNamesetConfig && (
            <section className="pdp-block">
              <div className="pdp-block__head">
                <h2 className="pdp-block__title">Name &amp; number</h2>
                <span className="pdp-block__hint">Optional</span>
              </div>
              <PdpSelect
                value={selectedNamesetId}
                options={namesetSelectOptions}
                onChange={setSelectedNamesetId}
                ariaLabel="Choose a name and number"
              />
            </section>
          )}

          {/* Configured total (only when personalised) + primary action */}
          {(hasCustomization || product.olxLink) && (
            <div className="pdp-buy">
              {hasCustomization && (
                <button type="button" className="pdp-buy__total" onClick={() => setShowTotalSheet(true)}>
                  <span className="pdp-buy__total-label">Configured total</span>
                  <span className="pdp-buy__total-value">
                    {formatRON(total)}
                    <IconChevronDown />
                  </span>
                </button>
              )}
              {product.olxLink && (
                <a
                  href={product.olxLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="store-btn store-btn--primary store-btn--block"
                >
                  View on OLX
                  <IconArrowRight />
                </a>
              )}
            </div>
          )}
          {!product.olxLink && (
            <p className="pdp-cta-note">
              <IconSparkles /> Interested? Ask us about this shirt — custom names, numbers and badges are available on
              request.
            </p>
          )}

          {/* Assurances */}
          <div className="pdp-assure">
            <div className="pdp-assure__item">
              <IconTruck />
              <span>Fast, tracked dispatch</span>
            </div>
            <div className="pdp-assure__item">
              <IconSparkles />
              <span>Custom names &amp; numbers</span>
            </div>
            <div className="pdp-assure__item">
              <IconShield />
              <span>Official badges</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky mobile action bar */}
      <div className="pdp-bar">
        {hasCustomization ? (
          <button type="button" className="pdp-bar__total" onClick={() => setShowTotalSheet(true)}>
            <span className="pdp-bar__label">
              Total <IconChevronDown />
            </span>
            <span className="pdp-bar__price">{formatRON(total)}</span>
          </button>
        ) : (
          <div className="pdp-bar__price-block">
            <span className={`pdp-bar__stocklabel ${isOutOfStock ? 'is-out' : ''}`}>
              <span className="pdp-bar__dot" />
              {isOutOfStock ? 'Sold out' : 'In stock'}
            </span>
            <span className={`pdp-bar__price ${onSale ? 'is-sale' : ''}`}>
              {onSale && <span className="pdp-bar__price-old">{formatRON(product.price)}</span>}
              {formatRON(basePrice)}
            </span>
          </div>
        )}
        {product.olxLink && (
          <a
            href={product.olxLink}
            target="_blank"
            rel="noopener noreferrer"
            className="store-btn store-btn--primary pdp-bar__cta"
          >
            View on OLX
          </a>
        )}
      </div>

      {/* Configuration breakdown sheet */}
      {showTotalSheet && (
        <div className="pdp-sheet" onClick={() => setShowTotalSheet(false)}>
          <div className="pdp-sheet__panel" onClick={(e) => e.stopPropagation()}>
            <span className="pdp-sheet__handle" />
            <h3 className="pdp-sheet__title">Your configuration</h3>
            <div className="pdp-sheet__row">
              <span>Base price</span>
              <span>{formatRON(basePrice)}</span>
            </div>
            {badgeAdd > 0 && selectedBadge && (
              <div className="pdp-sheet__row">
                <span>Badge · {selectedBadge.name}</span>
                <span>+{formatRON(badgeAdd)}</span>
              </div>
            )}
            {namesetAdd > 0 && selectedNameset && (
              <div className="pdp-sheet__row">
                <span>
                  Name · {selectedNameset.playerName} #{selectedNameset.number}
                </span>
                <span>+{formatRON(namesetAdd)}</span>
              </div>
            )}
            <div className="pdp-sheet__row pdp-sheet__row--total">
              <span>Total</span>
              <span>{formatRON(total)}</span>
            </div>
            {product.olxLink && (
              <a
                href={product.olxLink}
                target="_blank"
                rel="noopener noreferrer"
                className="store-btn store-btn--primary store-btn--block"
              >
                View on OLX
                <IconArrowRight />
              </a>
            )}
            <button
              type="button"
              className="store-btn store-btn--ghost store-btn--block"
              onClick={() => setShowTotalSheet(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen swipe + zoom lightbox */}
      {lightboxOpen && (
        <div className="pdp-lightbox">
          <div className="pdp-lightbox__backdrop" onClick={() => setLightboxOpen(false)} />
          <button className="pdp-lightbox__close" aria-label="Close" onClick={() => setLightboxOpen(false)}>
            <IconClose width={22} height={22} />
          </button>
          <Swiper
            className="pdp-lightbox__swiper"
            modules={[Navigation, Pagination, Zoom, Keyboard]}
            initialSlide={lightboxIndex}
            navigation={gallery.length > 1}
            pagination={gallery.length > 1 ? { type: 'fraction' } : false}
            keyboard={{ enabled: true }}
            zoom={{ maxRatio: 4 }}
            spaceBetween={24}
          >
            {gallery.map((img) => (
              <SwiperSlide key={img.id}>
                <div className="swiper-zoom-container">
                  <img src={img.largeUrl || img.imageUrl} alt={title} />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </div>
  );
};

export default PublicProductDetailPage;
