import'./NavigationBarForTest.scss';
import React from 'react';
import { ReactComponent as ModelingIcon} from "./icons/modeling_icon_new.svg";
import { ReactComponent as BridgeIcon} from "./icons/bridge_icon_new.svg";
import { ReactComponent as NsiIcon} from "./icons/nsi_icon_new.svg";
import { themes } from '../../app/ThemeContext';
import { ThemeContext } from '../../app/ThemeContext';

const NavigationBarForTest = () => {
  
  return (
    <div className='navigationbar'>
      <div className='navigationbar__items'>
        <div className='navigationbar__item' onClick={() => { window.location.href = 'http://127.0.0.1:3000/' }} >
          <ModelingIcon/>
        </div>
        <div className='navigationbar__item' onClick={() => { window.location.href = 'http://127.0.0.1:9010/' }} >
          <BridgeIcon/>
        </div>
        <div className='navigationbar__item' onClick={() => { window.location.href = 'http://127.0.0.1:9002/' }} >
          <NsiIcon/>
        </div>

        <ThemeContext.Consumer>
            {({ theme, setTheme }) => (
              <div
                onClick={() => {
                  if (theme === themes.light) setTheme(themes.dark)
                  if (theme === themes.dark) setTheme(themes.light)
                }}
                value={theme === themes.dark}
              >theme</div>
            )}
        </ThemeContext.Consumer>
        
      </div>
    </div>
  );
};

export default NavigationBarForTest;