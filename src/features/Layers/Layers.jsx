import'./Layers.scss';
import React, { useCallback, useEffect, useState } from 'react';
import { ReactComponent as LayersIcon} from "../../shared/icons/layers_icon.svg";
import { ReactComponent as EyeIcon} from "../../shared/icons/eye_icon.svg";
import { ReactComponent as EyeMuteIcon} from "../../shared/icons/eye_mute_icon.svg";
import { useSelector, useDispatch } from 'react-redux';
import { layerStatus } from '../../shared/redux/slices/LayersSlice';
import { useClickOutside } from '../../shared/hooks/useClickOutside';

const Layers = () => {

  const [isOpen, setIsOpen] = useState(false)
  const dispatch = useDispatch();
  const layers = useSelector((state) => state.layers.layers);

  const windowRef = useClickOutside(() => {
      if (isOpen) {
          setIsOpen(false);
      }
  });
  
  
  
  return (
    <div className='layers'>
      <div className='base_icon'>
        <LayersIcon className='layers__icon' onClick={()=>{setIsOpen(!isOpen)}}></LayersIcon>
      </div>
      {isOpen && (
        <div className='layers__window' ref={windowRef}>
          {layers.map( layer => (
            <div className={layer.status ? 'layers__item' : 'layers__item--mute'} onClick={() => dispatch(layerStatus(layer.id))}>
              {layer.status ? 
                <EyeIcon className='layers__item-icon'/> :
                <EyeMuteIcon className='layers__item-icon'/>
              }
              <p className='layers__text'>{layer.name}</p>
            </div>
          ))}
        </div>
      )}


    </div>
  );

};

export default Layers;