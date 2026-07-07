import React from 'react';
import { Link } from 'react-router-dom';
import { IconFlame, IconImage } from './storeIcons';
import { formatRON, ProductCardVM, stockLabel } from './storeUtils';

interface Props {
  vm: ProductCardVM;
}

const StoreProductCard: React.FC<Props> = ({ vm }) => {
  const soldOut = vm.stock === 'out';

  return (
    <Link to={vm.href} className={`pcard ${soldOut ? 'is-soldout' : ''}`} aria-label={`${vm.team} — ${vm.title}`}>
      <div className="pcard__media">
        <div className="pcard__tags">
          {vm.isOnSale && (
            <span className="pcard__tag pcard__tag--sale">
              {vm.discountPct > 0 ? (
                `-${vm.discountPct}%`
              ) : (
                <>
                  <IconFlame /> Sale
                </>
              )}
            </span>
          )}
          {soldOut && <span className="pcard__tag pcard__tag--soldout">Sold out</span>}
        </div>

        {vm.image ? (
          <img className="pcard__img" src={vm.image} alt={`${vm.team} ${vm.title}`} loading="lazy" />
        ) : (
          <div className="pcard__noimg">
            <IconImage />
          </div>
        )}

        <span className={`pcard__stock ${vm.stock === 'low' ? 'is-low' : vm.stock === 'out' ? 'is-out' : ''}`}>
          <span className="dot" />
          {stockLabel(vm.stock)}
        </span>
      </div>

      <div className="pcard__body">
        <span className="pcard__team">{vm.team}</span>
        <span className="pcard__name">{vm.title}</span>

        {vm.chips.length > 0 && (
          <div className="pcard__meta">
            {vm.chips.map((chip) => (
              <span key={chip} className="pcard__chip">
                {chip}
              </span>
            ))}
          </div>
        )}

        <div className="pcard__price">
          {vm.isOnSale && vm.salePrice != null ? (
            <>
              <span className="pcard__price-now is-sale">{formatRON(vm.salePrice)}</span>
              <span className="pcard__price-old">{formatRON(vm.price)}</span>
            </>
          ) : (
            <span className="pcard__price-now">{formatRON(vm.price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default StoreProductCard;
