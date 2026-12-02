import {makeProject} from '@motion-canvas/core';

import voiceover from './voiceover.wav';
import scene01Hook from './scenes/scene01Hook?scene';
import scene02Problem from './scenes/scene02Problem?scene';
import scene03Solution from './scenes/scene03Solution?scene';
import scene04TokenBucket from './scenes/scene04TokenBucket?scene';
import scene05Rejection from './scenes/scene05Rejection?scene';
import scene06Recap from './scenes/scene06Recap?scene';

export default makeProject({
  scenes: [
    scene01Hook,
    scene02Problem,
    scene03Solution,
    scene04TokenBucket,
    scene05Rejection,
    scene06Recap,
  ],
  audio: voiceover,
});
