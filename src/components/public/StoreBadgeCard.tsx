import React from 'react';
import { Link } from 'react-router-dom';
import { IconImage, IconShield } from './storeIcons';
import { BadgeCardVM, formatRON, stockLabel } from './storeUtils';

interface Props {
  vm: BadgeCardVM;
}

const StoreBadgeCard: React.FC<Props> = ({ vm }) => {
  const soldOut = vm.stock === 'out';

  return (
    <Link to={vm.href} className={`pcard ${soldOut ? 'is-soldout' : ''}`} aria-label={`Badge — ${vm.name}`}>
      <div className="pcard__media">
        <div className="pcard__tags">{soldOut && <span className="pcard__tag pcard__tag--soldout">Sold out</span>}</div>

        {vm.image ? (
          <img className="pcard__img" src={vm.image} alt={vm.name} loading="lazy" />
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
        <span className="pcard__team">
          <IconShield style={{ width: 12, height: 12, marginRight: 4, verticalAlign: '-1px' }} />
          Badge
        </span>
        <span className="pcard__name">{vm.name}</span>

        {vm.season && (
          <div className="pcard__meta">
            <span className="pcard__chip">{vm.season}</span>
          </div>
        )}

        <div className="pcard__price">
          <span className="pcard__price-now">{formatRON(vm.price)}</span>
        </div>
      </div>
    </Link>
  );
};

export default StoreBadgeCard;
