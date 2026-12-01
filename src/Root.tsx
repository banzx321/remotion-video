import React from 'react';
import {Composition} from 'remotion';
import {Dumes} from './Dumes';

export const Root: React.FC = () => {
  return (
    <Composition
      id="Dumes"
      component={Dumes}
      durationInFrames={3633}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
