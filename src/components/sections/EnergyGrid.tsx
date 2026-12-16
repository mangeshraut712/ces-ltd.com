/** Decorative schematic of generation, transmission and distributed resources. */
export default function EnergyGrid() {
  return (
    <svg viewBox="0 0 610 490" fill="none" aria-hidden="true" className="w-full">
      <defs>
        <pattern id="points" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#97e8ff" opacity=".42" />
        </pattern>
        <linearGradient id="mast">
          <stop stopColor="#fff" />
          <stop offset=".4" stopColor="#b4f4ff" />
          <stop offset="1" stopColor="#508bb9" />
        </linearGradient>
        <linearGradient id="cell" x2="0" y2="1">
          <stop stopColor="#288fc4" />
          <stop offset="1" stopColor="#08335d" />
        </linearGradient>
        <g id="turbine">
          <path d="M-3 0H3L8 217Q0 222-8 217Z" fill="url(#mast)" />
          {[0,120,240].map(angle => (
            <path key={angle} transform={`rotate(${angle + 18})`} d="M-2 0L-8-29Q-9-38-3-64L4-139Q7-140 7-102L6-30L2 0Z" fill="url(#mast)" />
          ))}
          <circle r="9" fill="#b9efff" stroke="white" strokeWidth="2" />
          <circle r="3.5" fill="#245c7d" />
        </g>
        <g id="pylon" stroke="#84d3ed" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M-29 0L0-144L29 0M-15-66L24-24H-24L15-66H-15L10-95H-10L5-121H-5L10-95M-10-95L15-66M-29 0L24-24M29 0L-24-24" />
          {[0, 27, 54].map((y, i) => (
            <path key={y} transform={`translate(0 ${y-125}) scale(${.8 + .15 * i} 1)`} d="M-42 0L-2-11H2L42 0ZM-40 0V9M40 0V9"/>
          ))}
        </g>
        <g id="array">
          <path d="M10 7V24M132 7V24" stroke="#65a2c7" strokeWidth="4"/>
          <g stroke="#98e7fe" transform="skewX(-24)">
            <rect y="-44" width="146" height="55" fill="url(#cell)" strokeWidth="1.5"/>
            {Array.from({length: 9}, (_, i) => <path key={i} d={`M${14.6*(i+1)} -44v55`} strokeWidth=".7"/>)}
            <path d="M0-33H146M0-22H146M0-11H146M0 0H146" strokeWidth=".7"/>
          </g>
        </g>
      </defs>
      <rect width="610" height="490" fill="url(#points)"/>
      <g stroke="#98ddff" opacity=".3">
        <circle cx="300" cy="246" r="229" strokeDasharray="3 7"/>
        <circle cx="300" cy="246" r="190"/>
        <circle cx="300" cy="246" r="165" strokeDasharray="1 5"/>
        <path d="M10 246H600M300 0V488" strokeDasharray="8 8"/>
      </g>
      <circle cx="401" cy="167" r="61" fill="#ffc65a"/>
      <path fill="#246092" d="M10 323L145 251L207 272L294 229L326 242L412 215L482 241L610 217V362H10Z"/>
      <path fill="#174274" d="M0 330L97 297L166 301L248 285L330 310L442 261L545 283L610 265V366L0 353Z"/>
      <use href="#turbine" transform="translate(86 213) scale(.57)" opacity=".85" />
      <use href="#turbine" transform="translate(304 208) scale(.66)" opacity=".82" />
      <use href="#turbine" transform="translate(201 134) scale(1.05)" />
      <g stroke="#a7defa" opacity=".8">
        <path d="M381 166Q480 239 552 264T610 275M459 166Q501 229 593 264L610 267M373 198Q419 245 554 282M466 198Q536 262 610 286M364 229Q454 278 547 297M476 229Q546 277 610 301"/>
      </g>
      <use href="#pylon" transform="translate(420 305) scale(1.2)" />
      <use href="#pylon" transform="translate(574 335) scale(.62)" />
      <path d="M0 317Q216 402 375 314Q497 279 610 328V402L250 462L0 376Z" fill="#082e58"/>
      <g stroke="#47b4ce" opacity=".6">
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M0 ${317+i*7}Q216 ${402+i*7} 375 ${314+i*9}Q497 ${279+i*9} 610 ${328+i*8}`} />)}
      </g>
      <use href="#array" transform="translate(278 332) scale(.86)" />
      <use href="#array" transform="translate(413 332) scale(.86)" />
      <use href="#array" transform="translate(229 392)" />
      <use href="#array" transform="translate(386 392)" />
      <path d="M33 375H127L196 444H456L557 395" stroke="#ffd271" strokeWidth="2"/>
      {[[33,375],[196,444],[456,444],[557,395]].map(([cx,cy]) => (
        <g key={cx}><circle cx={cx} cy={cy} r="10" stroke="#ffcf6f" opacity=".7"/><circle cx={cx} cy={cy} r="4" fill="#ffcf6f"/></g>
      ))}
    </svg>
  );
}
