import { GROUND_Y } from './engine';

/* Three parallax bands. Each is a strip of identical tiles wide enough to
   cover the stage plus one spare; the engine slides it by scroll % tile, so
   the loop is seamless without ever creating or destroying a node. */

const SKY_TILE = 200;
const SHOP_TILE = 260;
const PAVE_TILE = 120;

const SIGNS = ['GOODBYE WORLD', 'DISCO', 'RECORDS', 'NOODLES'];
const AWNINGS = ['#f2a3b3', '#8ad0c4', '#f7c56b', '#c3a0e8'];

interface StreetProps {
  layerRef: (i: number) => (el: HTMLDivElement | null) => void;
}

export function Street({ layerRef }: StreetProps) {
  return (
    <>
      {/* the disco ball over the street — the one fixed landmark */}
      <div className="d-ballwire" />
      <div className="d-ball">
        <div className="d-ballface" />
      </div>
      <div className="d-ballrays" />

      {/* far skyline */}
      <div
        className="d-layer d-far"
        ref={layerRef(0)}
        style={{ top: GROUND_Y - 430, height: 340, width: SKY_TILE * 4 }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="d-skytile" style={{ left: i * SKY_TILE, width: SKY_TILE }}>
            <div className="d-tower" style={{ left: 4, width: 58, height: 214 }} />
            <div className="d-tower" style={{ left: 66, width: 48, height: 306 }} />
            <div className="d-tower" style={{ left: 118, width: 40, height: 172 }} />
            <div className="d-tower" style={{ left: 160, width: 54, height: 258 }} />
          </div>
        ))}
      </div>

      {/* shopfronts she runs past */}
      <div
        className="d-layer d-mid"
        ref={layerRef(1)}
        style={{ top: GROUND_Y - 168, height: 168, width: SHOP_TILE * 3 }}
      >
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="d-shoptile" style={{ left: i * SHOP_TILE, width: SHOP_TILE }}>
            {[0, 1].map((j) => {
              const n = (i * 2 + j) % SIGNS.length;
              return (
                <div key={j} className="d-shop" style={{ left: j * 130 }}>
                  <div className="d-sign disp">{SIGNS[n]}</div>
                  <div className="d-awning" style={{ background: AWNINGS[n] }} />
                  <div className="d-shopbody">
                    <div className="d-win" />
                    <div className="d-door" />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* pavement */}
      <div
        className="d-layer d-near"
        ref={layerRef(2)}
        style={{ top: GROUND_Y, height: 711 - GROUND_Y, width: PAVE_TILE * 5 }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="d-pavetile" style={{ left: i * PAVE_TILE, width: PAVE_TILE }} />
        ))}
      </div>
    </>
  );
}
