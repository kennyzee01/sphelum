/**
 * Art-directed compositions, one per screen proportion. Each is recomposed for its
 * aspect rather than scaled: the typography zone ('#') and the surrounding packing
 * change shape between landscape, square and portrait screens.
 *
 * Drafted with scripts/gen-layout.ts (seeds 53 / 77 / 31), then curated by eye in the
 * browser. Every piece keeps a one-cell moat so each tetromino reads as its own silhouette.
 */
import { parseLayout, type Composition, type LayoutSource } from './composition';

const WIDE: LayoutSource = {
  name: 'wide',
  rows: [
    'AA.BBBB.CCC.DD.EEE.FFF.G',
    '.AA....H.C..DD...E.F...G',
    'I..J.HHH............K.GG',
    'I..JJ..............KKK..',
    'I.L.J.############....MM',
    'I.LL..############.NN.MM',
    '.O.L..############..NN..',
    'OO..P.############.Q..RR',
    '.O.PP..............Q..RR',
    'S.T.P.U.V.WW.XX.Y..Q.Z..',
    'S.TT..U.VV.WW.X.YY.Q.Z..',
    'SS.T.UU..V....X.Y...ZZ..',
  ],
};

const SQUARE: LayoutSource = {
  name: 'square',
  rows: [
    'A.B..CCC.D.EE.FF',
    'A.BBB.C..D..EE.F',
    'AA...G...D.H...F',
    '...GGG...D.HHH..',
    'I.............J.',
    'II.##########.JJ',
    '.I.##########.J.',
    'K..##########..L',
    'KK.##########.LL',
    'K.............L.',
    '.MM.NN.O.PP.QQ..',
    'MM..NN.O.PP..QQ.',
    '..RR...O...SS..T',
    '..RR...O..SS.TTT',
  ],
};

const PORTRAIT: LayoutSource = {
  name: 'portrait',
  rows: [
    'AA.B.CC.D.',
    'A.BB.CC.D.',
    'A..B....DD',
    '.E..FFFF..',
    'EE.G....HH',
    'E..GGG..HH',
    '..........',
    '##########',
    '##########',
    '##########',
    '..........',
    'I.JJ.KKK.L',
    'II.JJ.K..L',
    '.I......LL',
    'M.NN.OOO..',
    'M..N.O..P.',
    'M..N..Q.PP',
    'M...QQQ..P',
  ],
};

const COMPOSITIONS = {
  wide: parseLayout(WIDE),
  square: parseLayout(SQUARE),
  portrait: parseLayout(PORTRAIT),
};

/** Picks the composition whose proportions best suit the available stage. */
export function compositionFor(aspect: number): Composition {
  if (aspect >= 1.4) return COMPOSITIONS.wide;
  if (aspect >= 0.78) return COMPOSITIONS.square;
  return COMPOSITIONS.portrait;
}
