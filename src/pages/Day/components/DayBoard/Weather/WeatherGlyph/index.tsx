import {TWeatherGlyphProps} from './types';

const CLOUD = 'M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 8.5a4.75 4.75 0 0 1 .5 9.5H7Z';

// The day's sky as one stroked pictogram, 40px, in the panel's own colours: the sun is warm, everything else sky blue
const WeatherGlyph = ({kind}: TWeatherGlyphProps) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-10 shrink-0 text-info">
    {(kind === 'clear' || kind === 'partly') && (
      <g stroke="var(--color-sun)">
        <circle cx={kind === 'clear' ? 12 : 8.5} cy={kind === 'clear' ? 12 : 8} r={kind === 'clear' ? 4 : 3} />
        <path
          d={
            kind === 'clear'
              ? 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4'
              : 'M8.5 2v1.5M2.5 8H4M4.3 3.8l1 1M12.7 3.8l-1 1'
          }
        />
      </g>
    )}
    {kind !== 'clear' && (
      <g stroke="currentColor" transform={kind === 'partly' ? 'translate(2 3)' : undefined}>
        <path d={CLOUD} />
        {kind === 'rain' && <path d="M8 20.5l-.7 1.5M12 20.5l-.7 1.5M16 20.5l-.7 1.5" />}
        {kind === 'snow' && <path d="M8 21h.01M12 21.5h.01M16 21h.01" strokeWidth={2.5} />}
        {kind === 'storm' && <path d="m12.5 15-2 3h3l-2 3" />}
        {kind === 'fog' && <path d="M5 21h14" />}
      </g>
    )}
  </svg>
);

export default WeatherGlyph;
