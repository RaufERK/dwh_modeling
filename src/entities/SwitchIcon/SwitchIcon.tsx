import React from 'react';
import './SwitchIcon.scss';
import { ReactComponent as BlocksIcon } from '../../shared/icons/blocks_icon.svg';
import { ReactComponent as ListIcon } from '../../shared/icons/list_icon.svg';

interface SwitchIconProps {
  activeView: 'blocks' | 'list';
  onViewChange: (view: 'blocks' | 'list') => void;
}

const SwitchIcon: React.FC<SwitchIconProps> = ({ activeView, onViewChange }) => {
  return (
    <div className="switch-icon">
      <button
        className={`switch-icon__button ${activeView === 'blocks' ? 'switch-icon__button--active' : ''}`}
        onClick={() => onViewChange('blocks')}
        aria-label="Показать в виде блоков"
      >
        <BlocksIcon/>
      </button>
      
      <button
        className={`switch-icon__button ${activeView === 'list' ? 'switch-icon__button--active' : ''}`}
        onClick={() => onViewChange('list')}
        aria-label="Показать в виде списка"
      >
        <ListIcon/>
      </button>
    </div>
  );
};

export default SwitchIcon;