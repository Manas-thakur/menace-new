/* SplitText, kept out of the main bundle: only the sections that split text into letters or words load it. */
import { SplitText } from 'gsap/SplitText';
import { gsap } from './gsap';

gsap.registerPlugin(SplitText);

export { SplitText };
