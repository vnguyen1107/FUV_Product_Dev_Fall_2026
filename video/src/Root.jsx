import React from 'react';
import { Composition } from 'remotion';
import './fonts';
import { Ad } from './Ad';
import { DURATION, FPS } from './timeline.mjs';

export const Root = () => (
  <Composition id="Ad" component={Ad} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{ audio: true }} />
);
