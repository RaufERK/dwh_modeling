import './AttributeError.scss';
import React from 'react';

import { ReactComponent as ErrorIcon } from '../../../../../shared/icons/error_icon.svg';

export default function AttributeError({error}) {

  return (
    <div className='attribute-error'>
      <p className='attribute-error__text-error'>{error}</p>
      <ErrorIcon className='attribute-error__icon'></ErrorIcon>
    </div>
  );
}
