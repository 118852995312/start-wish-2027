import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { StarwishVideo } from './StarwishVideo.jsx';
import { TOTAL_FRAMES, FPS, W, H } from './theme.js';

const Root = () => (
  <Composition
    id="Starwish2027"
    component={StarwishVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{
      receiver: '倩倩',
      blessing: '愿新的一年，所遇皆美好，所行皆坦途。愿你眼里有光，心中有爱，奔赴每一个值得期待的明天。',
      sender: '小明',
    }}
  />
);
registerRoot(Root);
