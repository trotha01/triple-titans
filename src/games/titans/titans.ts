import type { MonsterOptions } from '../../shared/monster';

export interface Titan {
  name: string;
  color: string;
  opt: Partial<MonsterOptions>;
}

/* the three titans, one per lane */
export const TITANS: Titan[] = [
  {
    name: 'SING',
    color: '#E8483F',
    opt: { body: '#E8483F', belly: '#F2B233', w: 120, tux: true, mouth: 'open', eyes: 'big', tongue: true },
  },
  {
    name: 'DANCE',
    color: '#4FA83E',
    opt: { body: '#4FA83E', belly: '#DCEFA8', w: 118, mouth: 'open', horns: true },
  },
  {
    name: 'ACT',
    color: '#E4529B',
    opt: { body: '#E4529B', belly: '#FBD7E8', w: 116, mouth: 'grin', eyes: 'big', mohawk: '#7B45B8' },
  },
];
